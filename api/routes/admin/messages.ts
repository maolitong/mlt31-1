
import { Router } from 'express';
import { z } from 'zod';
import { SponsorService } from '../../services/SponsorService.js';
import { requireAuth } from '../../middleware/auth.js';
import { validateBody, validateQuery } from '../../middleware/validate.js';

const router = Router();

router.use(requireAuth);

router.get(
  '/pending',
  validateQuery(z.object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(200).default(50),
  })),
  (req, res) => {
    const { page, pageSize } = req.query as any;
    res.json(SponsorService.listPending(page, pageSize));
  },
);

router.post('/:id/approve', (req, res) => {
  const result = SponsorService.approveMessage(req.params.id);
  if (!result) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json(result);
});

router.post('/:id/reject', (req, res) => {
  const result = SponsorService.rejectMessage(req.params.id);
  if (!result) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json(result);
});

router.post(
  '/batch-approve',
  validateBody(z.object({
    ids: z.array(z.string()).min(1).max(200),
  })),
  (req, res) => {
    const count = SponsorService.batchApprove(req.body.ids);
    res.json({ approved: count });
  },
);

export default router;
