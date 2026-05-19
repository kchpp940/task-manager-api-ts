import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { taskService } from '../services/task.service.js';

const operatorFromRequest = (req: Request) => ({
  id: Number(req.user!.id),
  name: req.user!.name,
  email: req.user!.email,
  role: req.user!.role,
});

// CREATE TASK
export const createTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.createTask(operatorFromRequest(req), req.body);
  res.status(201).json({ success: true, data: task });
});

// GET LIST
export const getTasks = asyncHandler(async (req: Request, res: Response) => {
  const tasks = await taskService.getTasks(req.query);
  res.json({ success: true, data: tasks });
});

// GET BY ID
export const getTaskById = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.getTaskById(Number(req.params.id));
  res.json({ success: true, data: task });
});

// UPDATE
export const updateTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.updateTask(
    operatorFromRequest(req),
    Number(req.params.id),
    req.body,
  );
  res.json({ success: true, data: task });
});

// DELETE
export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
  await taskService.deleteTask(operatorFromRequest(req), Number(req.params.id));
  res.json({ success: true, message: 'Task deleted' });
});

// ASSIGN
export const assignTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.assignTask(
    operatorFromRequest(req),
    Number(req.params.id),
    Number(req.body.assigneeId),
  );
  res.json({ success: true, data: task });
});

// MARK COMPLETE
export const completeTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.markComplete(operatorFromRequest(req), Number(req.params.id));
  res.json({ success: true, data: task });
});

// TODAY TASKS
export const getTodayTasks = asyncHandler(async (req: Request, res: Response) => {
  const tasks = await taskService.getTodayTasks(Number(req.user!.id));
  res.json({ success: true, data: tasks });
});
