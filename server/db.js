import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// 호스팅에서는 DATA_DIR을 영구 저장 공간(볼륨) 경로로 지정해야 재시작해도 데이터가 남음
const dataDir = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'tarot.db');
const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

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

// Migrate any legacy 'sms' preference in existing rows to 'kakao'
db.exec(`
  UPDATE readings SET preferred_channel = 'kakao' WHERE preferred_channel = 'sms';
`);

export default db;
