import Joi from 'joi';

export const taskIdParamSchema = Joi.object({
  taskId: Joi.number().integer().positive().required().messages({
    'number.base': 'Task ID must be a number',
    'number.integer': 'Task ID must be an integer',
    'number.positive': 'Task ID must be a positive number',
    'any.required': 'Task ID is required',
  }),
}).options({ abortEarly: false, stripUnknown: true });

export const commentIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().required().messages({
    'number.base': 'Comment ID must be a number',
    'number.integer': 'Comment ID must be an integer',
    'number.positive': 'Comment ID must be a positive number',
    'any.required': 'Comment ID is required',
  }),
}).options({ abortEarly: false, stripUnknown: true });

export const createCommentSchema = Joi.object({
  content: Joi.string().min(2).max(500).required().messages({
    'string.base': 'Comment must be text',
    'string.empty': 'Comment content is required',
    'string.min': 'Comment must be at least 2 characters',
    'string.max': 'Comment must be less than 500 characters',
    'any.required': 'Comment content is required',
  }),
}).options({ abortEarly: false, stripUnknown: true });

export const getCommentsSchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
}).options({ abortEarly: false, stripUnknown: true });
