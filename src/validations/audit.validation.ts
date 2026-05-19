import Joi from 'joi';

const VALID_ACTIONS = [
  'TASK_CREATED',
  'TASK_UPDATED',
  'TASK_ASSIGNED',
  'TASK_COMPLETED',
  'TASK_DELETED',
  'COMMENT_CREATED',
  'COMMENT_DELETED',
];

export const getAuditLogsValidation = Joi.object({
  operatorId: Joi.number().integer().positive().optional().messages({
    'number.base': 'Operator ID must be a number',
    'number.integer': 'Operator ID must be an integer',
    'number.positive': 'Operator ID must be a positive number',
  }),

  taskId: Joi.number().integer().positive().optional().messages({
    'number.base': 'Task ID must be a number',
    'number.integer': 'Task ID must be an integer',
    'number.positive': 'Task ID must be a positive number',
  }),

  action: Joi.string()
    .valid(...VALID_ACTIONS)
    .optional()
    .messages({
      'any.only': `Action must be one of: ${VALID_ACTIONS.join(', ')}`,
    }),

  page: Joi.number().integer().positive().default(1).messages({
    'number.base': 'Page must be a number',
    'number.integer': 'Page must be an integer',
    'number.positive': 'Page must be a positive number',
  }),

  limit: Joi.number().integer().positive().max(100).default(20).messages({
    'number.base': 'Limit must be a number',
    'number.integer': 'Limit must be an integer',
    'number.positive': 'Limit must be a positive number',
    'number.max': 'Limit cannot exceed 100',
  }),
}).options({ abortEarly: false, stripUnknown: true });
