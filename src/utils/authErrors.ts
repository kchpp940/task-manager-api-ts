import { ApiError } from './ApiError.js';

export class AuthServiceError extends ApiError {
  constructor(message: string) {
    super(503, message);
    this.name = 'AuthServiceError';
    Object.setPrototypeOf(this, AuthServiceError.prototype);
  }
}

export const authErrors = {
  sessionUnavailable(): AuthServiceError {
    return new AuthServiceError('Session service temporarily unavailable');
  },

  logoutUnavailable(): AuthServiceError {
    return new AuthServiceError('Logout service temporarily unavailable');
  },

  tokenCheckUnavailable(): AuthServiceError {
    return new AuthServiceError('Token validation service temporarily unavailable');
  },
};

export function isAuthServiceError(error: unknown): error is AuthServiceError {
  return error instanceof AuthServiceError;
}
