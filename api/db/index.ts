
import initSqlJs, { Database as SqlJsDatabase, Statement as SqlJsStatement } from 'sql.js';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config } from '../config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const dataDir = path.dirname(path.resolve(config.dbPath));
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

interface Statement {
  all(...params: any[]): any[];
  get(...params: any[]): any | null;
  run(...params: any[]): { changes: number; lastInsertRowid: number | bigint };
}

interface Database {
  prepare(sql: string): Statement;
  exec(sql: string): void;
  pragma(_pragma: string): void;
  close(): void;
}

const SQL = await initSqlJs({
  locateFile: (file: string) => {
    const localPath = path.join(__dirname, '..', '..', 'node_modules', 'sql.js', 'dist', file);
    if (fs.existsSync(localPath)) {
      return localPath;
    }
    return `https://sql.js.org/dist/${file}`;
  },
});

let dbData: Uint8Array | null = null;
const dbPath = path.resolve(config.dbPath);
if (fs.existsSync(dbPath)) {
  dbData = new Uint8Array(fs.readFileSync(dbPath));
}

const innerDb: SqlJsDatabase = dbData ? new SQL.Database(dbData) : new SQL.Database();

function saveToDisk() {
  try {
    const data = innerDb.export();
    fs.writeFileSync(dbPath, Buffer.from(data));
  } catch (e) {
    console.warn('[DB] Failed to persist database:', e);
  }
}

function createStatement(sql: string): Statement {
  return {
    all(...params: any[]): any[] {
      const stmt: SqlJsStatement = innerDb.prepare(sql);
      const results: any[] = [];
      try {
        stmt.bind(params.length ? params : []);
        while (stmt.step()) {
          results.push(stmt.getAsObject());
        }
      } finally {
        stmt.free();
      }
      return results;
    },
    get(...params: any[]): any | null {
      const stmt: SqlJsStatement = innerDb.prepare(sql);
      try {
        stmt.bind(params.length ? params : []);
        if (stmt.step()) {
          return stmt.getAsObject();
        }
        return null;
      } finally {
        stmt.free();
      }
    },
    run(...params: any[]): { changes: number; lastInsertRowid: number | bigint } {
      innerDb.run(sql, params.length ? params : []);
      const changes = innerDb.getRowsModified();
      const lastId = innerDb.exec('SELECT last_insert_rowid() AS id')[0]?.values?.[0]?.[0] ?? 0;
      saveToDisk();
      return { changes, lastInsertRowid: lastId as number };
    },
  };
}

const db: Database = {
  prepare(sql: string): Statement {
    return createStatement(sql);
  },
  exec(sql: string): void {
    innerDb.exec(sql);
    saveToDisk();
  },
  pragma(_pragma: string): void {
    // sql.js 不支持 WAL 等 pragma，这里作为空操作占位
  },
  close(): void {
    innerDb.close();
  },
};

const migrationDir = path.join(__dirname, 'migrations');
if (fs.existsSync(migrationDir)) {
  const files = fs.readdirSync(migrationDir).sort();
  for (const file of files) {
    if (file.endsWith('.sql')) {
      const sql = fs.readFileSync(path.join(migrationDir, file), 'utf8');
      innerDb.exec(sql);
    }
  }
}

{
  const bcryptMod = await import('bcryptjs');
  const bcrypt = (bcryptMod as any).default || bcryptMod;
  const configMod = await import('../config.js');
  const defaultAdmin = configMod.config.defaultAdmin;
  const row = innerDb.exec('SELECT password_hash FROM admin_users WHERE username = ?', [defaultAdmin.username]);
  let needCreate = true;
  if (row && row.length > 0 && row[0].values && row[0].values.length > 0) {
    const storedHash = row[0].values[0][0];
    needCreate = !bcrypt.compareSync(defaultAdmin.password, storedHash);
    if (needCreate) {
      console.log('[DB] Resetting default admin password hash (hash mismatch)');
    }
  }
  if (needCreate) {
    const newHash = bcrypt.hashSync(defaultAdmin.password, 10);
    const now = new Date().toISOString();
    innerDb.run(
      'INSERT OR REPLACE INTO admin_users (id, username, password_hash, created_at) VALUES (?, ?, ?, ?)',
      ['admin_default', defaultAdmin.username, newHash, now]
    );
  }
}

saveToDisk();

setInterval(saveToDisk, 5000).unref?.();

process.on('beforeExit', saveToDisk);
process.on('SIGTERM', () => { saveToDisk(); process.exit(0); });
process.on('SIGINT', () => { saveToDisk(); process.exit(0); });

export default db;
