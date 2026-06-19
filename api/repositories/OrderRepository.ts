
import db from '../db/index.js';
import type { Order, OrderStatus, TierCycle, Currency, MessageStatus, Paginated } from '../../shared/types.js';

const rowToOrder = (row: any): Order => ({
  id: row.id,
  orderNo: row.order_no,
  tierId: row.tier_id,
  amount: row.amount,
  currency: row.currency as Currency,
  cycle: row.cycle as TierCycle,
  displayName: row.display_name,
  isAnonymous: !!row.is_anonymous,
  email: row.email,
  message: row.message,
  messageStatus: row.message_status as MessageStatus,
  status: row.status as OrderStatus,
  subscriptionId: row.subscription_id,
  paidAt: row.paid_at,
  createdAt: row.created_at,
});

export const OrderRepository = {
  findById(id: string): Order | null {
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    return row ? rowToOrder(row) : null;
  },

  findByOrderNo(orderNo: string): Order | null {
    const row = db.prepare('SELECT * FROM orders WHERE order_no = ?').get(orderNo);
    return row ? rowToOrder(row) : null;
  },

  create(data: Omit<Order, 'createdAt'>): Order {
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO orders (id, order_no, tier_id, amount, currency, cycle, display_name, is_anonymous, email, message, message_status, status, subscription_id, paid_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.id,
      data.orderNo,
      data.tierId,
      data.amount,
      data.currency,
      data.cycle,
      data.displayName,
      data.isAnonymous ? 1 : 0,
      data.email,
      data.message,
      data.messageStatus,
      data.status,
      data.subscriptionId,
      data.paidAt,
      now,
    );
    return this.findById(data.id)!;
  },

  updateStatus(id: string, status: OrderStatus, paidAt?: string): Order | null {
    db.prepare('UPDATE orders SET status = ?, paid_at = COALESCE(?, paid_at) WHERE id = ?').run(status, paidAt ?? null, id);
    return this.findById(id);
  },

  setSubscriptionId(orderId: string, subscriptionId: string): void {
    db.prepare('UPDATE orders SET subscription_id = ? WHERE id = ?').run(subscriptionId, orderId);
  },

  list(params: {
    status?: OrderStatus;
    tierId?: string;
    from?: string;
    to?: string;
    page?: number;
    pageSize?: number;
  }): Paginated<Order> {
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 20;
    const conditions: string[] = [];
    const values: any[] = [];

    if (params.status) { conditions.push('status = ?'); values.push(params.status); }
    if (params.tierId) { conditions.push('tier_id = ?'); values.push(params.tierId); }
    if (params.from) { conditions.push('created_at >= ?'); values.push(params.from); }
    if (params.to) { conditions.push('created_at <= ?'); values.push(params.to); }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const totalRow: any = db.prepare(`SELECT COUNT(*) as cnt FROM orders ${where}`).get(...values);
    const total = totalRow.cnt;

    const rows = db.prepare(`
      SELECT * FROM orders ${where}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `).all(...values, pageSize, (page - 1) * pageSize);

    return {
      items: rows.map(rowToOrder),
      total,
      page,
      pageSize,
    };
  },

  sumPaidAmount(params: { from?: string; to?: string } = {}): number {
    const conditions: string[] = ["status = 'paid'"];
    const values: any[] = [];
    if (params.from) { conditions.push('paid_at >= ?'); values.push(params.from); }
    if (params.to) { conditions.push('paid_at <= ?'); values.push(params.to); }
    const where = `WHERE ${conditions.join(' AND ')}`;
    const row: any = db.prepare(`SELECT COALESCE(SUM(amount), 0) as total FROM orders ${where}`).get(...values);
    return row.total;
  },

  countDistinctSponsors(params: { from?: string; to?: string } = {}): number {
    const conditions: string[] = ["status = 'paid'"];
    const values: any[] = [];
    if (params.from) { conditions.push('paid_at >= ?'); values.push(params.from); }
    if (params.to) { conditions.push('paid_at <= ?'); values.push(params.to); }
    const where = `WHERE ${conditions.join(' AND ')}`;
    const row: any = db.prepare(`SELECT COUNT(DISTINCT COALESCE(email, display_name, order_no)) as cnt FROM orders ${where}`).get(...values);
    return row.cnt;
  },

  getRevenueTrend(days: number = 30): { date: string; amount: number; count: number }[] {
    const rows: any[] = db.prepare(`
      SELECT
        DATE(paid_at) as date,
        SUM(amount) as amount,
        COUNT(*) as count
      FROM orders
      WHERE status = 'paid' AND paid_at >= DATE('now', ?)
      GROUP BY DATE(paid_at)
      ORDER BY date ASC
    `).all(`-${days} days`);
    return rows.map(r => ({ date: r.date, amount: r.amount, count: r.count }));
  },
};
