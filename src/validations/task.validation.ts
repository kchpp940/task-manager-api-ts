import Joi from 'joi';
import { QUERY_DEFAULTS } from '../types/task.types.js';

export const createTaskValidation = Joi.object({
  title: Joi.string().min(3).max(100).required().messages({
    'string.empty': 'Title is required',
    'string.min': 'Title must be at least 3 characters long',
    'string.max': 'Title cannot exceed 100 characters',
  }),

  description: Joi.string().max(500).optional().messages({
    'string.max': 'Description cannot exceed 500 characters',
  }),

  status: Joi.string().valid('pending', 'in-progress', 'completed').default('pending').messages({
    'any.only': "Status must be 'pending', 'in-progress', or 'completed'",
  }),

  assigneeId: Joi.number().integer().optional().messages({
    'number.base': 'Assignee ID must be a number',
    'number.integer': 'Assignee ID must be an integer',
  }),
}).options({ abortEarly: false, stripUnknown: true });

export const updateTaskValidation = Joi.object({
  title: Joi.string().min(3).max(100).optional(),
  description: Joi.string().max(500).optional(),
  status: Joi.string().valid('pending', 'in-progress', 'completed').optional(),
  assigneeId: Joi.number().integer().optional(),
}).options({ abortEarly: false, stripUnknown: true });

export const getTasksQueryValidation = Joi.object({
  status: Joi.string().valid('pending', 'in-progress', 'completed').optional().messages({
    'any.only': "Status must be 'pending', 'in-progress', or 'completed'",
  }),

  search: Joi.string()
    .max(QUERY_DEFAULTS.MAX_SEARCH_LENGTH)
    .optional()
    .messages({
      'string.max': `Search query cannot exceed ${QUERY_DEFAULTS.MAX_SEARCH_LENGTH} characters`,
    }),

  page: Joi.number()
    .integer()
    .min(QUERY_DEFAULTS.MIN_PAGE)
    .optional()
    .messages({
      'number.base': 'Page must be a number',
      'number.integer': 'Page must be an integer',
      'number.min': `Page must be at least ${QUERY_DEFAULTS.MIN_PAGE}`,
    }),

  limit: Joi.number()
    .integer()
    .min(QUERY_DEFAULTS.MIN_LIMIT)
    .max(QUERY_DEFAULTS.MAX_LIMIT)
    .optional()
    .messages({
      'number.base': 'Limit must be a number',
      'number.integer': 'Limit must be an integer',
      'number.min': `Limit must be at least ${QUERY_DEFAULTS.MIN_LIMIT}`,
      'number.max': `Limit cannot exceed ${QUERY_DEFAULTS.MAX_LIMIT}`,
    }),

  dueBefore: Joi.string().isoDate().optional().messages({
    'string.isoDate': 'dueBefore must be a valid ISO date string',
  }),

  sortBy: Joi.string().valid('createdAt', 'title', 'status').optional().messages({
    'any.only': "sortBy must be 'createdAt', 'title', or 'status'",
  }),

  sortOrder: Joi.string().valid('asc', 'desc').optional().messages({
    'any.only': "sortOrder must be 'asc' or 'desc'",
  }),
}).options({ abortEarly: false, stripUnknown: true });
