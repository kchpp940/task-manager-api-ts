import prisma from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';

export interface TaskAccessContext {
  taskId: number;
  userId: number;
  userRole: string;
}

export interface TaskWithAccess extends TaskAccessContext {
  task: {
    id: number;
    ownerId: number;
    assigneeId: number | null;
  };
}

export interface CommentDeleteContext {
  comment: {
    userId: number;
    task: {
      ownerId: number;
    };
  };
  userId: number;
  userRole: string;
}

export const TaskAccessPolicy = {
  async ensureCanReadTask({
    taskId,
    userId,
    userRole,
  }: TaskAccessContext): Promise<TaskWithAccess> {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      select: { id: true, ownerId: true, assigneeId: true },
    });

    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    const isOwner = task.ownerId === userId;
    const isAssignee = task.assigneeId === userId;
    const isAdmin = userRole === 'admin';

    if (!isOwner && !isAssignee && !isAdmin) {
      throw ApiError.forbidden('You do not have permission to access this task');
    }

    return { taskId, userId, userRole, task };
  },

  async ensureCanManageTask({
    taskId,
    userId,
    userRole,
  }: TaskAccessContext): Promise<TaskWithAccess> {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      select: { id: true, ownerId: true, assigneeId: true },
    });

    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    const isOwner = task.ownerId === userId;
    const isAdmin = userRole === 'admin';

    if (!isOwner && !isAdmin) {
      throw ApiError.forbidden('You do not have permission to manage this task');
    }

    return { taskId, userId, userRole, task };
  },

  ensureCanDeleteComment({ comment, userId, userRole }: CommentDeleteContext): void {
    const isCommentAuthor = comment.userId === userId;
    const isAdmin = userRole === 'admin';
    const isTaskOwner = comment.task.ownerId === userId;

    if (!isCommentAuthor && !isAdmin && !isTaskOwner) {
      throw ApiError.forbidden('You do not have permission to delete this comment');
    }
  },
};
