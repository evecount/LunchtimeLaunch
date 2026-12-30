import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomBytes } from 'node:crypto';
import { createClient, type Client } from '@libsql/client';
import pg from 'pg';
import { DatabaseSync } from 'node:sqlite';
import type { Intake, LeanCanvas, Order, OrderStatus, Preview } from './types';

type SqlValue = string | number | null;
type Row = Record<string, unknown>;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  status TEXT NOT NULL,
  intake_json TEXT NOT NULL,
  preview_json TEXT,
  canvas_json TEXT,
  markdown TEXT,
  stripe_session_id TEXT,
  payment_intent_id TEXT,
  email TEXT,
  generation_error TEXT,
  generation_attempts INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  paid_at TEXT,
  delivered_at TEXT,
  refunded_at TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS orders_stripe_session_id ON orders (stripe_session_id);
CREATE TABLE IF NOT EXISTS webhook_events (
  id TEXT PRIMARY KEY,
  processed_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS app_kv (
  k TEXT PRIMARY KEY,
  v TEXT NOT NULL
);
`;

type Backend = {
  kind: 'turso' | 'postgres' | 'sqlite';
  query: (sql: string, params?: SqlValue[]) => Promise<Row[]>;
  exec: (sql: string) => Promise<void>;
};

const cache = globalThis as unknown as {
  llBackend?: Promise<Backend>;
  llSqlite?: DatabaseSync;
  llPg?: pg.Pool;
  llTurso?: Client;
};

function toPg(sql: string): string {
  let index = 0;
  return sql.replace(/\?/g, () => `$${++index}`);
}

async function startBackend(): Promise<Backend> {
  const tursoUrl = process.env.TURSO_DATABASE_URL?.trim() ?? '';
  const databaseUrl = process.env.DATABASE_URL?.trim() ?? '';

  if (tursoUrl) {
    cache.llTurso ??= createClient({
      url: tursoUrl,
      authToken: process.env.TURSO_AUTH_TOKEN?.trim() || undefined,
    });
    const client = cache.llTurso;
    const backend: Backend = {
      kind: 'turso',
      async query(sql, params = []) {
        const result = await client.execute({ sql, args: params });
        return result.rows as unknown as Row[];
      },
      async exec(sql) {
        await client.executeMultiple(sql);
      },
    };
    await backend.exec(SCHEMA);
    await ensurePaymentIntentColumn(backend);
    return backend;
  }

  if (databaseUrl) {
    cache.llPg ??= new pg.Pool({ connectionString: databaseUrl, max: 5 });
    const pool = cache.llPg;
    const backend: Backend = {
      kind: 'postgres',
      async query(sql, params = []) {
        const result = await pool.query(toPg(sql), params);
        return result.rows as Row[];
      },
      async exec(sql) {
        await pool.query(sql);
      },
    };
    await backend.exec(SCHEMA);
    await ensurePaymentIntentColumn(backend);
    return backend;
  }

  const published = (process.env.CURSOR_APP_ID?.trim() ?? '') !== '';
  const building =
    process.env.npm_lifecycle_event === 'build' ||
    process.env.NEXT_PHASE === 'phase-production-build';
  if (published && !building) {
    throw new Error('DATABASE_URL is not set: declare the database in cursor-app.json and publish again');
  }

  const sqlitePath = process.env.SQLITE_PATH?.trim() || './data/lunchtime.sqlite';
  if (sqlitePath !== ':memory:') {
    mkdirSync(dirname(sqlitePath), { recursive: true });
  }
  cache.llSqlite ??= new DatabaseSync(sqlitePath);
  const db = cache.llSqlite;
  db.exec(SCHEMA);
  const sqliteBackend: Backend = {
    kind: 'sqlite',
    async query(sql, params = []) {
      const stmt = db.prepare(sql);
      const trimmed = sql.trim().toLowerCase();
      if (trimmed.startsWith('select') || trimmed.startsWith('with')) {
        return stmt.all(...params) as Row[];
      }
      stmt.run(...params);
      return [];
    },
    async exec(sql) {
      db.exec(sql);
    },
  };
  await ensurePaymentIntentColumn(sqliteBackend);
  return sqliteBackend;
}

async function ensurePaymentIntentColumn(backend: Backend): Promise<void> {
  try {
    await backend.exec('ALTER TABLE orders ADD COLUMN payment_intent_id TEXT');
  } catch {
    // Column already exists on upgraded databases.
  }
  await backend.exec(
    'CREATE INDEX IF NOT EXISTS orders_payment_intent_id ON orders (payment_intent_id)',
  );
}

export async function getBackend(): Promise<Backend> {
  cache.llBackend ??= startBackend().catch((error: unknown) => {
    cache.llBackend = undefined;
    throw error;
  });
  return cache.llBackend;
}

export async function resetDbForTests(): Promise<void> {
  cache.llBackend = undefined;
  if (cache.llSqlite) {
    cache.llSqlite.close();
    cache.llSqlite = undefined;
  }
}

function nowIso(): string {
  return new Date().toISOString();
}

function asString(value: unknown): string | null {
  if (value == null) return null;
  return String(value);
}

function parseJson<T>(value: unknown): T | null {
  if (value == null || value === '') return null;
  return JSON.parse(String(value)) as T;
}

function mapOrder(row: Row): Order {
  return {
    id: String(row.id),
    status: String(row.status) as OrderStatus,
    intake: JSON.parse(String(row.intake_json)) as Intake,
    preview: parseJson<Preview>(row.preview_json),
    canvas: parseJson<LeanCanvas>(row.canvas_json),
    markdown: asString(row.markdown),
    stripeSessionId: asString(row.stripe_session_id),
    paymentIntentId: asString(row.payment_intent_id),
    email: asString(row.email),
    generationError: asString(row.generation_error),
    generationAttempts: Number(row.generation_attempts ?? 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    paidAt: asString(row.paid_at),
    deliveredAt: asString(row.delivered_at),
    refundedAt: asString(row.refunded_at),
  };
}

export async function insertOrder(order: {
  id: string;
  intake: Intake;
  preview: Preview;
}): Promise<Order> {
  const db = await getBackend();
  const ts = nowIso();
  await db.query(
    `INSERT INTO orders (
      id, status, intake_json, preview_json, email, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      order.id,
      'draft',
      JSON.stringify(order.intake),
      JSON.stringify(order.preview),
      order.intake.email || null,
      ts,
      ts,
    ],
  );
  const created = await getOrder(order.id);
  if (!created) throw new Error('Failed to store order.');
  return created;
}

export async function getOrder(id: string): Promise<Order | null> {
  const db = await getBackend();
  const rows = await db.query('SELECT * FROM orders WHERE id = ?', [id]);
  return rows[0] ? mapOrder(rows[0]) : null;
}

export async function getOrderBySession(sessionId: string): Promise<Order | null> {
  const db = await getBackend();
  const rows = await db.query('SELECT * FROM orders WHERE stripe_session_id = ?', [sessionId]);
  return rows[0] ? mapOrder(rows[0]) : null;
}

export async function getOrderByPaymentIntent(paymentIntentId: string): Promise<Order | null> {
  const db = await getBackend();
  const rows = await db.query('SELECT * FROM orders WHERE payment_intent_id = ?', [paymentIntentId]);
  return rows[0] ? mapOrder(rows[0]) : null;
}

export async function updateOrder(
  id: string,
  patch: Partial<{
    status: OrderStatus;
    canvas: LeanCanvas | null;
    markdown: string | null;
    stripeSessionId: string | null;
    paymentIntentId: string | null;
    generationError: string | null;
    generationAttempts: number;
    paidAt: string | null;
    deliveredAt: string | null;
    refundedAt: string | null;
  }>,
): Promise<Order> {
  const current = await getOrder(id);
  if (!current) throw new Error('Order not found.');
  const next = {
    status: patch.status ?? current.status,
    canvas: patch.canvas === undefined ? current.canvas : patch.canvas,
    markdown: patch.markdown === undefined ? current.markdown : patch.markdown,
    stripeSessionId:
      patch.stripeSessionId === undefined ? current.stripeSessionId : patch.stripeSessionId,
    paymentIntentId:
      patch.paymentIntentId === undefined ? current.paymentIntentId : patch.paymentIntentId,
    generationError:
      patch.generationError === undefined ? current.generationError : patch.generationError,
    generationAttempts: patch.generationAttempts ?? current.generationAttempts,
    paidAt: patch.paidAt === undefined ? current.paidAt : patch.paidAt,
    deliveredAt: patch.deliveredAt === undefined ? current.deliveredAt : patch.deliveredAt,
    refundedAt: patch.refundedAt === undefined ? current.refundedAt : patch.refundedAt,
  };
  const db = await getBackend();
  await db.query(
    `UPDATE orders SET
      status = ?, canvas_json = ?, markdown = ?, stripe_session_id = ?, payment_intent_id = ?,
      generation_error = ?, generation_attempts = ?, paid_at = ?, delivered_at = ?,
      refunded_at = ?, updated_at = ?
    WHERE id = ?`,
    [
      next.status,
      next.canvas ? JSON.stringify(next.canvas) : null,
      next.markdown,
      next.stripeSessionId,
      next.paymentIntentId,
      next.generationError,
      next.generationAttempts,
      next.paidAt,
      next.deliveredAt,
      next.refundedAt,
      nowIso(),
      id,
    ],
  );
  const updated = await getOrder(id);
  if (!updated) throw new Error('Order not found after update.');
  return updated;
}

export async function claimGeneration(id: string): Promise<boolean> {
  const db = await getBackend();
  const current = await getOrder(id);
  if (!current) return false;
  if (current.status === 'ready' && current.canvas) return false;
  if (current.status === 'generating') return false;
  if (current.status !== 'paid' && current.status !== 'failed') return false;
  await db.query(
    `UPDATE orders SET status = ?, generation_attempts = ?, updated_at = ? WHERE id = ? AND status IN (?, ?)`,
    ['generating', current.generationAttempts + 1, nowIso(), id, 'paid', 'failed'],
  );
  const claimed = await getOrder(id);
  return claimed?.status === 'generating';
}

export async function rememberWebhook(eventId: string): Promise<boolean> {
  const db = await getBackend();
  const existing = await db.query('SELECT id FROM webhook_events WHERE id = ?', [eventId]);
  if (existing[0]) return false;
  await db.query('INSERT INTO webhook_events (id, processed_at) VALUES (?, ?)', [
    eventId,
    nowIso(),
  ]);
  return true;
}

export async function getSecret(name: string): Promise<string> {
  const db = await getBackend();
  const rows = await db.query('SELECT v FROM app_kv WHERE k = ?', [name]);
  if (rows[0]?.v) return String(rows[0].v);
  const generated = randomBytes(32).toString('hex');
  await db.query('INSERT INTO app_kv (k, v) VALUES (?, ?)', [name, generated]);
  const stored = await db.query('SELECT v FROM app_kv WHERE k = ?', [name]);
  return String(stored[0]?.v ?? generated);
}
