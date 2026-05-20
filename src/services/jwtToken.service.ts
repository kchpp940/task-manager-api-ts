import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { AuthSessionError } from '../errors/AuthSessionError.js';
import { authConfig } from '../config/auth.config.js';

export interface JwtPayload {
  id: number;
  email: string;
  role: string;
  jti: string;
  iat?: number;
  exp?: number;
}

export class JwtTokenService {
  generateJti(): string {
    return crypto.randomUUID();
  }

  generateToken(payload: { id: number; email: string; role: string }): {
    token: string;
    jti: string;
  } {
    const jti = this.generateJti();
    const token = jwt.sign(
      {
        id: payload.id,
        email: payload.email,
        role: payload.role,
        jti,
      },
      authConfig.jwtSecret,
      {
        expiresIn: authConfig.jwtExpire as jwt.SignOptions['expiresIn'],
      },
    );
    return { token, jti };
  }

  verifyToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, authConfig.jwtSecret) as JwtPayload;
    } catch {
      throw new AuthSessionError();
    }
  }

  decodeToken(token: string): JwtPayload | null {
    try {
      return jwt.decode(token) as JwtPayload | null;
    } catch {
      return null;
    }
  }

  getRemainingSeconds(payload: JwtPayload): number {
    if (!payload.exp || !payload.iat) return 0;
    const now = Math.floor(Date.now() / 1000);
    return Math.max(0, payload.exp - now);
  }
}

export const jwtTokenService = new JwtTokenService();
