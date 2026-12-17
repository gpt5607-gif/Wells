// Postgres access. Production uses DATABASE_URL; tests and `npm run dev` inject a local PGlite via useDriver().
import { SCHEMA, MIGRATIONS } from './schema.js';
import { hashPassword } from './crypto.js';

let driver = null; // { query(sql, params), tx(fn) }
let ready = null;

export function useDriver(d) { driver = d; ready = null; }

async function pgDriver() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  const { default: pg } = await import('pg');
  const opts = { connectionString: url, max: 3, idleTimeoutMillis: 10000, connectionTimeoutMillis: 10000 };
  if (process.env.DATABASE_CA) {
    // sslmode in the URL would override the ssl option.
    const u = new URL(url); u.searchParams.delete('sslmode');
    opts.connectionString = u.toString();
    opts.ssl = { ca: process.env.DATABASE_CA };
  }
  const pool = new pg.Pool(opts);
  pool.on('error', (e) => console.error('db pool', e.message));
  return {
    query: (sql, params) => pool.query(sql, params),
    tx: async (fn) => {
      const c = await pool.connect();
      try {
        await c.query('begin');
        const out = await fn({ query: (sql, params) => c.query(sql, params), exec: (sql) => c.query(sql) });
        await c.query('commit');
        return out;
      } catch (e) {
        await c.query('rollback').catch(() => {});
        throw e;
      } finally { c.release(); }
    }
  };
}

async function setup() {
  if (!driver) driver = await pgDriver();
  await driver.tx(async (t) => {
    await t.query('select pg_advisory_xact_lock(727274)'); // two cold starts must not both create tables
    const { rows } = await t.query("select to_regclass('public.bookings') is not null as done");
    if (!rows[0].done) await t.exec(SCHEMA);
    await t.exec('create table if not exists migrations (name text primary key, ran_at timestamptz not null default now()); alter table migrations enable row level security');
    const ran = new Set((await t.query('select name from migrations')).rows.map((r) => r.name));
    for (const [name, sql] of MIGRATIONS) {
      if (ran.has(name)) continue;
      await t.exec(sql);
      await t.query('insert into migrations (name) values ($1)', [name]);
    }
    // The admin's login ID lives in users.email; it can be a plain ID like "wellsadmin".
    const id = (process.env.ADMIN_ID || process.env.ADMIN_EMAIL || '').trim().toLowerCase(), pw = process.env.ADMIN_PASSWORD;
    if (!id || !pw) return;
    if (pw.length < 10) { console.error('ADMIN_PASSWORD needs 10+ characters; admin not created'); return; }
    const has = await t.query("select 1 from users where role = 'admin' limit 1");
    if (has.rows.length) return;
    await t.query("insert into users (email, pw_hash, role, name) values ($1, $2, 'admin', 'Admin') on conflict (email) do nothing",
      [id, await hashPassword(pw)]);
  });
}

function init() {
  // A failed setup must be retried by the next request, not cached.
  if (!ready) ready = setup().catch((e) => { ready = null; throw e; });
  return ready;
}

export async function query(sql, params) { await init(); return (await driver.query(sql, params)).rows; }
export async function tx(fn) {
  await init();
  return driver.tx((t) => fn(async (sql, params) => (await t.query(sql, params)).rows));
}
