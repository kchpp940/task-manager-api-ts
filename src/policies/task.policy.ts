import { ApiError } from '../utils/ApiError.js';
import type { TaskAccessResult, TaskUserContext } from '../types/task.types.js';

export interface TaskAccessContext {
  task: {
    id: number;
    ownerId: number;
    assigneeId: number | null;
  };
  userId: number;
  userRole: string;
}

export interface CommentDeleteContext {
  comment: {
    id: number;
    userId: number;
    taskId: number;
  };
  taskOwnerId: number | null;
  userId: number;
  userRole: string;
}

export const TaskAccessPolicy = {
  getTaskListFilter({ userId, userRole }: TaskUserContext) {
    const isAdmin = userRole === 'admin';
    if (isAdmin) {
      return {};
    }
    return { OR: [{ ownerId: userId }, { assigneeId: userId }] };
  },

  checkTaskAccess(
    task: { ownerId: number; assigneeId: number | null },
    { userId, userRole }: TaskUserContext,
  ): TaskAccessResult {
    const isOwner = task.ownerId === userId;
    const isAssignee = task.assigneeId === userId;
    const isAdmin = userRole === 'admin';

    return {
      canRead: isOwner || isAssignee || isAdmin,
      canManage: isOwner || isAdmin,
      isOwner,
      isAssignee,
      isAdmin,
    };
  },

  ensureCanReadTask({ task, userId, userRole }: TaskAccessContext): void {
    const access = this.checkTaskAccess(task, { userId, userRole });
    if (!access.canRead) {
      throw ApiError.forbidden('You do not have permission to access this task');
    }
  },

  ensureCanManageTask({ task, userId, userRole }: TaskAccessContext): void {
    const access = this.checkTaskAccess(task, { userId, userRole });
    if (!access.canManage) {
      throw ApiError.forbidden('You do not have permission to manage this task');
    }
  },

  ensureCanAssignTask({ task, userId, userRole }: TaskAccessContext): void {
    const isAdmin = userRole === 'admin';
    const isOwner = task.ownerId === userId;
    if (!isOwner && !isAdmin) {
      throw ApiError.forbidden('Only task owner or admin can assign tasks');
    }
  },

  ensureCanDeleteComment({ comment, taskOwnerId, userId, userRole }: CommentDeleteContext): void {
    const isCommentAuthor = comment.userId === userId;
    const isAdmin = userRole === 'admin';

    if (isCommentAuthor || isAdmin) {
      return;
    }

    const isTaskOwner = taskOwnerId !== null && taskOwnerId === userId;
    if (!isTaskOwner) {
      throw ApiError.forbidden('You do not have permission to delete this comment');
    }
  },
};
