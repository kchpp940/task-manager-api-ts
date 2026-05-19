import prisma from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { auditService, type OperatorSnapshot } from './audit.service.js';

export const taskService = {
  async createTask(operator: OperatorSnapshot, data: any) {
    return prisma.$transaction(async (tx) => {
      const task = await tx.task.create({
        data: {
          title: data.title,
          description: data.description,
          ownerId: operator.id,
          status: 'pending',
        },
      });

      await tx.auditLog.create({
        data: auditService.buildLogData(
          'TASK_CREATED',
          operator,
          task.id,
          task.ownerId,
          task.assigneeId ?? null,
          null,
          {
            id: task.id,
            title: task.title,
            description: task.description,
            status: task.status,
          },
        ),
      });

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

  async updateTask(operator: OperatorSnapshot, id: number, data: any) {
    return prisma.$transaction(async (tx) => {
      const oldTask = await tx.task.findUnique({ where: { id } });
      if (!oldTask) throw ApiError.notFound('Task not found');

      const task = await tx.task.update({
        where: { id },
        data,
      });

      const oldValues: Record<string, any> = {};
      const newValues: Record<string, any> = {};

      const trackedFields = ['title', 'description', 'status'];
      for (const field of trackedFields) {
        if (data[field] !== undefined && oldTask[field as keyof typeof oldTask] !== data[field]) {
          oldValues[field] = oldTask[field as keyof typeof oldTask];
          newValues[field] = data[field];
        }
      }

      if (Object.keys(oldValues).length > 0) {
        await tx.auditLog.create({
          data: auditService.buildLogData(
            'TASK_UPDATED',
            operator,
            task.id,
            oldTask.ownerId,
            oldTask.assigneeId ?? null,
            oldValues,
            newValues,
          ),
        });
      }

      return task;
    });
  },

  async deleteTask(operator: OperatorSnapshot, id: number) {
    return prisma.$transaction(async (tx) => {
      const oldTask = await tx.task.findUnique({ where: { id } });
      if (!oldTask) throw ApiError.notFound('Task not found');

      await tx.task.delete({ where: { id } });

      await tx.auditLog.create({
        data: auditService.buildLogData(
          'TASK_DELETED',
          operator,
          oldTask.id,
          oldTask.ownerId,
          oldTask.assigneeId ?? null,
          {
            id: oldTask.id,
            title: oldTask.title,
            description: oldTask.description,
            status: oldTask.status,
            ownerId: oldTask.ownerId,
            assigneeId: oldTask.assigneeId,
          },
          null,
        ),
      });
    });
  },

  async assignTask(operator: OperatorSnapshot, id: number, assigneeId: number) {
    return prisma.$transaction(async (tx) => {
      const oldTask = await tx.task.findUnique({ where: { id } });
      if (!oldTask) throw ApiError.notFound('Task not found');

      const task = await tx.task.update({
        where: { id },
        data: { assigneeId },
      });

      await tx.auditLog.create({
        data: auditService.buildLogData(
          'TASK_ASSIGNED',
          operator,
          task.id,
          oldTask.ownerId,
          task.assigneeId ?? null,
          {
            assigneeId: oldTask.assigneeId,
          },
          {
            assigneeId: task.assigneeId,
          },
        ),
      });

      return task;
    });
  },

  async markComplete(operator: OperatorSnapshot, id: number) {
    return prisma.$transaction(async (tx) => {
      const oldTask = await tx.task.findUnique({ where: { id } });
      if (!oldTask) throw ApiError.notFound('Task not found');

      const task = await tx.task.update({
        where: { id },
        data: { status: 'completed' },
      });

      if (oldTask.status !== 'completed') {
        await tx.auditLog.create({
          data: auditService.buildLogData(
            'TASK_COMPLETED',
            operator,
            task.id,
            oldTask.ownerId,
            oldTask.assigneeId ?? null,
            {
              status: oldTask.status,
            },
            {
              status: task.status,
            },
          ),
        });
      }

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
