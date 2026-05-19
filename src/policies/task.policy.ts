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

export interface CommentEditContext {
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
      select: { id: true, userId: true, taskId: true, isDeleted: true },
    });

    if (!comment) {
      throw ApiError.notFound('Comment not found');
    }

    if (comment.isDeleted) {
      throw ApiError.badRequest('Comment is already deleted');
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

  async ensureCanEditComment({ commentId, userId }: CommentEditContext): Promise<{
    comment: { id: number; userId: number; createdAt: Date; isDeleted: boolean };
  }> {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { id: true, userId: true, createdAt: true, isDeleted: true },
    });

    if (!comment) {
      throw ApiError.notFound('Comment not found');
    }

    if (comment.isDeleted) {
      throw ApiError.badRequest('Cannot edit a deleted comment');
    }

    const isCommentAuthor = comment.userId === userId;

    if (!isCommentAuthor) {
      throw ApiError.forbidden('Only the comment author can edit this comment');
    }

    const EDIT_WINDOW_MINUTES = 30;
    const now = new Date();
    const createdAt = new Date(comment.createdAt);
    const minutesPassed = (now.getTime() - createdAt.getTime()) / (1000 * 60);

    if (minutesPassed > EDIT_WINDOW_MINUTES) {
      throw ApiError.forbidden(
        `Comment can only be edited within ${EDIT_WINDOW_MINUTES} minutes of creation`,
      );
    }

    return { comment };
  },
};
