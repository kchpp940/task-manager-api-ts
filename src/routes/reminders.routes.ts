import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import {
  getPendingReminders,
  getMyPendingReminders,
  markReminderSent,
  getTaskReminders,
  syncTaskReminders,
} from '../controllers/reminders.controller.js';

const reminderRouter = Router();

reminderRouter.get('/pending', authMiddleware, getPendingReminders);
reminderRouter.get('/my', authMiddleware, getMyPendingReminders);
reminderRouter.put('/:id/sent', authMiddleware, markReminderSent);
reminderRouter.get('/task/:taskId', authMiddleware, getTaskReminders);
reminderRouter.post('/task/:taskId/sync', authMiddleware, syncTaskReminders);

export default reminderRouter;
