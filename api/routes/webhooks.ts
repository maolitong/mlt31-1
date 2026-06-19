
import { Router } from 'express';
import { WebhookService } from '../services/WebhookService.js';
import { webhookIdempotency } from '../middleware/idempotency.js';
import { verifyWebhookSignature } from '../middleware/webhookSignature.js';

const router = Router();

router.post(
  '/github-sponsors',
  verifyWebhookSignature,
  webhookIdempotency,
  (req, res) => {
    const eventType = req.headers['x-github-event'] as string | undefined;
    const deliveryId = req.headers['x-github-delivery'] as string | undefined;
    const result = WebhookService.handleGitHubSponsors(eventType, deliveryId, req.body);
    res.status(result.success ? 200 : 500).json(result);
  },
);

export default router;
