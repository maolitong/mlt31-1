
import db from '../db/index.js';
import type { ApiKeyRecord } from '../../shared/types.js';
import bcrypt from 'bcryptjs';

const rowToApiKey = (row: any): ApiKeyRecord => ({
  id: row.id,
  name: row.name,
  keyHash: row.key_hash,
  keyPrefix: row.key_prefix,
  lastUsedAt: row.last_used_at,
  createdAt: row.created_at,
});

export const ApiKeyRepository = {
  findAll(): ApiKeyRecord[] {
    const rows = db.prepare('SELECT * FROM api_keys ORDER BY created_at DESC').all();
    return rows.map(rowToApiKey);
  },

  findById(id: string): ApiKeyRecord | null {
    const row = db.prepare('SELECT * FROM api_keys WHERE id = ?').get(id);
    return row ? rowToApiKey(row) : null;
  },

  create(name: string, plainKey: string): { record: ApiKeyRecord; plainKey: string } {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const keyHash = bcrypt.hashSync(plainKey, 10);
    const keyPrefix = plainKey.slice(0, 8);
    db.prepare(`
      INSERT INTO api_keys (id, name, key_hash, key_prefix, last_used_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, name, keyHash, keyPrefix, null, now);
    return { record: this.findById(id)!, plainKey };
  },

  delete(id: string): boolean {
    const result = db.prepare('DELETE FROM api_keys WHERE id = ?').run(id);
    return result.changes > 0;
  },

  verifyKey(plainKey: string): ApiKeyRecord | null {
    const rows = db.prepare('SELECT * FROM api_keys').all();
    for (const row of rows) {
      if (bcrypt.compareSync(plainKey, row.key_hash)) {
        const now = new Date().toISOString();
        db.prepare('UPDATE api_keys SET last_used_at = ? WHERE id = ?').run(now, row.id);
        return rowToApiKey(row);
      }
    }
    return null;
  },
};
