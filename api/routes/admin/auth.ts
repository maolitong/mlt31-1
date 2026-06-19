
import { Router } from 'express';
import { z } from 'zod';
import { AuthService } from '../../services/AuthService.js';
import { validateBody } from '../../middleware/validate.js';

const router = Router();

router.post(
  '/login',
  validateBody(z.object({
    username: z.string().min(1),
    password: z.string().min(1),
  })),
  (req, res) => {
    const result = AuthService.login(req.body.username, req.body.password);
    if (!result) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }
    res.json(result);
  },
);

export default router;
