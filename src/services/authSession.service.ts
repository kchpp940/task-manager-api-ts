import { generateToken } from '../utils/generateToken.js';
import { verifyToken, TokenExpiredError, VerifiedToken } from '../utils/jwt.js';
import { cacheService } from './cache.service.js';
import { jwtConfig } from '../config/jwt.js';
import { ApiError } from '../utils/ApiError.js';

export interface CreateSessionOptions {
  id: number;
  email: string;
  role: string;
}

export interface ValidatedSession {
  id: number;
  email: string;
  role: string;
}

export class AuthSessionService {
  async createSession(user: CreateSessionOptions): Promise<string> {
    const { token, jti } = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    await cacheService.createSession(user.id.toString(), jti, jwtConfig.expireInSeconds);

    return token;
  }

  async validateSession(token: string): Promise<ValidatedSession> {
    try {
      const decoded: VerifiedToken = verifyToken(token);
      const { id, email, role, jti } = decoded;

      const isBlacklisted = await cacheService.isTokenBlacklisted(jti);
      if (isBlacklisted) {
        throw ApiError.unauthorized('Invalid or expired token');
      }

      const session = await cacheService.getSession(id.toString(), jti);
      if (!session) {
        throw ApiError.unauthorized('Invalid or expired token');
      }

      return { id, email, role };
    } catch (error) {
      if (error instanceof TokenExpiredError) {
        throw ApiError.unauthorized('Invalid or expired token');
      }
      if (error instanceof ApiError) {
        throw error;
      }
      throw ApiError.unauthorized('Invalid or expired token');
    }
  }

  async revokeSession(token: string): Promise<void> {
    try {
      const decoded = verifyToken(token);
      const userId = decoded.id.toString();
      const { jti, exp } = decoded;

      await cacheService.deleteSession(userId, jti);

      const now = Math.floor(Date.now() / 1000);
      const remainingTtl = Math.max(0, exp - now);

      if (remainingTtl > 0) {
        await cacheService.blacklistToken(jti, remainingTtl);
      }
    } catch (error) {
      if (error instanceof TokenExpiredError) {
        return;
      }
      throw ApiError.unauthorized('Invalid token');
    }
  }
}

export const authSessionService = new AuthSessionService();
