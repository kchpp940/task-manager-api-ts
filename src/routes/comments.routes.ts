import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.js';

import { createComment, getComments, deleteComment } from '../controllers/comments.controller.js';
import {
  taskIdParamSchema,
  commentIdParamSchema,
  createCommentSchema,
  getCommentsSchema,
} from '../validations/comments.validation.js';

const router = Router();

router.post(
  '/tasks/:taskId/comments',
  authMiddleware,
  validate(taskIdParamSchema, 'params'),
  validate(createCommentSchema, 'body'),
  createComment,
);

router.get(
  '/tasks/:taskId/comments',
  authMiddleware,
  validate(taskIdParamSchema, 'params'),
  validate(getCommentsSchema, 'query'),
  getComments,
);

router.delete(
  '/comments/:id',
  authMiddleware,
  validate(commentIdParamSchema, 'params'),
  deleteComment,
);

export default router;
