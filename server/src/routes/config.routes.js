import { Router } from 'express';
import { getPublicConfig } from '../controllers/config.controller.js';
import { asyncHandler } from '../middleware/asyncHandler.middleware.js';

const router = Router();

router.get('/', asyncHandler(getPublicConfig));

export default router;