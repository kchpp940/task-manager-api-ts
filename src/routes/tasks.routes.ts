import { Router } from 'express';
import { compose } from '../middlewares/compose.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  completeTask,
  assignTask,
} from '../controllers/tasks.controller.js';

export const createTaskRoutes = (): Router => {
  const router = Router();
  router.post('/', ...compose(authMiddleware, createTask));
  router.get('/', ...compose(authMiddleware, getTasks));
  router.get('/:id', ...compose(authMiddleware, getTaskById));
  router.put('/:id', ...compose(authMiddleware, updateTask));
  router.delete('/:id', ...compose(authMiddleware, deleteTask));
  router.put('/:id/complete', ...compose(authMiddleware, completeTask));
  router.put('/:id/assign', ...compose(authMiddleware, assignTask));
  return router;
};
