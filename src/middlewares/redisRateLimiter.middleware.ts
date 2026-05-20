import type { Request, Response, NextFunction } from 'express';
import { cacheService } from '../services/cache.service.js';
import { rateLimitErrors, isRateLimitServiceError } from '../utils/rateLimitErrors.js';

export enum RateLimitFallback {
  ALLOW = 'ALLOW',
  BLOCK = 'BLOCK',
}

interface RateLimitConfig {
  windowMs: number;
  max: number;
  message?: string;
  skipSuccessfulRequests?: boolean;
  fallback?: RateLimitFallback;
}

export const redisRateLimiter = (config: RateLimitConfig) => {
  const {
    windowMs,
    max,
    message = 'Too many requests, please try again later.',
    skipSuccessfulRequests = false,
    fallback = RateLimitFallback.ALLOW,
  } = config;

  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const identifier = req.ip || req.socket.remoteAddress || 'unknown';
      const key = `${req.path}:${identifier}`;

      const count = await cacheService.incrementRateLimit(key, windowMs);

      res.setHeader('X-RateLimit-Limit', max);
      res.setHeader('X-RateLimit-Remaining', Math.max(0, max - count));
      res.setHeader('X-RateLimit-Reset', Date.now() + windowMs);

      if (count > max) {
        return res.status(429).json({
          success: false,
          message,
          retryAfter: windowMs / 1000,
        });
      }

      if (skipSuccessfulRequests) {
        const originalJson = res.json.bind(res);
        res.json = function (data: any) {
          if (res.statusCode < 400) {
            cacheService.getRateLimitCount(key).then((currentCount) => {
              if (currentCount > 0) {
              }
            });
          }
          return originalJson(data);
        };
      }

      next();
    } catch (error) {
      console.error('Rate limiter error:', error);

      if (isRateLimitServiceError(error)) {
        if (fallback === RateLimitFallback.ALLOW) {
          console.warn('⚠️ Rate limiter fallback: ALLOW request due to service unavailability');
          return next();
        }
        if (fallback === RateLimitFallback.BLOCK) {
          return next(rateLimitErrors.serviceUnavailable());
        }
      }

      return next(error);
    }
  };
};

export const apiRateLimiter = redisRateLimiter({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  fallback: RateLimitFallback.ALLOW,
});

export const authRateLimiter = redisRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.AUTH_RATE_LIMIT_MAX || '5'),
  message: 'Too many authentication attempts, please try again after 15 minutes.',
  skipSuccessfulRequests: true,
  fallback: RateLimitFallback.BLOCK,
});
