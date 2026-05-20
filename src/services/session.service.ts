import prisma from '../config/db.js';
import { AuthSessionError } from '../errors/AuthSessionError.js';
import { jwtTokenService } from './jwtToken.service.js';
import { sessionStore } from './sessionStore.js';
import { authConfig } from '../config/auth.config.js';

export interface AuthenticatedUser {
  id: number;
  email: string;
  name: string;
  role: string;
}

export class SessionService {
  async getUserById(userId: number): Promise<AuthenticatedUser | null> {
    return await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });
  }

  async authenticate(token: string): Promise<AuthenticatedUser> {
    if (!token) {
      throw new AuthSessionError();
    }

    const payload = jwtTokenService.verifyToken(token);

    const isBlacklisted = await sessionStore.isBlacklisted(payload.jti);
    if (isBlacklisted) {
      throw new AuthSessionError();
    }

    const session = await sessionStore.getValidSession(payload.jti);

    if (session.jti !== payload.jti || session.userId !== payload.id) {
      throw new AuthSessionError();
    }

    const user = await this.getUserById(payload.id);
    if (!user) {
      throw new AuthSessionError();
    }

    return user;
  }

  async createLoginSession(
    userId: number,
    email: string,
    role: string,
  ): Promise<{ user: AuthenticatedUser; token: string }> {
    const user = await this.getUserById(userId);
    if (!user) {
      throw new AuthSessionError();
    }

    const { token, jti } = jwtTokenService.generateToken({
      id: userId,
      email,
      role,
    });

    const payload = jwtTokenService.decodeToken(token);
    const ttlSeconds = payload
      ? jwtTokenService.getRemainingSeconds(payload)
      : authConfig.defaultTokenTTL;

    await sessionStore.createSession(jti, userId, ttlSeconds);

    return { user, token };
  }

  async revokeSession(token: string): Promise<void> {
    const payload = jwtTokenService.decodeToken(token);
    if (!payload || !payload.jti) {
      return;
    }

    await sessionStore.deleteSession(payload.jti);

    const remainingSeconds = jwtTokenService.getRemainingSeconds(payload);
    if (remainingSeconds > 0) {
      await sessionStore.addToBlacklist(payload.jti, remainingSeconds);
    }
  }
}

export const sessionService = new SessionService();
