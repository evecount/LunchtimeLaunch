CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL,
  intake_json TEXT NOT NULL,
  preview_json TEXT,
  canvas_json TEXT,
  markdown TEXT,
  stripe_session_id TEXT,
  email TEXT,
  generation_error TEXT,
  generation_attempts INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  paid_at TEXT,
  delivered_at TEXT,
  refunded_at TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS orders_stripe_session_id
  ON orders (stripe_session_id);

CREATE TABLE IF NOT EXISTS webhook_events (
  id TEXT PRIMARY KEY,
  processed_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS app_kv (
  k TEXT PRIMARY KEY,
  v TEXT NOT NULL
);
