import rateLimit from 'express-rate-limit';
import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError.js';

const rateLimitHandler = (
  _req: Request,
  _res: Response,
  next: NextFunction,
  options: any,
): void => {
  next(
    ApiError.tooManyRequests(
      options.message || 'Too many requests from this IP, please try again later.',
    ),
  );
};

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: 'Too many requests from this IP, please try again later.',
  handler: rateLimitHandler,
});

export const authLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: 'Too many login attempts, please try again later.',
  handler: rateLimitHandler,
});
