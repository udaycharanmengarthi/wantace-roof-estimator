import { Router } from 'express';
import { createEstimate } from '../controllers/estimate.controller.js';
import { asyncHandler } from '../middleware/asyncHandler.middleware.js';

const router = Router();

router.post('/', asyncHandler(createEstimate));

export default router;