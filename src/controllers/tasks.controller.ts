import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { taskService } from '../services/task.service.js';

const getUserContext = (req: Request) => ({
  userId: Number(req.user!.id),
  userRole: req.user!.role,
});

export const createTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.createTask(Number(req.user!.id), req.body);
  res.status(201).json({ success: true, data: task });
});

export const getTasks = asyncHandler(async (req: Request, res: Response) => {
  const tasks = await taskService.getTasks(req.query, getUserContext(req));
  res.json({ success: true, data: tasks });
});

export const getTaskById = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.getTaskById(Number(req.params.id), getUserContext(req));
  res.json({ success: true, data: task });
});

export const updateTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.updateTask(Number(req.params.id), req.body, getUserContext(req));
  res.json({ success: true, data: task });
});

export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
  await taskService.deleteTask(Number(req.params.id), getUserContext(req));
  res.json({ success: true, message: 'Task deleted' });
});

export const assignTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.assignTask(
    Number(req.params.id),
    Number(req.body.assigneeId),
    getUserContext(req),
  );
  res.json({ success: true, data: task });
});

export const completeTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.markComplete(Number(req.params.id), getUserContext(req));
  res.json({ success: true, data: task });
});

export const getTodayTasks = asyncHandler(async (req: Request, res: Response) => {
  const tasks = await taskService.getTodayTasks(Number(req.user!.id));
  res.json({ success: true, data: tasks });
});
