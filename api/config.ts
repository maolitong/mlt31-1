
import 'dotenv/config';

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  jwtSecret: process.env.JWT_SECRET || 'sponsor-dev-secret-change-me',
  jwtExpiresIn: '7d',
  dbPath: process.env.DB_PATH || './data/sponsor.db',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  rateLimit: {
    windowMs: 60 * 1000,
    max: 100,
  },
  apiRateLimit: {
    windowMs: 60 * 1000,
    max: 100,
  },
  webhookSecret: process.env.WEBHOOK_SECRET || 'github-webhook-secret',
  defaultAdmin: {
    username: 'admin',
    password: 'admin123',
  },
  currency: 'CNY' as const,
  defaultGoal: {
    targetAmount: 10000,
    period: 'monthly' as const,
  },
};
