import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.js';
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  completeTask,
  assignTask,
} from '../controllers/tasks.controller.js';
import {
  createTaskValidation,
  updateTaskValidation,
  getTasksQueryValidation,
} from '../validations/task.validation.js';

const taskRouter = Router();

taskRouter.post('/', authMiddleware, validate(createTaskValidation), createTask);
taskRouter.get('/', authMiddleware, validate(getTasksQueryValidation, 'query'), getTasks);
taskRouter.get('/:id', authMiddleware, getTaskById);
taskRouter.put('/:id', authMiddleware, validate(updateTaskValidation), updateTask);
taskRouter.delete('/:id', authMiddleware, deleteTask);

// ⭐ COMPLETE TASK
taskRouter.put('/:id/complete', authMiddleware, completeTask);

// ⭐ ASSIGN TASK (the route you were missing!)
taskRouter.put('/:id/assign', authMiddleware, assignTask);

export default taskRouter;
