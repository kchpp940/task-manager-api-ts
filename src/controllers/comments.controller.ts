import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import prisma from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { auditService } from '../services/audit.service.js';

const operatorFromRequest = (req: Request) => ({
  id: Number(req.user!.id),
  name: req.user!.name,
  email: req.user!.email,
  role: req.user!.role,
});

export const createComment = asyncHandler(async (req: Request, res: Response) => {
  const { taskId } = req.params;
  const { content } = req.body;

  if (!content) {
    throw ApiError.badRequest('Comment content is required');
  }

  const result = await prisma.$transaction(async (tx) => {
    const task = await tx.task.findUnique({
      where: { id: Number(taskId) },
      select: { ownerId: true, assigneeId: true },
    });

    if (!task) {
      throw ApiError.notFound('Task not found');
    }

    const comment = await tx.comment.create({
      data: {
        content,
        taskId: Number(taskId),
        userId: req.user!.id,
      },
    });

    await tx.auditLog.create({
      data: auditService.buildLogData(
        'COMMENT_CREATED',
        operatorFromRequest(req),
        Number(taskId),
        task.ownerId,
        task.assigneeId ?? null,
        null,
        {
          commentId: comment.id,
          content: comment.content,
        },
      ),
    });

    return comment;
  });

  return res.json({ success: true, data: result });
});

export const getComments = asyncHandler(async (req: Request, res: Response) => {
  const { taskId } = req.params;

  const comments = await prisma.comment.findMany({
    where: { taskId: Number(taskId) },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return res.json({ success: true, data: comments });
});

export const deleteComment = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  await prisma.$transaction(async (tx) => {
    const comment = await tx.comment.findUnique({
      where: { id: Number(id) },
    });

    if (!comment) {
      throw ApiError.notFound('Comment not found');
    }

    if (comment.userId !== req.user!.id && req.user!.role !== 'admin') {
      throw ApiError.forbidden('Not allowed');
    }

    const task = await tx.task.findUnique({
      where: { id: comment.taskId },
      select: { ownerId: true, assigneeId: true },
    });

    await tx.comment.delete({
      where: { id: Number(id) },
    });

    await tx.auditLog.create({
      data: auditService.buildLogData(
        'COMMENT_DELETED',
        operatorFromRequest(req),
        comment.taskId,
        task?.ownerId ?? null,
        task?.assigneeId ?? null,
        {
          commentId: comment.id,
          content: comment.content,
          userId: comment.userId,
        },
        null,
      ),
    });
  });

  return res.json({ success: true, message: 'Comment deleted' });
});
