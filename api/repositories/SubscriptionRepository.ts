
import db from '../db/index.js';
import type { Subscription, SubscriptionStatus } from '../../shared/types.js';

const rowToSubscription = (row: any): Subscription => ({
  id: row.id,
  orderId: row.order_id,
  tierId: row.tier_id,
  lockedPrice: row.locked_price,
  status: row.status as SubscriptionStatus,
  nextBillingAt: row.next_billing_at,
  canceledAt: row.canceled_at,
  createdAt: row.created_at,
});

export const SubscriptionRepository = {
  findById(id: string): Subscription | null {
    const row = db.prepare('SELECT * FROM subscriptions WHERE id = ?').get(id);
    return row ? rowToSubscription(row) : null;
  },

  findByTierId(tierId: string): Subscription[] {
    const rows = db.prepare("SELECT * FROM subscriptions WHERE tier_id = ? AND status = 'active'").all(tierId);
    return rows.map(rowToSubscription);
  },

  create(data: Omit<Subscription, 'createdAt'>): Subscription {
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO subscriptions (id, order_id, tier_id, locked_price, status, next_billing_at, canceled_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.id,
      data.orderId,
      data.tierId,
      data.lockedPrice,
      data.status,
      data.nextBillingAt,
      data.canceledAt,
      now,
    );
    return this.findById(data.id)!;
  },

  cancel(id: string): Subscription | null {
    const now = new Date().toISOString();
    db.prepare("UPDATE subscriptions SET status = 'canceled', canceled_at = ? WHERE id = ?").run(now, id);
    return this.findById(id);
  },
};
