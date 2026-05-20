import prisma from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';

interface WorkspaceData {
  createdTasksCount: number;
  assignedTasksCount: number;
  upcomingDueTasks: Array<{
    id: number;
    title: string;
    status: string;
    priority: string;
    dueDate: Date | null;
    owner: { name: string };
    assignee: { name: string } | null;
  }>;
  overdueTasks: Array<{
    id: number;
    title: string;
    status: string;
    priority: string;
    dueDate: Date | null;
    owner: { name: string };
    assignee: { name: string } | null;
  }>;
  recentlyCommentedTasks: Array<{
    id: number;
    title: string;
    status: string;
    priority: string;
    lastCommentAt: Date;
    lastCommentContent: string;
    commentAuthor: { name: string };
  }>;
  highPriorityIncompleteTasks: Array<{
    id: number;
    title: string;
    status: string;
    priority: string;
    dueDate: Date | null;
    owner: { name: string };
    assignee: { name: string } | null;
  }>;
}

const buildTargetUserTaskWhere = (targetUserId: number) => ({
  OR: [{ ownerId: targetUserId }, { assigneeId: targetUserId }],
});

const taskSelectFields = {
  id: true,
  title: true,
  status: true,
  priority: true,
  dueDate: true,
  owner: { select: { name: true } },
  assignee: { select: { name: true } },
};

export const workspaceService = {
  async getWorkspaceData(
    targetUserId: number,
    currentUserId: number,
    currentUserRole: string,
  ): Promise<WorkspaceData> {
    const isAdmin = currentUserRole === 'admin';

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!targetUser) {
      throw ApiError.notFound('Target user not found');
    }

    if (!isAdmin && targetUserId !== currentUserId) {
      throw ApiError.forbidden('You can only view your own workspace data');
    }

    const targetUserTaskWhere = buildTargetUserTaskWhere(targetUserId);
    const now = new Date();
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const highPriorityValues = ['high', 'urgent'];

    const [
      createdTasksCount,
      assignedTasksCount,
      upcomingDueTasks,
      overdueTasks,
      recentComments,
      highPriorityIncompleteTasks,
    ] = await Promise.all([
      prisma.task.count({
        where: {
          ...targetUserTaskWhere,
          ownerId: targetUserId,
        },
      }),

      prisma.task.count({
        where: {
          ...targetUserTaskWhere,
          assigneeId: targetUserId,
        },
      }),

      prisma.task.findMany({
        where: {
          ...targetUserTaskWhere,
          dueDate: {
            gte: now,
            lte: sevenDaysLater,
          },
          status: { not: 'completed' },
        },
        select: taskSelectFields,
        orderBy: { dueDate: 'asc' },
        take: 10,
      }),

      prisma.task.findMany({
        where: {
          ...targetUserTaskWhere,
          dueDate: { lt: now },
          status: { not: 'completed' },
        },
        select: taskSelectFields,
        orderBy: { dueDate: 'asc' },
        take: 10,
      }),

      prisma.comment.findMany({
        where: {
          userId: targetUserId,
          task: targetUserTaskWhere,
        },
        orderBy: [{ taskId: 'asc' }, { createdAt: 'desc' }],
        distinct: ['taskId'],
        take: 10,
        include: {
          task: {
            select: {
              id: true,
              title: true,
              status: true,
              priority: true,
            },
          },
          user: {
            select: { name: true },
          },
        },
      }),

      prisma.task.findMany({
        where: {
          ...targetUserTaskWhere,
          priority: { in: highPriorityValues },
          status: { not: 'completed' },
        },
        select: taskSelectFields,
        orderBy: { dueDate: 'asc' },
        take: 10,
      }),
    ]);

    const recentlyCommentedTasks = recentComments.map((c) => ({
      id: c.task.id,
      title: c.task.title,
      status: c.task.status,
      priority: c.task.priority,
      lastCommentAt: c.createdAt,
      lastCommentContent: c.content,
      commentAuthor: { name: c.user.name },
    }));

    return {
      createdTasksCount,
      assignedTasksCount,
      upcomingDueTasks,
      overdueTasks,
      recentlyCommentedTasks,
      highPriorityIncompleteTasks,
    };
  },
};
