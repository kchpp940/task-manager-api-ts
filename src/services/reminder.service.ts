import { PrismaClient, Prisma } from '@prisma/client';
import prisma from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { ReminderPolicy, ReminderContext } from '../policies/reminder.policy.js';

type TxClient = PrismaClient | Prisma.TransactionClient;

export const reminderService = {
  async syncTaskReminders(tx: TxClient, taskId: number, currentUserId: number, userRole: string) {
    const task = await tx.task.findUnique({
      where: { id: taskId },
      select: {
        id: true,
        status: true,
        reminderTime: true,
        dueDate: true,
        ownerId: true,
        assigneeId: true,
      },
    });

    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    if (!ReminderPolicy.canSyncTaskReminders(task, currentUserId, userRole)) {
      throw ApiError.forbidden('You do not have permission to sync reminders for this task');
    }

    const reminderContext: ReminderContext = {
      taskId: task.id,
      status: task.status,
      reminderTime: task.reminderTime,
      dueDate: task.dueDate,
      ownerId: task.ownerId,
      assigneeId: task.assigneeId,
    };

    const validReminders = ReminderPolicy.generateValidReminders(reminderContext);

    const validKeys = new Set(
      validReminders.map((r) => `${r.taskId}-${r.userId}-${r.remindAt.getTime()}`),
    );

    const existingReminders = await tx.taskReminder.findMany({
      where: { taskId, status: 'pending' },
      select: { id: true, userId: true, remindAt: true },
    });

    const idsToCancel = existingReminders
      .filter((r) => !validKeys.has(`${taskId}-${r.userId}-${r.remindAt.getTime()}`))
      .map((r) => r.id);

    if (idsToCancel.length > 0) {
      await tx.taskReminder.updateMany({
        where: { id: { in: idsToCancel } },
        data: { status: 'cancelled' },
      });
    }

    const resultReminders = [];
    for (const valid of validReminders) {
      const reminder = await tx.taskReminder.upsert({
        where: {
          taskId_userId_remindAt: {
            taskId: valid.taskId,
            userId: valid.userId,
            remindAt: valid.remindAt,
          },
        },
        update: {
          status: 'pending',
        },
        create: {
          taskId: valid.taskId,
          userId: valid.userId,
          remindAt: valid.remindAt,
          status: 'pending',
        },
      });
      resultReminders.push(reminder);
    }

    return resultReminders;
  },

  async cancelTaskReminders(tx: TxClient, taskId: number) {
    return tx.taskReminder.updateMany({
      where: { taskId, status: 'pending' },
      data: { status: 'cancelled' },
    });
  },

  async getPendingReminders(filters: {
    userId?: number;
    before?: Date;
    after?: Date;
    currentUserId: number;
    userRole: string;
  }) {
    const { userId, before, after, currentUserId, userRole } = filters;

    const effectiveUserId = ReminderPolicy.getEffectiveQueryUserId(userId, currentUserId, userRole);

    const now = new Date();
    const remindAtFilter: any = { lte: new Date(now.getTime() + 60 * 1000) };
    if (before) {
      remindAtFilter.lte = before;
    }
    if (after) {
      remindAtFilter.gte = after;
    }

    return prisma.taskReminder.findMany({
      where: {
        status: 'pending',
        remindAt: remindAtFilter,
        task: {
          status: { not: 'completed' },
        },
        userId: effectiveUserId,
      },
      include: {
        task: {
          select: {
            id: true,
            title: true,
            description: true,
            status: true,
            dueDate: true,
            ownerId: true,
            assigneeId: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { remindAt: 'asc' },
    });
  },

  async markReminderSent(reminderId: number, currentUserId: number, userRole: string) {
    const reminder = await prisma.taskReminder.findUnique({
      where: { id: reminderId },
      select: { id: true, userId: true },
    });

    if (!reminder) {
      throw ApiError.notFound('Reminder not found');
    }

    if (!ReminderPolicy.canMarkReminderSent(reminder.userId, currentUserId, userRole)) {
      throw ApiError.forbidden('You do not have permission to mark this reminder as sent');
    }

    return prisma.taskReminder.update({
      where: { id: reminderId },
      data: { status: 'sent', sentAt: new Date() },
    });
  },

  async getRemindersByTask(taskId: number, currentUserId: number, userRole: string) {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      select: { ownerId: true, assigneeId: true },
    });

    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    if (!ReminderPolicy.canAccessTaskReminders(task, currentUserId, userRole)) {
      throw ApiError.forbidden("You do not have permission to access this task's reminders");
    }

    return prisma.taskReminder.findMany({
      where: { taskId },
      orderBy: { remindAt: 'asc' },
    });
  },
};
