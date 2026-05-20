import type { Application } from 'express';
import authRoutes from '../routes/auth.routes.js';
import taskRoutes from '../routes/tasks.routes.js';
import commentRoutes from '../routes/comments.routes.js';
import userRoutes from '../routes/users.routes.js';
import { healthHandler } from './health.js';
import { errorHandler } from '../middlewares/error.middleware.js';

export const registerRoutes = (app: Application): void => {
  app.get('/health', healthHandler);

  app.use('/api/auth', authRoutes);
  app.use('/api/tasks', taskRoutes);
  app.use('/api', commentRoutes);
  app.use('/api/users', userRoutes);

  app.use(errorHandler);
};
