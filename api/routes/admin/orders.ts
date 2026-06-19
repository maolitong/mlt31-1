
import { Router } from 'express';
import { z } from 'zod';
import { OrderService } from '../../services/OrderService.js';
import { ExportService } from '../../services/ExportService.js';
import { requireAuth } from '../../middleware/auth.js';
import { validateQuery } from '../../middleware/validate.js';

const router = Router();

router.use(requireAuth);

router.get(
  '/',
  validateQuery(z.object({
    status: z.enum(['pending', 'paid', 'failed', 'refunded']).optional(),
    tierId: z.string().optional(),
    from: z.string().optional(),
    to: z.string().optional(),
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(200).default(20),
  })),
  (req, res) => {
    const q = req.query as any;
    res.json(OrderService.list(q));
  },
);

router.get(
  '/export',
  validateQuery(z.object({
    status: z.enum(['pending', 'paid', 'failed', 'refunded']).optional(),
    tierId: z.string().optional(),
    from: z.string().optional(),
    to: z.string().optional(),
    type: z.enum(['orders', 'sponsors']).default('orders'),
  })),
  (req, res) => {
    const q = req.query as any;
    const csv = q.type === 'sponsors'
      ? ExportService.exportSponsors()
      : ExportService.exportOrders(q);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${q.type}-${Date.now()}.csv"`);
    res.send('\uFEFF' + csv);
  },
);

export default router;
