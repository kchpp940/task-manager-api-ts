import { ApiError } from '../utils/ApiError.js';
import { taskRepository } from '../repositories/task.repository.js';
import { TaskAccessPolicy } from '../policies/task.policy.js';
import { taskInputMapper } from '../mappers/task.mapper.js';
import { TaskQueryBuilder } from '../builders/task.query.builder.js';
import type {
  CreateTaskInput,
  UpdateTaskInput,
  TaskQueryInput,
  TaskUserContext,
} from '../types/task.types.js';

export const taskService = {
  async createTask(ownerId: number, input: CreateTaskInput) {
    const data = taskInputMapper.toCreateData(ownerId, input);
    return taskRepository.create(data);
  },

  async getTasks(query: TaskQueryInput, userContext: TaskUserContext) {
    const accessFilter = TaskAccessPolicy.getTaskListFilter(userContext);
    const queryParams = TaskQueryBuilder.create(query, accessFilter).build();
    return taskRepository.findMany(queryParams);
  },

  async getTaskById(taskId: number, userContext: TaskUserContext) {
    const taskForAccess = await taskRepository.findByIdForAccess(taskId);
    if (!taskForAccess) {
      throw ApiError.notFound('Task not found');
    }

    TaskAccessPolicy.ensureCanReadTask({
      task: taskForAccess,
      userId: userContext.userId,
      userRole: userContext.userRole,
    });

    const task = await taskRepository.findById(taskId);
    if (!task) {
      throw ApiError.notFound('Task not found');
    }
    return task;
  },

  async updateTask(taskId: number, input: UpdateTaskInput, userContext: TaskUserContext) {
    const taskForAccess = await taskRepository.findByIdForAccess(taskId);
    if (!taskForAccess) {
      throw ApiError.notFound('Task not found');
    }

    TaskAccessPolicy.ensureCanManageTask({
      task: taskForAccess,
      userId: userContext.userId,
      userRole: userContext.userRole,
    });

    const data = taskInputMapper.toUpdateData(input);
    return taskRepository.update(taskId, data);
  },

  async deleteTask(taskId: number, userContext: TaskUserContext) {
    const taskForAccess = await taskRepository.findByIdForAccess(taskId);
    if (!taskForAccess) {
      throw ApiError.notFound('Task not found');
    }

    TaskAccessPolicy.ensureCanManageTask({
      task: taskForAccess,
      userId: userContext.userId,
      userRole: userContext.userRole,
    });

    await taskRepository.delete(taskId);
  },

  async assignTask(taskId: number, assigneeId: number, userContext: TaskUserContext) {
    const taskForAccess = await taskRepository.findByIdForAccess(taskId);
    if (!taskForAccess) {
      throw ApiError.notFound('Task not found');
    }

    TaskAccessPolicy.ensureCanAssignTask({
      task: taskForAccess,
      userId: userContext.userId,
      userRole: userContext.userRole,
    });

    const data = taskInputMapper.toAssignData(assigneeId);
    return taskRepository.update(taskId, data);
  },

  async markComplete(taskId: number, userContext: TaskUserContext) {
    const taskForAccess = await taskRepository.findByIdForAccess(taskId);
    if (!taskForAccess) {
      throw ApiError.notFound('Task not found');
    }

    TaskAccessPolicy.ensureCanManageTask({
      task: taskForAccess,
      userId: userContext.userId,
      userRole: userContext.userRole,
    });

    const data = taskInputMapper.toCompleteData();
    return taskRepository.update(taskId, data);
  },

  async getTodayTasks(userId: number) {
    return taskRepository.findTodayTasks(userId);
  },
};
