import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { analyticsService } from '../services/analytics.service.js';

const router = Router();
router.use(requireAuth);

router.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const data = await analyticsService.getDashboard(req.user!.id);
    res.json(data);
  })
);

router.get(
  '/analytics',
  asyncHandler(async (req, res) => {
    const data = await analyticsService.getFullAnalytics(req.user!.id);
    res.json(data);
  })
);

export default router;
