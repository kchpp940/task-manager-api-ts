import { Prisma } from '@prisma/client';
import { TASK_SORT_FIELDS, SORT_ORDERS } from '../constants/task.constants.js';

export type TaskSortField = (typeof TASK_SORT_FIELDS)[number];
export type SortOrder = (typeof SORT_ORDERS)[number];

export interface TaskFilterParams {
  status?: string;
  priority?: string;
  ownerId?: number;
  assigneeId?: number;
  dueDateFrom?: Date;
  dueDateTo?: Date;
  keyword?: string;
}

export interface TaskQueryParams extends TaskFilterParams {
  page?: number;
  limit?: number;
  sortBy?: TaskSortField;
  sortOrder?: SortOrder;
}

export class TaskQueryBuilder {
  private andConditions: Prisma.TaskWhereInput[] = [];
  private orderBy: Prisma.TaskOrderByWithRelationInput[] = [];
  private skip: number = 0;
  private take: number = 10;

  constructor(
    private params: TaskQueryParams,
    private visibilityWhere?: Prisma.TaskWhereInput,
  ) {}

  applyVisibility(): this {
    if (this.visibilityWhere) {
      this.andConditions.push(this.visibilityWhere);
    }
    return this;
  }

  applyFilters(): this {
    const { status, priority, ownerId, assigneeId, dueDateFrom, dueDateTo, keyword } = this.params;

    const filterWhere: Prisma.TaskWhereInput = {};

    if (status) {
      filterWhere.status = status;
    }

    if (priority) {
      filterWhere.priority = priority;
    }

    if (ownerId) {
      filterWhere.ownerId = ownerId;
    }

    if (assigneeId) {
      filterWhere.assigneeId = assigneeId;
    }

    if (dueDateFrom || dueDateTo) {
      filterWhere.dueDate = {};
      if (dueDateFrom) {
        filterWhere.dueDate.gte = dueDateFrom;
      }
      if (dueDateTo) {
        filterWhere.dueDate.lte = dueDateTo;
      }
    }

    if (Object.keys(filterWhere).length > 0) {
      this.andConditions.push(filterWhere);
    }

    if (keyword) {
      const keywordWhere: Prisma.TaskWhereInput = {
        OR: [
          { title: { contains: keyword, mode: 'insensitive' } },
          { description: { contains: keyword, mode: 'insensitive' } },
        ],
      };
      this.andConditions.push(keywordWhere);
    }

    return this;
  }

  applySorting(): this {
    const { sortBy = 'createdAt', sortOrder = 'desc' } = this.params;

    const orderField = sortBy === 'priority' ? 'priorityRank' : sortBy;
    this.orderBy.push({ [orderField]: sortOrder } as Prisma.TaskOrderByWithRelationInput);
    this.orderBy.push({ id: 'asc' });

    return this;
  }

  applyPagination(): this {
    const page = this.params.page ?? 1;
    const limit = this.params.limit ?? 10;
    this.skip = (page - 1) * limit;
    this.take = limit;
    return this;
  }

  buildWhere(): Prisma.TaskWhereInput {
    if (this.andConditions.length === 0) {
      return {};
    }
    if (this.andConditions.length === 1) {
      return this.andConditions[0];
    }
    return { AND: this.andConditions };
  }

  buildFindManyArgs(): Prisma.TaskFindManyArgs {
    return {
      where: this.buildWhere(),
      orderBy: this.orderBy,
      skip: this.skip,
      take: this.take,
      include: {
        owner: { select: { id: true, name: true, email: true } },
        assignee: { select: { id: true, name: true, email: true } },
        _count: { select: { comments: true } },
      },
    };
  }

  buildCountArgs(): Prisma.TaskCountArgs {
    return {
      where: this.buildWhere(),
    };
  }
}
