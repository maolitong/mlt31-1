
import db from '../db/index.js';

export const IdempotencyRepository = {
  exists(key: string): boolean {
    const row: any = db.prepare('SELECT 1 FROM idempotency WHERE idempotency_key = ?').get(key);
    return !!row;
  },

  tryInsert(key: string, eventType: string): boolean {
    const now = new Date().toISOString();
    try {
      const result = db.prepare(`
        INSERT OR IGNORE INTO idempotency (idempotency_key, event_type, created_at)
        VALUES (?, ?, ?)
      `).run(key, eventType, now);
      return result.changes > 0;
    } catch {
      return false;
    }
  },

  cleanupOlderThan(days: number = 30): void {
    db.prepare("DELETE FROM idempotency WHERE created_at < datetime('now', ?)").run(`-${days} days`);
  },
};
