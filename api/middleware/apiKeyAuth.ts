
import type { Request, Response, NextFunction } from 'express';
import { ApiKeyRepository } from '../repositories/ApiKeyRepository.js';

declare global {
  namespace Express {
    interface Request {
      apiKey?: { id: string; name: string };
    }
  }
}

export function requireApiKey(req: Request, res: Response, next: NextFunction): void {
  const key = req.headers['x-api-key'] as string | undefined;
  if (!key) {
    res.status(401).json({ error: 'API Key required' });
    return;
  }
  const record = ApiKeyRepository.verifyKey(key);
  if (!record) {
    res.status(401).json({ error: 'Invalid API Key' });
    return;
  }
  req.apiKey = { id: record.id, name: record.name };
  next();
}
