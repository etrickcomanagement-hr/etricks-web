// Database helpers. `db` is anything with query(text, params) -> { rows }: a pg Pool in production, an in-memory PGlite in tests.
import pg from 'pg'

export function createPool(cfg) {
  return new pg.Pool({
    connectionString: cfg.databaseUrl,
    ssl: cfg.pgSsl ? { rejectUnauthorized: false } : undefined,
    max: 8,
    connectionTimeoutMillis: 8000,
  })
}

// Creates the tables the first time. Safe to run on every start.
export async function ensureSchema(db) {
  const statements = [
    `CREATE TABLE IF NOT EXISTS inquiries (
       id SERIAL PRIMARY KEY,
       kind TEXT NOT NULL,
       name TEXT NOT NULL,
       email TEXT NOT NULL,
       phone TEXT,
       message TEXT,
       slot_day TEXT,
       slot_time TEXT,
       status TEXT NOT NULL DEFAULT 'new',
       ip_hash TEXT NOT NULL,
       user_agent TEXT,
       created_at TIMESTAMPTZ NOT NULL DEFAULT now()
     )`,
    // One row per booked time. The primary key is what stops two people booking the same time.
    `CREATE TABLE IF NOT EXISTS slots_taken (
       slot_day TEXT NOT NULL,
       slot_time TEXT NOT NULL,
       inquiry_id INTEGER NOT NULL,
       PRIMARY KEY (slot_day, slot_time)
     )`,
    `CREATE TABLE IF NOT EXISTS login_attempts (
       id SERIAL PRIMARY KEY,
       ip_hash TEXT NOT NULL,
       at_time TIMESTAMPTZ NOT NULL DEFAULT now()
     )`,
    'CREATE INDEX IF NOT EXISTS inquiries_ip_idx ON inquiries (ip_hash, created_at)',
    'CREATE INDEX IF NOT EXISTS inquiries_day_idx ON inquiries (slot_day)',
    'CREATE INDEX IF NOT EXISTS login_ip_idx ON login_attempts (ip_hash, at_time)',
  ]
  for (const s of statements) await db.query(s)
}
