import type { Application } from 'express';
import { createApp } from '../config/app.js';
import { registerRoutes } from '../config/routes.js';

export const buildApp = (): Application => {
  const app = createApp();
  registerRoutes(app);
  return app;
};
