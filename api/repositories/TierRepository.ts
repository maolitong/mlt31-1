
import db from '../db/index.js';
import type { Tier, TierCycle, Currency } from '../../shared/types.js';

const rowToTier = (row: any): Tier => ({
  id: row.id,
  name: row.name,
  description: row.description,
  price: row.price,
  currency: row.currency as Currency,
  cycle: row.cycle as TierCycle,
  benefits: JSON.parse(row.benefits || '[]'),
  isRecommended: !!row.is_recommended,
  isActive: !!row.is_active,
  sortOrder: row.sort_order,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const TierRepository = {
  findAllActive(): Tier[] {
    const rows = db.prepare('SELECT * FROM tiers WHERE is_active = 1 ORDER BY sort_order ASC, created_at ASC').all();
    return rows.map(rowToTier);
  },

  findAll(): Tier[] {
    const rows = db.prepare('SELECT * FROM tiers ORDER BY sort_order ASC, created_at ASC').all();
    return rows.map(rowToTier);
  },

  findById(id: string): Tier | null {
    const row = db.prepare('SELECT * FROM tiers WHERE id = ?').get(id);
    return row ? rowToTier(row) : null;
  },

  create(data: Omit<Tier, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Tier {
    const now = new Date().toISOString();
    const id = data.id || crypto.randomUUID();
    db.prepare(`
      INSERT INTO tiers (id, name, description, price, currency, cycle, benefits, is_recommended, is_active, sort_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      data.name,
      data.description,
      data.price,
      data.currency,
      data.cycle,
      JSON.stringify(data.benefits || []),
      data.isRecommended ? 1 : 0,
      data.isActive ? 1 : 0,
      data.sortOrder,
      now,
      now,
    );
    return this.findById(id)!;
  },

  update(id: string, data: Partial<Omit<Tier, 'id' | 'createdAt' | 'updatedAt'>>): Tier | null {
    const existing = this.findById(id);
    if (!existing) return null;
    const now = new Date().toISOString();
    const merged = { ...existing, ...data };
    db.prepare(`
      UPDATE tiers SET
        name = ?, description = ?, price = ?, currency = ?, cycle = ?,
        benefits = ?, is_recommended = ?, is_active = ?, sort_order = ?, updated_at = ?
      WHERE id = ?
    `).run(
      merged.name,
      merged.description,
      merged.price,
      merged.currency,
      merged.cycle,
      JSON.stringify(merged.benefits || []),
      merged.isRecommended ? 1 : 0,
      merged.isActive ? 1 : 0,
      merged.sortOrder,
      now,
      id,
    );
    return this.findById(id);
  },

  delete(id: string): boolean {
    const result = db.prepare('DELETE FROM tiers WHERE id = ?').run(id);
    return result.changes > 0;
  },
};
