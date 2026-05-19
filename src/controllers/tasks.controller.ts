import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { taskService } from '../services/task.service.js';

export const createTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.createTask(Number(req.user!.id), req.body, req.user!.role);
  res.status(201).json({ success: true, data: task });
});

export const getTasks = asyncHandler(async (req: Request, res: Response) => {
  const tasks = await taskService.getTasks(req.query);
  res.json({ success: true, data: tasks });
});

export const getTaskById = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.getTaskById(Number(req.params.id));
  res.json({ success: true, data: task });
});

export const updateTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.updateTask(
    Number(req.params.id),
    req.body,
    Number(req.user!.id),
    req.user!.role,
  );
  res.json({ success: true, data: task });
});

export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
  await taskService.deleteTask(Number(req.params.id));
  res.json({ success: true, message: 'Task deleted' });
});

export const assignTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.assignTask(
    Number(req.params.id),
    Number(req.body.assigneeId),
    Number(req.user!.id),
    req.user!.role,
  );
  res.json({ success: true, data: task });
});

export const completeTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.markComplete(
    Number(req.params.id),
    Number(req.user!.id),
    req.user!.role,
  );
  res.json({ success: true, data: task });
});

export const getTodayTasks = asyncHandler(async (req: Request, res: Response) => {
  const tasks = await taskService.getTodayTasks(Number(req.user!.id));
  res.json({ success: true, data: tasks });
});
