// Copy every row of the local data/tarot.db into the Turso DB named in .env (TURSO_DATABASE_URL, TURSO_AUTH_TOKEN).
// Ids are kept, so share links and dispatch logs still match. Refuses to run if Turso already holds readings or passcodes.
// usage: npm run migrate:turso
import 'dotenv/config';
import { createClient } from '@libsql/client';
import fs from 'node:fs';
import path from 'node:path';

const url = process.env.TURSO_DATABASE_URL || '';
if (!url || url.startsWith('file:')) {
  console.error('.env 에 TURSO_DATABASE_URL 과 TURSO_AUTH_TOKEN 을 먼저 넣어주세요.');
  process.exit(1);
}
const localPath = path.resolve('data/tarot.db');
if (!fs.existsSync(localPath)) {
  console.error('옮길 로컬 DB가 없습니다: ' + localPath);
  process.exit(1);
}

const local = createClient({ url: 'file:' + localPath.replace(/\\/g, '/') });
const { default: remote } = await import('../server/db.js'); // creates the tables on Turso

for (const t of ['passcodes', 'readings']) {
  const { n } = await remote.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get();
  if (n > 0) {
    console.error(`Turso의 ${t} 표에 이미 ${n}건이 있어 멈춥니다. 중복을 막기 위해 빈 DB에만 옮깁니다.`);
    process.exit(1);
  }
}

// Parents before children, because of the foreign keys.
const tables = ['passcodes', 'readings', 'dispatch_logs', 'delivery_settings'];
await remote.transaction(async (tx) => {
  for (const t of tables) {
    const res = await local.execute(`SELECT * FROM ${t}`);
    const cols = res.columns;
    const sql = `INSERT OR REPLACE INTO ${t} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`;
    for (const row of res.rows) {
      await tx.prepare(sql).run(...cols.map((_, i) => row[i]));
    }
    console.log(`${t}: ${res.rows.length}건`);
  }
});

for (const t of tables) {
  const [{ n: a }] = (await local.execute(`SELECT COUNT(*) AS n FROM ${t}`)).rows.map((r) => ({ n: Number(r[0]) }));
  const { n: b } = await remote.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get();
  if (a !== Number(b)) {
    console.error(`${t} 건수가 다릅니다 (로컬 ${a}, Turso ${b}).`);
    process.exit(1);
  }
}
console.log('옮기기 완료 · 건수 일치');
process.exit(0);
