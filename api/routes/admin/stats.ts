
import { Router } from 'express';
import { StatsService } from '../../services/StatsService.js';
import { requireAuth } from '../../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', (_req, res) => {
  res.json(StatsService.getDashboardStats());
});

export default router;
