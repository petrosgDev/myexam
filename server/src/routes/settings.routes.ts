import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getAIProviderPublicStatus } from '../config/env.js';

const router = Router();
router.use(requireAuth);

router.get('/ai-status', (_req, res) => {
  res.json(getAIProviderPublicStatus());
});

export default router;
