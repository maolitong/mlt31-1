
import type { Request, Response, NextFunction } from 'express';
import { IdempotencyRepository } from '../repositories/IdempotencyRepository.js';

export function webhookIdempotency(req: Request, res: Response, next: NextFunction): void {
  const deliveryId = req.headers['x-github-delivery'] as string | undefined;
  const eventType = (req.headers['x-github-event'] as string) || 'unknown';

  if (!deliveryId) {
    res.status(400).json({ error: 'Missing X-GitHub-Delivery header' });
    return;
  }

  const idempotencyKey = `gh:${deliveryId}`;

  if (IdempotencyRepository.exists(idempotencyKey)) {
    res.status(200).json({ status: 'ignored', reason: 'duplicate' });
    return;
  }

  const inserted = IdempotencyRepository.tryInsert(idempotencyKey, eventType);
  if (!inserted) {
    res.status(429).json({ error: 'Race condition, retry later' });
    return;
  }

  next();
}
