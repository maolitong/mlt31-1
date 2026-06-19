
import type { Request, Response, NextFunction } from 'express';
import { LRUCache } from 'lru-cache';

const options = {
  max: 500,
  ttl: 60 * 1000,
};

const publicCache = new LRUCache<string, number>(options);
const apiKeyCache = new LRUCache<string, number>(options);

export function publicRateLimit(max: number = 60) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = req.ip || 'unknown';
    const count = (publicCache.get(key) || 0) + 1;
    publicCache.set(key, count);
    if (count > max) {
      res.status(429).json({ error: 'Too many requests' });
      return;
    }
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(max - count));
    next();
  };
}

export function apiKeyRateLimit(max: number = 100) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const key = req.apiKey?.id || req.ip || 'unknown';
    const count = (apiKeyCache.get(key) || 0) + 1;
    apiKeyCache.set(key, count);
    if (count > max) {
      res.status(429).json({ error: 'Too many requests' });
      return;
    }
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(max - count));
    next();
  };
}
