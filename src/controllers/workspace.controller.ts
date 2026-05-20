import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { workspaceService } from '../services/workspace.service.js';
import { ApiError } from '../utils/ApiError.js';

export const getWorkspace = asyncHandler(async (req: Request, res: Response) => {
  const currentUserId = req.user!.id;
  const currentUserRole = req.user!.role;
  const isAdmin = currentUserRole === 'admin';

  const requestedUserId = req.query.userId;

  if (!isAdmin && requestedUserId !== undefined) {
    throw ApiError.forbidden('Non-admin users cannot specify userId parameter');
  }

  let targetUserId = currentUserId;

  if (isAdmin && requestedUserId !== undefined) {
    const parsed = Number(requestedUserId);
    if (isNaN(parsed) || !Number.isInteger(parsed) || parsed <= 0) {
      throw ApiError.badRequest('userId must be a positive integer');
    }
    targetUserId = parsed;
  }

  const data = await workspaceService.getWorkspaceData(
    targetUserId,
    currentUserId,
    currentUserRole,
  );

  res.json({
    success: true,
    data,
  });
});
