import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.js';
import {
  createTaskValidation,
  updateTaskValidation,
  getTasksQueryValidation,
} from '../validations/task.validation.js';
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  completeTask,
  assignTask,
} from '../controllers/tasks.controller.js';

const taskRouter = Router();

taskRouter.post('/', authMiddleware, validate(createTaskValidation, 'body'), createTask);
taskRouter.get('/', authMiddleware, validate(getTasksQueryValidation, 'query'), getTasks);
taskRouter.get('/:id', authMiddleware, getTaskById);
taskRouter.put('/:id', authMiddleware, validate(updateTaskValidation, 'body'), updateTask);
taskRouter.delete('/:id', authMiddleware, deleteTask);

taskRouter.put('/:id/complete', authMiddleware, completeTask);
taskRouter.put('/:id/assign', authMiddleware, assignTask);

export default taskRouter;
