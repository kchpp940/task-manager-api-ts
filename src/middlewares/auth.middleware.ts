import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import prisma from '../config/db.js';

interface JwtPayload {
  id: number;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export const authenticate = asyncHandler(
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(ApiError.unauthorized('Access token is required'));
    }

    const token = authHeader.substring(7);

    try {
      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) return next(ApiError.internal('JWT secret missing'));

      const decoded = jwt.verify(token, jwtSecret) as JwtPayload;

      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      });

      if (!user) {
        return next(ApiError.unauthorized('User not found. Invalid token.'));
      }

      req.user = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      };

      next();
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError)
        return next(ApiError.unauthorized('Token expired'));
      if (error instanceof jwt.JsonWebTokenError)
        return next(ApiError.unauthorized('Invalid token'));
      if (error instanceof jwt.NotBeforeError)
        return next(ApiError.unauthorized('Token not active'));

      return next(ApiError.unauthorized('Authentication failed'));
    }
  },
);

export const authorizeRoles = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(ApiError.unauthorized('User not authenticated'));
    }

    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden(`Access denied. Required roles: ${roles.join(', ')}`));
    }

    next();
  };
};

export const authorizeOwnerOrAdmin = (userIdParam = 'id') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) return next(ApiError.unauthorized('User not authenticated'));

    const resourceUserId = Number(req.params[userIdParam]);
    const currentUserId = req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isAdmin && resourceUserId !== currentUserId) {
      return next(ApiError.forbidden('You can access only your own resources'));
    }

    next();
  };
};

export const adminOnly = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user || req.user.role !== 'admin') {
    return next(ApiError.forbidden('Admin access only'));
  }
  next();
};

export const authMiddleware = authenticate;
