
import db from '../db/index.js';
import type { Sponsor, MessageStatus, Paginated } from '../../shared/types.js';

const rowToSponsor = (row: any): Sponsor => ({
  id: row.id,
  orderId: row.order_id,
  displayName: row.display_name,
  isAnonymous: !!row.is_anonymous,
  amount: row.amount,
  tierId: row.tier_id,
  message: row.message,
  messageStatus: row.message_status as MessageStatus,
  createdAt: row.created_at,
});

export const SponsorRepository = {
  findById(id: string): Sponsor | null {
    const row = db.prepare('SELECT * FROM sponsors WHERE id = ?').get(id);
    return row ? rowToSponsor(row) : null;
  },

  findByOrderId(orderId: string): Sponsor | null {
    const row = db.prepare('SELECT * FROM sponsors WHERE order_id = ?').get(orderId);
    return row ? rowToSponsor(row) : null;
  },

  create(data: Omit<Sponsor, 'createdAt'>): Sponsor {
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO sponsors (id, order_id, display_name, is_anonymous, amount, tier_id, message, message_status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.id,
      data.orderId,
      data.displayName,
      data.isAnonymous ? 1 : 0,
      data.amount,
      data.tierId,
      data.message,
      data.messageStatus,
      now,
    );
    return this.findById(data.id)!;
  },

  updateMessageStatus(id: string, status: MessageStatus): Sponsor | null {
    db.prepare('UPDATE sponsors SET message_status = ? WHERE id = ?').run(status, id);
    db.prepare('UPDATE orders SET message_status = ? WHERE id = (SELECT order_id FROM sponsors WHERE id = ?)').run(status, id);
    return this.findById(id);
  },

  listApproved(params: { page?: number; pageSize?: number } = {}): Paginated<Sponsor> {
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 20;

    const totalRow: any = db.prepare(`
      SELECT COUNT(*) as cnt FROM sponsors
      WHERE message_status IN ('approved', 'none')
    `).get();
    const total = totalRow.cnt;

    const rows = db.prepare(`
      SELECT * FROM sponsors
      WHERE message_status IN ('approved', 'none')
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `).all(pageSize, (page - 1) * pageSize);

    return {
      items: rows.map(rowToSponsor),
      total,
      page,
      pageSize,
    };
  },

  listByMessageStatus(status: MessageStatus, params: { page?: number; pageSize?: number } = {}): Paginated<Sponsor> {
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 50;

    const totalRow: any = db.prepare('SELECT COUNT(*) as cnt FROM sponsors WHERE message_status = ?').get(status);
    const total = totalRow.cnt;

    const rows = db.prepare(`
      SELECT * FROM sponsors
      WHERE message_status = ?
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `).all(status, pageSize, (page - 1) * pageSize);

    return {
      items: rows.map(rowToSponsor),
      total,
      page,
      pageSize,
    };
  },

  listRecent(limit: number = 10): Sponsor[] {
    const rows = db.prepare(`
      SELECT * FROM sponsors
      WHERE message_status IN ('approved', 'none')
      ORDER BY created_at DESC
      LIMIT ?
    `).all(limit);
    return rows.map(rowToSponsor);
  },
};
