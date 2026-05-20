export type TaskStatus = 'pending' | 'in-progress' | 'completed';

export type TaskSortField = 'createdAt' | 'title' | 'status';
export type TaskSortOrder = 'asc' | 'desc';

export const VALID_STATUSES: TaskStatus[] = ['pending', 'in-progress', 'completed'];
export const VALID_SORT_FIELDS: TaskSortField[] = ['createdAt', 'title', 'status'];
export const VALID_SORT_ORDERS: TaskSortOrder[] = ['asc', 'desc'];

export const QUERY_DEFAULTS = {
  PAGE: 1,
  LIMIT: 10,
  MIN_LIMIT: 1,
  MAX_LIMIT: 100,
  MIN_PAGE: 1,
  MAX_SEARCH_LENGTH: 100,
  SORT_FIELD: 'createdAt' as TaskSortField,
  SORT_ORDER: 'desc' as TaskSortOrder,
} as const;

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  assigneeId?: number;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  assigneeId?: number;
}

export interface TaskQueryInput {
  status?: TaskStatus;
  search?: string;
  page?: number;
  limit?: number;
  dueBefore?: string;
  sortBy?: TaskSortField;
  sortOrder?: TaskSortOrder;
}

export interface TaskUserContext {
  userId: number;
  userRole: string;
}

export interface TaskAccessResult {
  canRead: boolean;
  canManage: boolean;
  isOwner: boolean;
  isAssignee: boolean;
  isAdmin: boolean;
}
