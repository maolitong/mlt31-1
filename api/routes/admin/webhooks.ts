
import { Router } from 'express';
import { WebhookService } from '../../services/WebhookService.js';
import { requireAuth } from '../../middleware/auth.js';
import { config } from '../../config.js';

const router = Router();

router.use(requireAuth);

router.get('/logs', (_req, res) => {
  res.json(WebhookService.listRecentLogs(50));
});

router.get('/info', (_req, res) => {
  res.json({
    url: '/webhooks/github-sponsors',
    secret: config.webhookSecret,
    docs: {
      idempotency: '使用 X-GitHub-Delivery 作为幂等键，重复请求会被忽略并返回 200',
      signature: '使用 X-Hub-Signature-256 校验 HMAC-SHA256 签名',
    },
  });
});

export default router;
