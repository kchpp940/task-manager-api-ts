import prisma from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { reminderService } from './reminder.service.js';

export const taskService = {
  async createTask(ownerId: number, data: any, userRole: string) {
    return prisma.$transaction(async (tx) => {
      const task = await tx.task.create({
        data: {
          title: data.title,
          description: data.description || '',
          ownerId,
          status: 'pending',
          dueDate: data.dueDate ? new Date(data.dueDate) : null,
          reminderTime: data.reminderTime ? new Date(data.reminderTime) : null,
        },
      });

      await reminderService.syncTaskReminders(tx, task.id, ownerId, userRole);

      return task;
    });
  },

  async getTasks(query: any) {
    const { status, search, page = 1, limit = 10, dueBefore } = query;

    return prisma.task.findMany({
      where: {
        status: status || undefined,
        title: search ? { contains: search, mode: 'insensitive' } : undefined,
        createdAt: dueBefore ? { lte: new Date(dueBefore as string) } : undefined,
      },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
    });
  },

  async getTaskById(id: number) {
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) throw ApiError.notFound('Task not found');
    return task;
  },

  async updateTask(id: number, data: any, currentUserId: number, userRole: string) {
    return prisma.$transaction(async (tx) => {
      const updateData: any = { ...data };
      if (data.dueDate !== undefined) {
        updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
      }
      if (data.reminderTime !== undefined) {
        updateData.reminderTime = data.reminderTime ? new Date(data.reminderTime) : null;
      }

      const task = await tx.task.update({
        where: { id },
        data: updateData,
      });

      await reminderService.syncTaskReminders(tx, id, currentUserId, userRole);

      return task;
    });
  },

  async deleteTask(id: number) {
    return prisma.$transaction(async (tx) => {
      await tx.taskReminder.deleteMany({
        where: { taskId: id },
      });

      await tx.task.delete({ where: { id } });
    });
  },

  async assignTask(id: number, assigneeId: number | null, currentUserId: number, userRole: string) {
    return prisma.$transaction(async (tx) => {
      const task = await tx.task.update({
        where: { id },
        data: { assigneeId },
      });

      await reminderService.syncTaskReminders(tx, id, currentUserId, userRole);

      return task;
    });
  },

  async markComplete(id: number, _currentUserId: number, _userRole: string) {
    return prisma.$transaction(async (tx) => {
      const task = await tx.task.update({
        where: { id },
        data: { status: 'completed' },
      });

      await reminderService.cancelTaskReminders(tx, id);

      return task;
    });
  },

  async getTodayTasks(userId: number) {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    return prisma.task.findMany({
      where: {
        ownerId: userId,
        createdAt: { gte: todayStart },
      },
    });
  },
};
