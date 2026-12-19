// Self-check for server/db.js (libSQL wrapper) and the delivery settings cache.
// Runs against a throwaway copy of data/tarot.db, so real data is never touched.
// usage: node scripts/db.check.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const src = path.resolve('data/tarot.db');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tarot-db-check-'));
const copy = path.join(tmp, 'tarot.db');
if (fs.existsSync(src)) fs.copyFileSync(src, copy);
process.env.TURSO_DATABASE_URL = 'file:' + copy.replace(/\\/g, '/');

const { default: db } = await import('../server/db.js');

const before = (await db.prepare('SELECT COUNT(*) AS n FROM passcodes').get()).n;
const now = new Date().toISOString();

const ins = await db.prepare("INSERT INTO passcodes (code, created_at) VALUES (?, ?)").run('CHECK-1', now);
assert.equal(typeof ins.lastInsertRowid, 'number');
assert.equal(ins.changes, 1);
const row = await db.prepare('SELECT * FROM passcodes WHERE id = ?').get(ins.lastInsertRowid);
assert.equal(row.code, 'CHECK-1');
assert.equal(row.card_count, 5);
assert.equal(row.used_at, null);
assert.deepEqual(Object.keys(row).slice(0, 2), ['id', 'code']);

// transaction rolls back on throw
await assert.rejects(db.transaction(async (tx) => {
  await tx.prepare("INSERT INTO passcodes (code, created_at) VALUES (?, ?)").run('CHECK-2', now);
  throw new Error('boom');
}), /boom/);
assert.equal(await db.prepare("SELECT 1 FROM passcodes WHERE code = 'CHECK-2'").get(), undefined);

// transaction commits and returns the callback result
const r = await db.transaction(async (tx) => tx.prepare("INSERT INTO passcodes (code, created_at) VALUES (?, ?)").run('CHECK-3', now));
assert.equal((await db.prepare('SELECT code FROM passcodes WHERE id = ?').get(r.lastInsertRowid)).code, 'CHECK-3');
assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM passcodes').get()).n, before + 2);

// delivery settings: save writes through to DB and the in-memory cache
const delivery = await import('../server/delivery.js');
await delivery.saveDeliverySettings({ smtpFromName: '체크 이름' });
assert.equal(delivery.loadDeliveryConfig().smtpFromName, '체크 이름');
assert.equal((await db.prepare("SELECT value FROM delivery_settings WHERE key = 'smtpFromName'").get()).value, '체크 이름');

console.log('db check OK');
process.exit(0);
