import type { Prisma } from '@prisma/client';
import type { CreateTaskInput, UpdateTaskInput } from '../types/task.types.js';

export const taskInputMapper = {
  toCreateData(ownerId: number, input: CreateTaskInput): Prisma.TaskCreateInput {
    return {
      title: input.title,
      description: input.description ?? '',
      status: input.status ?? 'pending',
      owner: { connect: { id: ownerId } },
      assignee: input.assigneeId ? { connect: { id: input.assigneeId } } : undefined,
    };
  },

  toUpdateData(input: UpdateTaskInput): Prisma.TaskUpdateInput {
    const data: Prisma.TaskUpdateInput = {};

    if (input.title !== undefined) data.title = input.title;
    if (input.description !== undefined) data.description = input.description;
    if (input.status !== undefined) data.status = input.status;
    if (input.assigneeId !== undefined) {
      data.assignee = input.assigneeId
        ? { connect: { id: input.assigneeId } }
        : { disconnect: true };
    }

    return data;
  },

  toAssignData(assigneeId: number): Prisma.TaskUpdateInput {
    return {
      assignee: { connect: { id: assigneeId } },
    };
  },

  toCompleteData(): Prisma.TaskUpdateInput {
    return {
      status: 'completed',
    };
  },
};
