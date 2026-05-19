import { Prisma } from '@prisma/client';
import prisma from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { TaskQueryBuilder, TaskQueryParams } from '../builders/task.query.builder.js';

export interface TaskListContext {
  userId: number;
  userRole: string;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

function buildVisibilityWhere(ctx: TaskListContext): Prisma.TaskWhereInput | undefined {
  if (ctx.userRole === 'admin') {
    return undefined;
  }
  return {
    OR: [{ ownerId: ctx.userId }, { assigneeId: ctx.userId }],
  };
}

export const taskService = {
  // CREATE
  async createTask(ownerId: number, data: any) {
    return prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority || 'medium',
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        ownerId,
        status: 'pending',
      },
    });
  },

  // GET LIST WITH ADVANCED FILTERS AND SORTING
  async getTasks(params: TaskQueryParams, ctx: TaskListContext): Promise<PaginatedResult<any>> {
    const visibilityWhere = buildVisibilityWhere(ctx);
    const builder = new TaskQueryBuilder(params, visibilityWhere)
      .applyVisibility()
      .applyFilters()
      .applySorting()
      .applyPagination();

    const [items, totalItems] = await Promise.all([
      prisma.task.findMany(builder.buildFindManyArgs()),
      prisma.task.count(builder.buildCountArgs()),
    ]);

    const page = params.page ?? 1;
    const limit = params.limit ?? 10;
    const totalPages = Math.ceil(totalItems / limit);

    return {
      items,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  },

  // GET ONE
  async getTaskById(id: number) {
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) throw ApiError.notFound('Task not found');
    return task;
  },

  // UPDATE
  async updateTask(id: number, data: any) {
    const updateData: any = {};

    if (data.title !== undefined) {
      updateData.title = data.title;
    }
    if (data.description !== undefined) {
      updateData.description = data.description;
    }
    if (data.status !== undefined) {
      updateData.status = data.status;
    }
    if (data.priority !== undefined) {
      updateData.priority = data.priority;
    }
    if (data.dueDate !== undefined) {
      updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
    }
    if (data.assigneeId !== undefined) {
      updateData.assigneeId = data.assigneeId;
    }

    return prisma.task.update({
      where: { id },
      data: updateData,
    });
  },

  // DELETE
  async deleteTask(id: number) {
    await prisma.task.delete({ where: { id } });
  },

  // ASSIGN TASK (ADMIN ONLY)
  async assignTask(id: number, assigneeId: number) {
    return prisma.task.update({
      where: { id },
      data: { assigneeId },
    });
  },

  // COMPLETE
  async markComplete(id: number) {
    return prisma.task.update({
      where: { id },
      data: { status: 'completed' },
    });
  },

  // TODAY TASKS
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
