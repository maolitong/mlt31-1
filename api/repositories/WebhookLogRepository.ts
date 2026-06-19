
import db from '../db/index.js';

export const WebhookLogRepository = {
  create(deliveryId: string | undefined, eventType: string | undefined, statusCode: number, payload: string): void {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    db.prepare(`
      INSERT INTO webhook_logs (id, delivery_id, event_type, status_code, payload, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, deliveryId ?? null, eventType ?? null, statusCode, payload, now);
  },

  listRecent(limit: number = 50): any[] {
    return db.prepare('SELECT * FROM webhook_logs ORDER BY created_at DESC LIMIT ?').all(limit);
  },

  cleanupOlderThan(days: number = 30): void {
    db.prepare("DELETE FROM webhook_logs WHERE created_at < datetime('now', ?)").run(`-${days} days`);
  },
};
