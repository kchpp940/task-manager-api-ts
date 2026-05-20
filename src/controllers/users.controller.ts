import type { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { userService } from '../services/user.service.js';
import { ApiError } from '../utils/ApiError.js';

export const getUsers = asyncHandler(async (req: Request, res: Response) => {
  const users = await userService.getAllUsers();
  res.json({ success: true, data: users });
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.validatedData!.params;
  const user = await userService.getUserById(id);
  res.json({ success: true, data: user });
});

export const updateUserRole = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.validatedData!.params;
  const { role } = req.validatedData!.body;

  const updated = await userService.updateUserRole(id, role);
  res.json({ success: true, message: 'Role updated', data: updated });
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.validatedData!.params;
  await userService.deleteUser(id);
  res.json({ success: true, message: 'User deleted' });
});

export const uploadProfilePicture = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw ApiError.badRequest('No image uploaded');
  }

  const imageUrl = (req.file as any).path;
  const user = await userService.updateProfilePicture(req.user.id, imageUrl);

  return res.json({
    success: true,
    message: 'Profile updated',
    data: user,
  });
});
