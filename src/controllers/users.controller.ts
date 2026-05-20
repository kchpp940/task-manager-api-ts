import { Request, Response } from 'express';
import prisma from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getUsers = asyncHandler(async (req: Request, res: Response) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
    orderBy: { id: 'asc' },
  });

  res.json({ success: true, data: users });
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.validatedData!.params;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  if (!user) throw ApiError.notFound('User not found');

  res.json({ success: true, data: user });
});

export const updateUserRole = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.validatedData!.params;
  const { role } = req.validatedData!.body;

  const updated = await prisma.user.update({
    where: { id },
    data: { role },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  res.json({ success: true, message: 'Role updated', data: updated });
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.validatedData!.params;

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw ApiError.notFound('User not found');

  await prisma.user.delete({ where: { id } });

  res.json({ success: true, message: 'User deleted' });
});

export const uploadProfilePicture = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw ApiError.badRequest('No image uploaded');
  }

  const imageUrl = (req.file as any).path;

  const user = await prisma.user.update({
    where: { id: (req as any).user.id },
    data: {
      profileImage: imageUrl,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      profileImage: true,
      createdAt: true,
    },
  });

  res.json({
    success: true,
    message: 'Profile updated',
    data: user,
  });
});
