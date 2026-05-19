import prisma from '../config/db.js';
import { TaskAccessPolicy, UserContext } from '../policies/task.policy.js';

export const taskService = {
  async createTask(ownerId: number, data: any) {
    return prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        ownerId,
        status: 'pending',
      },
    });
  },

  async getTasks(query: any, user: UserContext) {
    const { status, search, page = 1, limit = 10, dueBefore } = query;

    const policy = new TaskAccessPolicy(null, user);

    return prisma.task.findMany({
      where: {
        status: status || undefined,
        title: search ? { contains: search, mode: 'insensitive' } : undefined,
        createdAt: dueBefore ? { lte: new Date(dueBefore as string) } : undefined,
        ...policy.getListFilter(),
      },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
    });
  },

  async getTaskById(id: number, user: UserContext) {
    const task = await prisma.task.findUnique({ where: { id } });
    return new TaskAccessPolicy(task, user).canView();
  },

  async updateTask(id: number, data: any, user: UserContext) {
    const task = await prisma.task.findUnique({ where: { id } });
    const policy = new TaskAccessPolicy(task, user);
    const sanitized = policy.sanitizeUpdateFields(data);

    return prisma.task.update({
      where: { id },
      data: sanitized,
    });
  },

  async deleteTask(id: number, user: UserContext) {
    const task = await prisma.task.findUnique({ where: { id } });
    new TaskAccessPolicy(task, user).canDelete();

    await prisma.task.delete({ where: { id } });
  },

  async assignTask(id: number, assigneeId: number, user: UserContext) {
    const task = await prisma.task.findUnique({ where: { id } });
    const policy = new TaskAccessPolicy(task, user);

    await policy.validateAssignee(assigneeId, (uid) =>
      prisma.user.findUnique({ where: { id: uid } }),
    );

    return prisma.task.update({
      where: { id },
      data: { assigneeId },
    });
  },

  async markComplete(id: number, user: UserContext) {
    const task = await prisma.task.findUnique({ where: { id } });
    const policy = new TaskAccessPolicy(task, user);
    policy.canComplete();

    return prisma.task.update({
      where: { id },
      data: { status: 'completed' },
    });
  },

  async getTodayTasks(userId: number) {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    return prisma.task.findMany({
      where: {
        ownerId: userId,
        createdAt: { gte: todayStart },
      },
    });
  },
};
