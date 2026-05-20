import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { taskService } from '../services/task.service.js';
import type {
  CreateTaskInput,
  UpdateTaskInput,
  TaskQueryInput,
  TaskUserContext,
} from '../types/task.types.js';

const getUserContext = (req: Request): TaskUserContext => ({
  userId: req.user!.id,
  userRole: req.user!.role,
});

export const createTask = asyncHandler(async (req: Request, res: Response) => {
  const userContext = getUserContext(req);
  const input: CreateTaskInput = {
    title: req.body.title,
    description: req.body.description,
    status: req.body.status,
    assigneeId: req.body.assigneeId,
  };
  const task = await taskService.createTask(userContext.userId, input);
  res.status(201).json({ success: true, data: task });
});

export const getTasks = asyncHandler(async (req: Request, res: Response) => {
  const userContext = getUserContext(req);
  const tasks = await taskService.getTasks(req.query as TaskQueryInput, userContext);
  res.json({ success: true, data: tasks });
});

export const getTaskById = asyncHandler(async (req: Request, res: Response) => {
  const userContext = getUserContext(req);
  const taskId = Number(req.params.id);
  const task = await taskService.getTaskById(taskId, userContext);
  res.json({ success: true, data: task });
});

export const updateTask = asyncHandler(async (req: Request, res: Response) => {
  const userContext = getUserContext(req);
  const taskId = Number(req.params.id);
  const input: UpdateTaskInput = {
    title: req.body.title,
    description: req.body.description,
    status: req.body.status,
    assigneeId: req.body.assigneeId,
  };
  const task = await taskService.updateTask(taskId, input, userContext);
  res.json({ success: true, data: task });
});

export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
  const userContext = getUserContext(req);
  const taskId = Number(req.params.id);
  await taskService.deleteTask(taskId, userContext);
  res.json({ success: true, message: 'Task deleted' });
});

export const assignTask = asyncHandler(async (req: Request, res: Response) => {
  const userContext = getUserContext(req);
  const taskId = Number(req.params.id);
  const assigneeId = Number(req.body.assigneeId);
  const task = await taskService.assignTask(taskId, assigneeId, userContext);
  res.json({ success: true, data: task });
});

export const completeTask = asyncHandler(async (req: Request, res: Response) => {
  const userContext = getUserContext(req);
  const taskId = Number(req.params.id);
  const task = await taskService.markComplete(taskId, userContext);
  res.json({ success: true, data: task });
});

export const getTodayTasks = asyncHandler(async (req: Request, res: Response) => {
  const userContext = getUserContext(req);
  const tasks = await taskService.getTodayTasks(userContext.userId);
  res.json({ success: true, data: tasks });
});
