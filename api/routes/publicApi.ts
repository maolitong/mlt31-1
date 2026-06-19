
import { Router } from 'express';
import { z } from 'zod';
import { TierService } from '../services/TierService.js';
import { SponsorService } from '../services/SponsorService.js';
import { StatsService } from '../services/StatsService.js';
import { requireApiKey } from '../middleware/apiKeyAuth.js';
import { apiKeyRateLimit } from '../middleware/rateLimit.js';
import { validateQuery } from '../middleware/validate.js';

const router = Router();

router.use(requireApiKey, apiKeyRateLimit(100));

router.get('/stats', (_req, res) => {
  const stats = StatsService.getDashboardStats();
  res.json({
    totalRevenue: stats.totalRevenue,
    monthlyRevenue: stats.monthlyRevenue,
    sponsorCount: stats.sponsorCount,
    monthlyGoalProgress: stats.monthlyGoalProgress,
  });
});

router.get('/tiers', (_req, res) => {
  res.json(TierService.listActive());
});

router.get(
  '/sponsors',
  validateQuery(z.object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(20),
  })),
  (req, res) => {
    const { page, pageSize } = req.query as any;
    res.json(SponsorService.listApproved(page, pageSize));
  },
);

export default router;
