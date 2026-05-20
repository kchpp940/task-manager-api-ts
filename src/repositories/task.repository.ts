import prisma from '../config/db.js';
import type { Task, Prisma } from '@prisma/client';
import type { TaskQueryParams } from '../builders/task.query.builder.js';

export interface TaskListItem {
  id: number;
  ownerId: number;
  assigneeId: number | null;
}

export const taskRepository = {
  async create(data: Prisma.TaskCreateInput): Promise<Task> {
    return prisma.task.create({ data });
  },

  async findMany(params: TaskQueryParams): Promise<Task[]> {
    return prisma.task.findMany(params);
  },

  async findById(id: number): Promise<Task | null> {
    return prisma.task.findUnique({ where: { id } });
  },

  async findByIdForAccess(id: number): Promise<TaskListItem | null> {
    return prisma.task.findUnique({
      where: { id },
      select: { id: true, ownerId: true, assigneeId: true },
    });
  },

  async update(id: number, data: Prisma.TaskUpdateInput): Promise<Task> {
    return prisma.task.update({ where: { id }, data });
  },

  async delete(id: number): Promise<void> {
    await prisma.task.delete({ where: { id } });
  },

  async findTodayTasks(userId: number): Promise<Task[]> {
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
