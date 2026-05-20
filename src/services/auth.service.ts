import { cacheService } from './cache.service.js';
import { generateToken } from '../utils/generateToken.js';
import { ApiError } from '../utils/ApiError.js';
import { authErrors, isAuthServiceError } from '../utils/authErrors.js';
import argon2 from 'argon2';
import prisma from '../config/db.js';

function handleAuthError(error: unknown, fallbackMessage: string): never {
  if (isAuthServiceError(error)) {
    throw error;
  }
  throw ApiError.internal(fallbackMessage);
}

export class AuthService {
  async registerUser(data: { name: string; email: string; password: string; role?: string }) {
    const { name, email, password, role } = data;

    const cachedUser = await cacheService.getCachedUser(email);
    if (cachedUser) {
      throw ApiError.conflict('User already exists (cached)');
    }

    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) throw ApiError.conflict('User already exists');

    const hashedPassword = await argon2.hash(password);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role || 'user',
      },
    });

    await cacheService.cacheUser(email, user);

    return user;
  }

  async loginUser(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw ApiError.unauthorized('Invalid credentials');

    const isMatch = await argon2.verify(user.password, password);
    if (!isMatch) throw ApiError.unauthorized('Invalid credentials');

    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    try {
      await cacheService.createSession(token, user.id.toString());
    } catch (error) {
      handleAuthError(error, 'Authentication service temporarily unavailable');
    }

    return { user, token };
  }

  async logoutUser(token: string) {
    try {
      await cacheService.blacklistToken(token);
    } catch (error) {
      if (isAuthServiceError(error)) {
        throw authErrors.logoutUnavailable();
      }
      throw error;
    }
  }
}

export const authService = new AuthService();
