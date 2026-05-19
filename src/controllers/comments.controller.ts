import { Request, Response } from 'express';
import prisma from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { TaskAccessPolicy } from '../policies/task.policy.js';

export const createComment = asyncHandler(async (req: Request, res: Response) => {
  const { taskId } = req.params;
  const { content } = req.body;
  const userId = req.user!.id;
  const userRole = req.user!.role;

  const taskIdNum = Number(taskId);
  await TaskAccessPolicy.ensureCanReadTask({ taskId: taskIdNum, userId, userRole });

  const comment = await prisma.comment.create({
    data: {
      content,
      taskId: taskIdNum,
      userId,
    },
  });

  return res.status(201).json({ success: true, data: comment });
});

export const getComments = asyncHandler(async (req: Request, res: Response) => {
  const { taskId } = req.params;
  const userId = req.user!.id;
  const userRole = req.user!.role;

  const taskIdNum = Number(taskId);
  await TaskAccessPolicy.ensureCanReadTask({ taskId: taskIdNum, userId, userRole });

  const comments = await prisma.comment.findMany({
    where: { taskId: taskIdNum },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return res.json({ success: true, data: comments });
});

export const deleteComment = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.user!.id;
  const userRole = req.user!.role;

  const commentId = Number(id);

  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: {
      id: true,
      userId: true,
      task: {
        select: { ownerId: true },
      },
    },
  });

  if (!comment) {
    throw ApiError.notFound('Comment not found');
  }

  TaskAccessPolicy.ensureCanDeleteComment({ comment, userId, userRole });

  await prisma.comment.delete({
    where: { id: commentId },
  });

  return res.json({ success: true, message: 'Comment deleted' });
});
