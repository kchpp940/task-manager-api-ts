import { Request, Response } from 'express';
import prisma from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { TaskAccessPolicy } from '../policies/task.policy.js';

export const createComment = async (req: Request, res: Response) => {
  const { taskId } = req.params;
  const { content } = req.body;

  if (!content) {
    throw ApiError.badRequest('Comment content is required');
  }

  const comment = await prisma.comment.create({
    data: {
      content,
      taskId: Number(taskId),
      userId: req.user!.id,
    },
  });

  return res.json({ success: true, data: comment });
};

export const getComments = async (req: Request, res: Response) => {
  const { taskId } = req.params;

  const comments = await prisma.comment.findMany({
    where: {
      taskId: Number(taskId),
      isDeleted: false,
    },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return res.json({ success: true, data: comments });
};

export const updateComment = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { content } = req.body;

  await TaskAccessPolicy.ensureCanEditComment({
    commentId: Number(id),
    userId: req.user!.id,
    userRole: req.user!.role,
  });

  const comment = await prisma.comment.update({
    where: { id: Number(id) },
    data: { content },
  });

  return res.json({ success: true, data: comment });
};

export const deleteComment = async (req: Request, res: Response) => {
  const { id } = req.params;

  await TaskAccessPolicy.ensureCanDeleteComment({
    commentId: Number(id),
    userId: req.user!.id,
    userRole: req.user!.role,
  });

  await prisma.comment.update({
    where: { id: Number(id) },
    data: {
      isDeleted: true,
      deletedAt: new Date(),
      deletedById: req.user!.id,
      deletedByName: req.user!.name,
      deletedByEmail: req.user!.email,
      deletedByRole: req.user!.role,
    },
  });

  return res.json({ success: true, message: 'Comment deleted' });
};
