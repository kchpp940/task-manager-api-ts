import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import prisma from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';

const USER_SELECT_FIELDS = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
};

const USER_WITH_PROFILE_SELECT_FIELDS = {
  ...USER_SELECT_FIELDS,
  profileImage: true,
};

export const userService = {
  async getAllUsers() {
    try {
      return await prisma.user.findMany({
        select: USER_SELECT_FIELDS,
        orderBy: { id: 'asc' },
      });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw ApiError.internal('Failed to fetch users');
    }
  },

  async createUser(data: { name: string; email: string; password: string; role?: string }) {
    try {
      const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
      });

      if (existingUser) {
        throw ApiError.conflict('Email already exists');
      }

      return await prisma.user.create({
        data,
        select: USER_SELECT_FIELDS,
      });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2002') {
        throw ApiError.conflict('Email already exists');
      }
      throw ApiError.internal('Failed to create user');
    }
  },

  async getUserById(id: number) {
    try {
      const user = await prisma.user.findUnique({
        where: { id },
        select: USER_SELECT_FIELDS,
      });

      if (!user) {
        throw ApiError.notFound('User not found');
      }

      return user;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2025') {
        throw ApiError.notFound('User not found');
      }
      throw ApiError.internal('Failed to fetch user');
    }
  },

  async updateUserRole(id: number, role: string) {
    try {
      return await prisma.user.update({
        where: { id },
        data: { role },
        select: USER_SELECT_FIELDS,
      });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2025') {
        throw ApiError.notFound('User not found');
      }
      throw ApiError.internal('Failed to update user role');
    }
  },

  async deleteUser(id: number) {
    try {
      await prisma.comment.deleteMany({
        where: { userId: id },
      });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw ApiError.internal('Failed to delete user comments');
    }

    try {
      const ownedTaskIds = await prisma.task.findMany({
        where: { ownerId: id },
        select: { id: true },
      });

      if (ownedTaskIds.length > 0) {
        await prisma.comment.deleteMany({
          where: { taskId: { in: ownedTaskIds.map((t) => t.id) } },
        });
      }
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw ApiError.internal('Failed to delete owned tasks comments');
    }

    try {
      await prisma.task.deleteMany({
        where: { ownerId: id },
      });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw ApiError.internal('Failed to delete owned tasks');
    }

    try {
      await prisma.task.updateMany({
        where: { assigneeId: id },
        data: { assigneeId: null },
      });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw ApiError.internal('Failed to unassign tasks');
    }

    try {
      await prisma.user.delete({
        where: { id },
      });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2025') {
        throw ApiError.notFound('User not found');
      }
      throw ApiError.internal('Failed to delete user');
    }
  },

  async updateProfilePicture(userId: number, imageUrl: string) {
    try {
      return await prisma.user.update({
        where: { id: userId },
        data: { profileImage: imageUrl },
        select: USER_WITH_PROFILE_SELECT_FIELDS,
      });
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof PrismaClientKnownRequestError && error.code === 'P2025') {
        throw ApiError.notFound('User not found');
      }
      throw ApiError.internal('Failed to update profile picture');
    }
  },
};
