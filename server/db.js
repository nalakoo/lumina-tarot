import { createClient } from '@libsql/client';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'tarot.db');
// Turso(libSQL) when TURSO_DATABASE_URL is set (hosted), otherwise the local data/tarot.db file.
const remoteUrl = process.env.TURSO_DATABASE_URL || '';
const client = createClient(
  remoteUrl
    ? { url: remoteUrl, authToken: process.env.TURSO_AUTH_TOKEN }
    : { url: 'file:' + dbPath.replace(/\\/g, '/') }
);

const toObj = (res) => res.rows.map((row) => Object.fromEntries(res.columns.map((c, i) => [c, row[i]])));

// Same shape as node:sqlite's prepare().get/all/run, but every call returns a Promise.
function wrap(execute) {
  return {
    prepare: (sql) => ({
      get: async (...args) => toObj(await execute({ sql, args }))[0],
      all: async (...args) => toObj(await execute({ sql, args })),
      run: async (...args) => {
        const r = await execute({ sql, args });
        return { changes: r.rowsAffected, lastInsertRowid: r.lastInsertRowid === undefined ? undefined : Number(r.lastInsertRowid) };
      },
    }),
  };
}

const db = {
  ...wrap((stmt) => client.execute(stmt)),
  // await db.transaction(async (tx) => { await tx.prepare(...).run(...) }) commits, or rolls back on throw.
  async transaction(fn) {
    const tx = await client.transaction('write');
    try {
      const out = await fn(wrap((stmt) => tx.execute(stmt)));
      await tx.commit();
      return out;
    } catch (err) {
      await tx.rollback();
      throw err;
    } finally {
      tx.close();
    }
  },
};

if (!remoteUrl) {
  await client.executeMultiple('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
}

try {
  await client.executeMultiple(`
    CREATE TABLE IF NOT EXISTS passcodes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      customer_name TEXT DEFAULT '',
      allowed_sector TEXT DEFAULT NULL,
      card_count INTEGER NOT NULL DEFAULT 5,
      allow_reversed INTEGER NOT NULL DEFAULT 1,
      deck_scope TEXT NOT NULL DEFAULT 'major',
      status TEXT NOT NULL DEFAULT 'unused',
      session_token TEXT DEFAULT NULL,
      expires_at TEXT DEFAULT NULL,
      created_at TEXT NOT NULL,
      used_at TEXT DEFAULT NULL
    );
  
    CREATE TABLE IF NOT EXISTS readings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      share_id TEXT UNIQUE NOT NULL,
      passcode_id INTEGER NOT NULL,
      passcode_code TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      preferred_channel TEXT NOT NULL DEFAULT 'kakao',
      customer_email TEXT DEFAULT '',
      customer_phone TEXT DEFAULT '',
      sector TEXT NOT NULL,
      question TEXT DEFAULT '',
      drawn_cards_json TEXT NOT NULL,
      interpretation TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL,
      sent_at TEXT DEFAULT NULL,
      FOREIGN KEY (passcode_id) REFERENCES passcodes(id)
    );
  
    CREATE TABLE IF NOT EXISTS dispatch_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reading_id INTEGER NOT NULL,
      channel TEXT NOT NULL,
      recipient TEXT NOT NULL,
      subject TEXT DEFAULT '',
      message TEXT NOT NULL,
      provider TEXT NOT NULL,
      status TEXT NOT NULL,
      error_message TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (reading_id) REFERENCES readings(id)
    );
  
    CREATE TABLE IF NOT EXISTS delivery_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );
  `);
} catch (err) {
  if (remoteUrl) {
    // Shape only, never the value: tells whether the pasted token is the right kind of string.
    const t = process.env.TURSO_AUTH_TOKEN || '';
    console.error(`[Turso 연결 실패] URL=${remoteUrl} · TURSO_AUTH_TOKEN 길이 ${t.length}, eyJ로 시작 ${t.startsWith('eyJ')}, 공백·따옴표 ${/[\s"']/.test(t)}`);
  }
  throw err;
}

// Migrate any legacy 'sms' preference in existing rows to 'kakao'
await client.execute(`
  UPDATE readings SET preferred_channel = 'kakao' WHERE preferred_channel = 'sms';
`);

export default db;
