
import db from '../db/index.js';
import bcrypt from 'bcryptjs';

interface AdminUser {
  id: string;
  username: string;
  passwordHash: string;
  createdAt: string;
}

export const AdminUserRepository = {
  findByUsername(username: string): AdminUser | null {
    const row: any = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username);
    if (!row) return null;
    return {
      id: row.id,
      username: row.username,
      passwordHash: row.password_hash,
      createdAt: row.created_at,
    };
  },

  verifyCredentials(username: string, password: string): AdminUser | null {
    const user = this.findByUsername(username);
    if (!user) return null;
    if (bcrypt.compareSync(password, user.passwordHash)) {
      return user;
    }
    return null;
  },
};
