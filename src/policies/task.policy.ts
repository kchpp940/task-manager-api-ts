import { Task, User } from '@prisma/client';
import { ApiError } from '../utils/ApiError.js';

export interface UserContext {
  userId: number;
  userRole: string;
}

export interface AssignValidationResult {
  assignee: User;
}

export interface TaskUpdateFields {
  title?: string;
  description?: string;
}

export interface TaskAssignFields {
  assigneeId: number;
}

const PROTECTED_FIELDS = ['id', 'ownerId', 'assigneeId', 'status', 'createdAt'] as const;

export class TaskAccessPolicy {
  private task: Task | null;
  private user: UserContext;

  constructor(task: Task | null, user: UserContext) {
    this.task = task;
    this.user = user;
  }

  private isAdmin(): boolean {
    return this.user.userRole === 'admin';
  }

  private isOwner(): boolean {
    return this.task !== null && this.task.ownerId === this.user.userId;
  }

  private isAssignee(): boolean {
    return this.task !== null && this.task.assigneeId === this.user.userId;
  }

  ensureExists(): Task {
    if (!this.task) {
      throw ApiError.notFound('Task not found');
    }
    return this.task;
  }

  canView(): Task {
    const task = this.ensureExists();
    if (this.isAdmin() || this.isOwner() || this.isAssignee()) {
      return task;
    }
    throw ApiError.notFound('Task not found');
  }

  canModify(): Task {
    const task = this.ensureExists();
    if (this.isAdmin() || this.isOwner()) {
      return task;
    }
    throw ApiError.forbidden('You are not authorized to modify this task');
  }

  canDelete(): Task {
    const task = this.ensureExists();
    if (this.isAdmin() || this.isOwner()) {
      return task;
    }
    throw ApiError.forbidden('You are not authorized to delete this task');
  }

  canAssign(): Task {
    const task = this.ensureExists();
    if (this.isAdmin() || this.isOwner()) {
      return task;
    }
    throw ApiError.forbidden('You are not authorized to assign this task');
  }

  canComplete(): Task {
    const task = this.ensureExists();
    if (this.isAdmin() || this.isOwner() || this.isAssignee()) {
      return task;
    }
    throw ApiError.forbidden('You are not authorized to complete this task');
  }

  sanitizeUpdateFields(fields: Record<string, any>): TaskUpdateFields {
    this.canModify();

    const sanitized: TaskUpdateFields = {};

    if (fields.title !== undefined) {
      sanitized.title = fields.title;
    }
    if (fields.description !== undefined) {
      sanitized.description = fields.description;
    }

    const receivedProtected = Object.keys(fields).filter((key) =>
      (PROTECTED_FIELDS as readonly string[]).includes(key),
    );
    if (receivedProtected.length > 0) {
      throw ApiError.forbidden(
        `Cannot modify protected fields via update: ${receivedProtected.join(', ')}. ` +
          `Use assign endpoint for assigneeId, complete endpoint for status.`,
      );
    }

    return sanitized;
  }

  async validateAssignee(
    assigneeId: number,
    fetchUser: (id: number) => Promise<User | null>,
  ): Promise<AssignValidationResult> {
    this.canAssign();

    const assignee = await fetchUser(assigneeId);
    if (!assignee) {
      throw ApiError.notFound('Assignee user not found');
    }

    return { assignee };
  }

  getListFilter(): any {
    if (this.isAdmin()) {
      return {};
    }
    return {
      OR: [{ ownerId: this.user.userId }, { assigneeId: this.user.userId }],
    };
  }
}
