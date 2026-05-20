import { ApiError } from '../utils/ApiError.js';

export class AuthSessionError extends ApiError {
  constructor(message = 'Authentication failed') {
    super(401, message);
    this.name = 'AuthSessionError';
  }
}
