import { Router } from 'express';
import { compose } from '../middlewares/compose.js';
import { authMiddleware, adminOnly } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.js';
import { uploadProfile } from '../middlewares/uploadProfile.js';
import {
  getUsers,
  getUserById,
  updateUserRole,
  deleteUser,
  uploadProfilePicture,
} from '../controllers/users.controller.js';
import { idParamSchema, updateRoleSchema } from '../validations/user.validation.js';

export const createUserRoutes = (): Router => {
  const router = Router();
  router.get('/', ...compose(authMiddleware, adminOnly, getUsers));
  router.get(
    '/:id',
    ...compose(authMiddleware, adminOnly, validate(idParamSchema, 'params'), getUserById),
  );
  router.put(
    '/:id/role',
    ...compose(
      authMiddleware,
      adminOnly,
      validate(idParamSchema, 'params'),
      validate(updateRoleSchema, 'body'),
      updateUserRole,
    ),
  );
  router.delete(
    '/:id',
    ...compose(authMiddleware, adminOnly, validate(idParamSchema, 'params'), deleteUser),
  );
  router.put(
    '/profile/picture',
    ...compose(authMiddleware, uploadProfile.single('image'), uploadProfilePicture),
  );
  return router;
};
