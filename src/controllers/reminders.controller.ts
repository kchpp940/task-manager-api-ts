import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import prisma from '../config/db.js';
import { reminderService } from '../services/reminder.service.js';

export const getPendingReminders = asyncHandler(async (req: Request, res: Response) => {
  const { userId, before, after } = req.query;
  const filters: any = {
    currentUserId: req.user!.id,
    userRole: req.user!.role,
  };

  if (userId !== undefined) {
    filters.userId = Number(userId);
  }
  if (before) {
    filters.before = new Date(before as string);
  }
  if (after) {
    filters.after = new Date(after as string);
  }

  const reminders = await reminderService.getPendingReminders(filters);
  res.json({ success: true, data: reminders });
});

export const getMyPendingReminders = asyncHandler(async (req: Request, res: Response) => {
  const { before, after } = req.query;
  const filters: any = {
    userId: req.user!.id,
    currentUserId: req.user!.id,
    userRole: req.user!.role,
  };

  if (before) {
    filters.before = new Date(before as string);
  }
  if (after) {
    filters.after = new Date(after as string);
  }

  const reminders = await reminderService.getPendingReminders(filters);
  res.json({ success: true, data: reminders });
});

export const markReminderSent = asyncHandler(async (req: Request, res: Response) => {
  const reminder = await reminderService.markReminderSent(
    Number(req.params.id),
    Number(req.user!.id),
    req.user!.role,
  );
  res.json({ success: true, data: reminder });
});

export const getTaskReminders = asyncHandler(async (req: Request, res: Response) => {
  const reminders = await reminderService.getRemindersByTask(
    Number(req.params.taskId),
    Number(req.user!.id),
    req.user!.role,
  );
  res.json({ success: true, data: reminders });
});

export const syncTaskReminders = asyncHandler(async (req: Request, res: Response) => {
  const taskId = Number(req.params.taskId);

  const reminders = await prisma.$transaction(async (tx) => {
    return reminderService.syncTaskReminders(tx, taskId, Number(req.user!.id), req.user!.role);
  });

  res.json({ success: true, data: reminders });
});
