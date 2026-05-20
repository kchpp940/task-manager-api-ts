import { ApiError } from './ApiError.js';

export class RateLimitServiceError extends ApiError {
  constructor(message: string) {
    super(503, message);
    this.name = 'RateLimitServiceError';
    Object.setPrototypeOf(this, RateLimitServiceError.prototype);
  }
}

export const rateLimitErrors = {
  serviceUnavailable(): RateLimitServiceError {
    return new RateLimitServiceError('Rate limiting service temporarily unavailable');
  },
};

export function isRateLimitServiceError(error: unknown): error is RateLimitServiceError {
  return error instanceof RateLimitServiceError;
}
