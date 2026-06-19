
import { Router } from 'express';
import { z } from 'zod';
import { TierService } from '../../services/TierService.js';
import { requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', (_req, res) => {
  res.json(TierService.listAll());
});

router.post(
  '/',
  validateBody(z.object({
    name: z.string().min(1).max(50),
    description: z.string().max(500).default(''),
    price: z.number().int().positive(),
    currency: z.enum(['CNY', 'USD']).default('CNY'),
    cycle: z.enum(['one_time', 'monthly']),
    benefits: z.array(z.string().max(200)).default([]),
    isRecommended: z.boolean().default(false),
    isActive: z.boolean().default(true),
    sortOrder: z.number().int().default(0),
  })),
  (req, res) => {
    res.json(TierService.create(req.body));
  },
);

router.put(
  '/:id',
  validateBody(z.object({
    name: z.string().min(1).max(50).optional(),
    description: z.string().max(500).optional(),
    price: z.number().int().positive().optional(),
    currency: z.enum(['CNY', 'USD']).optional(),
    cycle: z.enum(['one_time', 'monthly']).optional(),
    benefits: z.array(z.string().max(200)).optional(),
    isRecommended: z.boolean().optional(),
    isActive: z.boolean().optional(),
    sortOrder: z.number().int().optional(),
  })),
  (req, res) => {
    const result = TierService.update(req.params.id, req.body);
    if (!result.tier) {
      res.status(404).json({ error: 'Tier not found' });
      return;
    }
    if (result.affectedSubscriptions > 0) {
      (result as any).notice = `警告：${result.affectedSubscriptions} 位已有订阅用户将保持原价格（grandfathering），仅新订阅使用新价格。`;
    }
    res.json(result);
  },
);

router.delete('/:id', (req, res) => {
  const ok = TierService.delete(req.params.id);
  if (!ok) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json({ success: true });
});

export default router;
