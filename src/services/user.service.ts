import prisma from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { reminderService } from './reminder.service.js';

export const userService = {
  async getAllUsers() {
    return prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
  },

  async createUser(data: { name: string; email: string; password: string; role?: string }) {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw ApiError.conflict('Email already exists');
    }

    return prisma.user.create({
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
  },

  async getUserById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id: Number(id) },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw ApiError.notFound('User not found');
    }

    return user;
  },

  async deleteUser(id: string, currentUserId: number, userRole: string) {
    const userId = Number(id);

    const assignedTaskIds = await prisma.task.findMany({
      where: { assigneeId: userId },
      select: { id: true },
    });

    const taskIds = assignedTaskIds.map((t) => t.id);

    await prisma.$transaction(async (tx) => {
      await tx.task.updateMany({
        where: { assigneeId: userId },
        data: { assigneeId: null },
      });

      await tx.user.delete({
        where: { id: userId },
      });

      for (const taskId of taskIds) {
        await reminderService.syncTaskReminders(tx, taskId, currentUserId, userRole);
      }
    });

    return { message: 'User deleted successfully' };
  },

  async updateUser(
    id: string,
    data: Partial<{ name: string; email: string; password: string; role: string }>,
  ) {
    try {
      return await prisma.user.update({
        where: { id: Number(id) },
        data,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      });
    } catch {
      throw ApiError.notFound('User not found');
    }
  },
};
