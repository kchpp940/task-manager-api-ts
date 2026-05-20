import { Router } from 'express';
import { compose } from '../middlewares/compose.js';
import { validate } from '../middlewares/validate.js';
import { registerUser, loginUser, logoutUser } from '../controllers/auth.controller.js';
import {
  registerValidation,
  loginValidation,
  logoutValidation,
} from '../validations/auth.validation.js';

export const createAuthRoutes = (): Router => {
  const router = Router();
  router.post('/register', ...compose(validate(registerValidation), registerUser));
  router.post('/login', ...compose(validate(loginValidation), loginUser));
  router.post('/logout', ...compose(validate(logoutValidation), logoutUser));
  return router;
};
