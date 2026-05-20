import { Router } from 'express';
import { compose } from '../middlewares/compose.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.js';
import { createComment, getComments, deleteComment } from '../controllers/comments.controller.js';
import { createCommentSchema } from '../validations/comments.validation.js';

export const createCommentRoutes = (): Router => {
  const router = Router();
  router.post(
    '/tasks/:taskId/comments',
    ...compose(authMiddleware, validate(createCommentSchema), createComment),
  );
  router.get('/tasks/:taskId/comments', ...compose(authMiddleware, getComments));
  router.delete('/comments/:id', ...compose(authMiddleware, deleteComment));
  return router;
};
