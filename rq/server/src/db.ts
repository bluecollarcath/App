import Database from 'better-sqlite3'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const dbPath = process.env.DATABASE_PATH ?? path.join(here, '..', 'rq.sqlite')

export const db = new Database(dbPath)
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    plan TEXT NOT NULL DEFAULT 'open',
    term TEXT NOT NULL DEFAULT 'monthly',
    credits INTEGER NOT NULL DEFAULT 0,
    last_grant_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- status: 'desk' (working), 'held' (you stand by it), 'filed' (in the repository)
  CREATE TABLE IF NOT EXISTS beliefs (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    original_text TEXT NOT NULL,
    subject TEXT NOT NULL DEFAULT 'General',
    status TEXT NOT NULL DEFAULT 'desk',
    used_line INTEGER NOT NULL DEFAULT 0,
    sample INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    filed_at TEXT
  );
  CREATE INDEX IF NOT EXISTS beliefs_user ON beliefs(user_id, updated_at);

  CREATE TABLE IF NOT EXISTS examinations (
    id TEXT PRIMARY KEY,
    belief_id TEXT NOT NULL REFERENCES beliefs(id) ON DELETE CASCADE,
    belief_text TEXT NOT NULL,
    body TEXT NOT NULL, -- JSON: { otherSide, assumptions, whereItHolds, sharperLine }
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS exams_belief ON examinations(belief_id, created_at);

  CREATE TABLE IF NOT EXISTS replies (
    id TEXT PRIMARY KEY,
    belief_id TEXT NOT NULL REFERENCES beliefs(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- Every credit movement, so balances can be explained.
  CREATE TABLE IF NOT EXISTS ledger (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    delta INTEGER NOT NULL,
    reason TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`)

// Columns added after the first release.
function addColumn(table: string, column: string, ddl: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]
  if (!cols.some((c) => c.name === column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl}`)
}
// When the paid plan's current period ends (from RevenueCat), and where the plan came from.
addColumn('users', 'plan_expires_at', 'plan_expires_at TEXT')
// Who wrote a reply: the person ('you') or RQ arguing back ('rq').
addColumn('replies', 'author', "author TEXT NOT NULL DEFAULT 'you'")
addColumn('users', 'plan_source', "plan_source TEXT NOT NULL DEFAULT 'none'") // 'none' | 'preview' | 'revenuecat'
