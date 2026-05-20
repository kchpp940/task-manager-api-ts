import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { getWorkspace } from '../controllers/workspace.controller.js';

const workspaceRouter = Router();

workspaceRouter.get('/', authMiddleware, getWorkspace);

export default workspaceRouter;
