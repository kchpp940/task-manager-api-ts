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
  commentId: number;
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

  async ensureCanDeleteComment({
    commentId,
    userId,
    userRole,
  }: CommentDeleteContext): Promise<void> {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { id: true, userId: true, taskId: true },
    });

    if (!comment) {
      throw ApiError.notFound('Comment not found');
    }

    const isCommentAuthor = comment.userId === userId;
    const isAdmin = userRole === 'admin';

    if (isCommentAuthor || isAdmin) {
      return;
    }

    const task = await prisma.task.findUnique({
      where: { id: comment.taskId },
      select: { ownerId: true },
    });

    const isTaskOwner = task && task.ownerId === userId;

    if (!isTaskOwner) {
      throw ApiError.forbidden('You do not have permission to delete this comment');
    }
  },
};
