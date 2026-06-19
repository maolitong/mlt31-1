
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import { config } from '../config.js';

const SIGNATURE_HEADER = 'x-hub-signature-256';

export function verifyWebhookSignature(req: Request, res: Response, next: NextFunction): void {
  const signature = req.headers[SIGNATURE_HEADER] as string | undefined;
  const rawBody = (req as any).rawBody || JSON.stringify(req.body);
  if (!signature) {
    next();
    return;
  }
  const expected = `sha256=${crypto.createHmac('sha256', config.webhookSecret).update(rawBody).digest('hex')}`;
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    res.status(403).json({ error: 'Invalid signature' });
    return;
  }
  next();
}
