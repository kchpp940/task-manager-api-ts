import type { Application } from 'express';
import { createAuthRoutes } from './auth.routes.js';
import { createTaskRoutes } from './tasks.routes.js';
import { createCommentRoutes } from './comments.routes.js';
import { createUserRoutes } from './users.routes.js';

export const registerRoutes = (app: Application): void => {
  app.use('/api/auth', createAuthRoutes());
  app.use('/api/tasks', createTaskRoutes());
  app.use('/api', createCommentRoutes());
  app.use('/api/users', createUserRoutes());
};
