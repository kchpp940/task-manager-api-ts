import type { Prisma } from '@prisma/client';
import type { TaskQueryInput } from '../types/task.types.js';
import { QUERY_DEFAULTS } from '../types/task.types.js';

export interface TaskQueryParams {
  where: Prisma.TaskWhereInput;
  skip: number;
  take: number;
  orderBy: Prisma.TaskOrderByWithRelationInput;
}

export class TaskQueryBuilder {
  private query: TaskQueryInput;
  private accessFilter: Prisma.TaskWhereInput;

  constructor(query: TaskQueryInput, accessFilter: Prisma.TaskWhereInput) {
    this.query = query;
    this.accessFilter = accessFilter;
  }

  static create(query: TaskQueryInput, accessFilter: Prisma.TaskWhereInput): TaskQueryBuilder {
    return new TaskQueryBuilder(query, accessFilter);
  }

  build(): TaskQueryParams {
    return {
      where: this.buildWhere(),
      skip: this.buildSkip(),
      take: this.buildTake(),
      orderBy: this.buildOrderBy(),
    };
  }

  private buildWhere(): Prisma.TaskWhereInput {
    const { status, search, dueBefore } = this.query;

    const filterWhere: Prisma.TaskWhereInput = {
      status: status || undefined,
      title: search ? { contains: search, mode: 'insensitive' } : undefined,
      createdAt: dueBefore ? { lte: new Date(dueBefore) } : undefined,
    };

    return {
      ...this.accessFilter,
      ...filterWhere,
    };
  }

  private buildSkip(): number {
    const page = this.query.page ?? QUERY_DEFAULTS.PAGE;
    const limit = this.query.limit ?? QUERY_DEFAULTS.LIMIT;
    return (page - 1) * limit;
  }

  private buildTake(): number {
    return this.query.limit ?? QUERY_DEFAULTS.LIMIT;
  }

  private buildOrderBy(): Prisma.TaskOrderByWithRelationInput {
    const sortBy = this.query.sortBy ?? QUERY_DEFAULTS.SORT_FIELD;
    const sortOrder = this.query.sortOrder ?? QUERY_DEFAULTS.SORT_ORDER;
    return { [sortBy]: sortOrder } as Prisma.TaskOrderByWithRelationInput;
  }
}
