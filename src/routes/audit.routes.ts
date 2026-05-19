import { Router } from 'express';
import { getAuditLogs } from '../controllers/audit.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.js';
import { getAuditLogsValidation } from '../validations/audit.validation.js';

const router = Router();

router.get('/', authenticate, validate(getAuditLogsValidation, 'query'), getAuditLogs);

export default router;
