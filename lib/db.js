import pg from 'pg';
const g = globalThis;
function pool() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL belum diatur. Salin .env.example menjadi .env');
  return (g._pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 }));
}
export async function q(sql, params) { return (await pool().query(sql, params)).rows; }
export async function one(sql, params) { return (await q(sql, params))[0] ?? null; }
export async function tx(fn) {
  const c = await pool().connect();
  try {
    await c.query('BEGIN');
    const r = await fn({ q: async (s, p) => (await c.query(s, p)).rows, one: async (s, p) => (await c.query(s, p)).rows[0] ?? null });
    await c.query('COMMIT'); return r;
  } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
}
