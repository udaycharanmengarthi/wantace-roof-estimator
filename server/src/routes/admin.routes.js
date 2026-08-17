import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { getAdminConfig, updateConfig, getLeads } from '../controllers/admin.controller.js';

const router = Router();

router.use(authMiddleware);

router.get('/config', getAdminConfig);
router.put('/config', updateConfig);
router.get('/leads', getLeads);

export default router;