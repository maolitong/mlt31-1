
import db from '../db/index.js';
import { config } from '../config.js';

interface Goal {
  id: string;
  targetAmount: number;
  currency: string;
  period: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const GoalRepository = {
  getActive(): Goal {
    const row: any = db.prepare('SELECT * FROM goals WHERE is_active = 1 LIMIT 1').get();
    if (row) {
      return {
        id: row.id,
        targetAmount: row.target_amount,
        currency: row.currency,
        period: row.period,
        isActive: !!row.is_active,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      };
    }
    return {
      id: 'default',
      targetAmount: config.defaultGoal.targetAmount,
      currency: config.currency,
      period: config.defaultGoal.period,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  },
};
