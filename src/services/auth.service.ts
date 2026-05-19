import { cacheService } from './cache.service.js';
import { authSessionService } from './authSession.service.js';
import { ApiError } from '../utils/ApiError.js';
import argon2 from 'argon2';
import prisma from '../config/db.js';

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

    const token = await authSessionService.createSession({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return { user, token };
  }

  async logoutUser(token: string) {
    await authSessionService.revokeSession(token);
  }
}

export const authService = new AuthService();
