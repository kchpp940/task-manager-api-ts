import { Prisma } from '@prisma/client';
import prisma from '../config/db.js';

export type AuditAction =
  | 'TASK_CREATED'
  | 'TASK_UPDATED'
  | 'TASK_ASSIGNED'
  | 'TASK_COMPLETED'
  | 'TASK_DELETED'
  | 'COMMENT_CREATED'
  | 'COMMENT_DELETED';

const VALID_ACTIONS: AuditAction[] = [
  'TASK_CREATED',
  'TASK_UPDATED',
  'TASK_ASSIGNED',
  'TASK_COMPLETED',
  'TASK_DELETED',
  'COMMENT_CREATED',
  'COMMENT_DELETED',
];

export const isAuditAction = (value: string): value is AuditAction => {
  return VALID_ACTIONS.includes(value as AuditAction);
};

type AuditLogCreateInput = Prisma.AuditLogCreateInput;

export interface OperatorSnapshot {
  id: number;
  name: string;
  email: string;
  role: string;
}

export const auditService = {
  buildLogData(
    action: AuditAction,
    operator: OperatorSnapshot,
    taskId: number | null,
    taskOwnerId: number | null,
    taskAssigneeId: number | null,
    oldValues?: Record<string, any> | null,
    newValues?: Record<string, any> | null,
  ): AuditLogCreateInput {
    if (!operator || typeof operator !== 'object') {
      throw new Error('Operator snapshot is required');
    }
    if (!operator.id || typeof operator.id !== 'number' || operator.id <= 0) {
      throw new Error('Operator id is required and must be a positive number');
    }
    if (!operator.name || typeof operator.name !== 'string' || operator.name.trim().length === 0) {
      throw new Error('Operator name is required and must be a non-empty string');
    }
    if (!operator.email || typeof operator.email !== 'string' || !operator.email.includes('@')) {
      throw new Error('Operator email is required and must be valid');
    }
    if (!operator.role || typeof operator.role !== 'string' || operator.role.trim().length === 0) {
      throw new Error('Operator role is required and must be a non-empty string');
    }

    return {
      action,
      operatorId: operator.id,
      operatorName: operator.name,
      operatorEmail: operator.email,
      operatorRole: operator.role,
      taskId: taskId ?? undefined,
      taskOwnerId: taskOwnerId ?? undefined,
      taskAssigneeId: taskAssigneeId ?? undefined,
      oldValues: oldValues as any,
      newValues: newValues as any,
    };
  },

  async log(
    action: AuditAction,
    operator: OperatorSnapshot,
    taskId: number | null,
    taskOwnerId: number | null,
    taskAssigneeId: number | null,
    oldValues?: Record<string, any> | null,
    newValues?: Record<string, any> | null,
  ) {
    return prisma.auditLog.create({
      data: this.buildLogData(
        action,
        operator,
        taskId,
        taskOwnerId,
        taskAssigneeId,
        oldValues,
        newValues,
      ),
    });
  },

  async getAuditLogs(filters: {
    operatorId?: number;
    taskId?: number;
    action?: AuditAction;
    page?: number;
    limit?: number;
    userId?: number;
    isAdmin?: boolean;
  }) {
    const { operatorId, taskId, action, page = 1, limit = 20, userId, isAdmin = false } = filters;

    const where: Prisma.AuditLogWhereInput = {};

    if (operatorId !== undefined) {
      where.operatorId = operatorId;
    }

    if (taskId !== undefined) {
      where.taskId = taskId;
    }

    if (action !== undefined) {
      where.action = action;
    }

    if (!isAdmin && userId !== undefined) {
      where.OR = [{ taskOwnerId: userId }, { taskAssigneeId: userId }];
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        select: {
          id: true,
          action: true,
          operatorId: true,
          operatorName: true,
          operatorEmail: true,
          operatorRole: true,
          taskId: true,
          taskOwnerId: true,
          taskAssigneeId: true,
          oldValues: true,
          newValues: true,
          createdAt: true,
        },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return {
      data: logs.map((log) => ({
        ...log,
        operator: {
          id: log.operatorId,
          name: log.operatorName,
          email: log.operatorEmail,
          role: log.operatorRole,
        },
      })),
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    };
  },
};
