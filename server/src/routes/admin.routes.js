import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../middleware/asyncHandler.middleware.js';
import { getAdminConfig, updateConfig, getLeads } from '../controllers/admin.controller.js';

const router = Router();

router.use(authMiddleware);

router.get('/config', asyncHandler(getAdminConfig));
router.put('/config', asyncHandler(updateConfig));
router.get('/leads', asyncHandler(getLeads));

export default router;