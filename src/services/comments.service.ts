import prisma from '../config/db.js';
import { TaskAccessPolicy } from '../policies/task.policy.js';

export interface CreateCommentData {
  content: string;
}

export interface CommentQuery {
  page?: number;
  limit?: number;
}

export const commentService = {
  async createComment(taskId: number, userId: number, userRole: string, data: CreateCommentData) {
    await TaskAccessPolicy.ensureCanReadTask({ taskId, userId, userRole });

    return prisma.comment.create({
      data: {
        content: data.content,
        taskId,
        userId,
      },
    });
  },

  async getComments(taskId: number, userId: number, userRole: string, query: CommentQuery = {}) {
    await TaskAccessPolicy.ensureCanReadTask({ taskId, userId, userRole });

    const { page = 1, limit = 20 } = query;

    return prisma.comment.findMany({
      where: { taskId },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    });
  },

  async deleteComment(commentId: number, userId: number, userRole: string) {
    await TaskAccessPolicy.ensureCanDeleteComment({ commentId, userId, userRole });

    await prisma.comment.delete({
      where: { id: commentId },
    });
  },
};
