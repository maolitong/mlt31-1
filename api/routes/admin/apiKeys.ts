
import { Router } from 'express';
import { z } from 'zod';
import { ApiKeyService } from '../../services/ApiKeyService.js';
import { requireAuth } from '../../middleware/auth.js';
import { validateBody } from '../../middleware/validate.js';

const router = Router();

router.use(requireAuth);

router.get('/', (_req, res) => {
  res.json(ApiKeyService.list());
});

router.post(
  '/',
  validateBody(z.object({
    name: z.string().min(1).max(100),
  })),
  (req, res) => {
    res.json(ApiKeyService.create(req.body.name));
  },
);

router.delete('/:id', (req, res) => {
  const ok = ApiKeyService.delete(req.params.id);
  if (!ok) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  res.json({ success: true });
});

export default router;
