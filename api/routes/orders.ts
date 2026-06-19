
import { Router } from 'express';
import { z } from 'zod';
import { OrderService } from '../services/OrderService.js';
import { PaymentService } from '../services/PaymentService.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import { publicRateLimit } from '../middleware/rateLimit.js';

const router = Router();

router.use(publicRateLimit(60));

router.post(
  '/',
  validateBody(z.object({
    tierId: z.string().optional(),
    customAmount: z.number().int().positive().optional(),
    cycle: z.enum(['one_time', 'monthly']),
    displayName: z.string().max(50).optional(),
    isAnonymous: z.boolean().default(false),
    email: z.string().email().optional().or(z.literal('')),
    message: z.string().max(500).optional().or(z.literal('')),
  }).refine(data => data.tierId || data.customAmount, {
    message: 'Either tierId or customAmount must be provided',
  })),
  (req, res) => {
    try {
      const result = OrderService.create(req.body);
      res.json({ orderId: result.orderId, orderNo: result.orderNo, paymentUrl: result.paymentUrl });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  },
);

router.get('/:id', (req, res) => {
  const order = OrderService.getById(req.params.id);
  if (!order) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json(order);
});

router.post(
  '/payments/sandbox/:orderId',
  validateBody(z.object({
    simulateFailure: z.boolean().default(false),
  }).partial()),
  (req, res) => {
    const result = PaymentService.sandboxPay(req.params.orderId, req.body?.simulateFailure);
    if (!result.success && !result.order) {
      res.status(404).json(result);
      return;
    }
    res.json(result);
  },
);

export default router;
