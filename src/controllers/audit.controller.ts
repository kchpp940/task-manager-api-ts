import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { auditService, AuditAction } from '../services/audit.service.js';

export const getAuditLogs = asyncHandler(async (req: Request, res: Response) => {
  const { operatorId, taskId, action, page, limit } = req.query;

  const isAdmin = req.user!.role === 'admin';

  const result = await auditService.getAuditLogs({
    operatorId: operatorId !== undefined ? Number(operatorId) : undefined,
    taskId: taskId !== undefined ? Number(taskId) : undefined,
    action: action as AuditAction | undefined,
    page: page !== undefined ? Number(page) : undefined,
    limit: limit !== undefined ? Number(limit) : undefined,
    userId: req.user!.id,
    isAdmin,
  });

  res.json({ success: true, ...result });
});
