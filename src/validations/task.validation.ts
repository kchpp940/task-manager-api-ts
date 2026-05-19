import Joi from 'joi';
import {
  TASK_STATUSES,
  TASK_PRIORITIES,
  TASK_SORT_FIELDS,
  SORT_ORDERS,
} from '../constants/task.constants.js';

export const createTaskValidation = Joi.object({
  title: Joi.string().min(3).max(100).required().messages({
    'string.empty': 'Title is required',
    'string.min': 'Title must be at least 3 characters long',
    'string.max': 'Title cannot exceed 100 characters',
  }),

  description: Joi.string().max(500).optional().messages({
    'string.max': 'Description cannot exceed 500 characters',
  }),

  status: Joi.string()
    .valid(...TASK_STATUSES)
    .default('pending')
    .messages({
      'any.only': `Status must be one of: ${TASK_STATUSES.join(', ')}`,
    }),

  priority: Joi.string()
    .valid(...TASK_PRIORITIES)
    .default('medium')
    .messages({
      'any.only': `Priority must be one of: ${TASK_PRIORITIES.join(', ')}`,
    }),

  dueDate: Joi.date().iso().optional().messages({
    'date.base': 'Due date must be a valid ISO date',
    'date.iso': 'Due date must be in ISO 8601 format',
  }),

  assigneeId: Joi.number().integer().optional().messages({
    'number.base': 'Assignee ID must be a number',
    'number.integer': 'Assignee ID must be an integer',
  }),
}).options({ abortEarly: false, stripUnknown: true });

export const updateTaskValidation = Joi.object({
  title: Joi.string().min(3).max(100).optional(),
  description: Joi.string().max(500).optional(),
  status: Joi.string()
    .valid(...TASK_STATUSES)
    .optional(),
  priority: Joi.string()
    .valid(...TASK_PRIORITIES)
    .optional(),
  dueDate: Joi.date().iso().optional(),
  assigneeId: Joi.number().integer().optional(),
}).options({ abortEarly: false, stripUnknown: true });

export const getTasksQueryValidation = Joi.object({
  status: Joi.string()
    .valid(...TASK_STATUSES)
    .optional(),
  priority: Joi.string()
    .valid(...TASK_PRIORITIES)
    .optional(),
  ownerId: Joi.number().integer().optional(),
  assigneeId: Joi.number().integer().optional(),
  dueDateFrom: Joi.date().iso().optional(),
  dueDateTo: Joi.date().iso().optional(),
  keyword: Joi.string().max(100).optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sortBy: Joi.string()
    .valid(...TASK_SORT_FIELDS)
    .default('createdAt'),
  sortOrder: Joi.string()
    .valid(...SORT_ORDERS)
    .default('desc'),
}).options({ abortEarly: false, stripUnknown: true });
