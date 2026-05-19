import jwt from 'jsonwebtoken';
import { jwtConfig } from '../config/jwt.js';

export interface VerifiedToken {
  id: number;
  email: string;
  role: string;
  jti: string;
  iat: number;
  exp: number;
}

export class InvalidTokenError extends Error {
  constructor(message: string = 'Invalid token') {
    super(message);
    this.name = 'InvalidTokenError';
  }
}

export class TokenExpiredError extends Error {
  constructor(message: string = 'Token expired') {
    super(message);
    this.name = 'TokenExpiredError';
  }
}

export function verifyToken(token: string): VerifiedToken {
  if (!jwtConfig.secret) {
    throw new Error('JWT_SECRET not set in environment');
  }

  try {
    const decoded = jwt.verify(token, jwtConfig.secret) as VerifiedToken;

    if (!decoded.jti) {
      throw new InvalidTokenError('Invalid token: missing jti');
    }

    if (typeof decoded.id !== 'number' || !decoded.email || !decoded.role) {
      throw new InvalidTokenError('Invalid token payload');
    }

    if (!decoded.exp || !decoded.iat) {
      throw new InvalidTokenError('Invalid token: missing exp/iat');
    }

    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new TokenExpiredError();
    }
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.NotBeforeError) {
      throw new InvalidTokenError();
    }
    if (error instanceof InvalidTokenError || error instanceof TokenExpiredError) {
      throw error;
    }
    throw new InvalidTokenError();
  }
}
