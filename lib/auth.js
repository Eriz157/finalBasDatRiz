import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import crypto from 'node:crypto';
import { q, one } from './db';

export const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
export const token = (n = 32) => crypto.randomBytes(n).toString('hex');
const COOKIE = 'sk_session';

export async function createSession(userId) {
  const t = token(), ua = (await headers()).get('user-agent') || '';
  await q("INSERT INTO sessions(token_hash,user_id,user_agent,expires_at) VALUES($1,$2,$3, now()+interval '7 days')", [sha(t), userId, ua.slice(0, 200)]);
  (await cookies()).set(COOKIE, t, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 7 * 86400, secure: process.env.COOKIE_SECURE === 'true' });
}
export async function destroySession() {
  const c = await cookies(), t = c.get(COOKIE)?.value;
  if (t) await q('DELETE FROM sessions WHERE token_hash=$1', [sha(t)]);
  c.delete(COOKIE);
}

// Role SELALU dibaca dari database, tidak pernah dipercaya dari input pengguna.
export const getUser = cache(async () => {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const u = await one(`SELECT u.id,u.name,u.email,u.phone,u.bio,u.expertise,u.photo,u.theme,u.notify_event,u.notify_task, s.id AS session_id, s.active_role
    FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now() AND u.is_active`, [sha(t)]);
  if (!u) return null;
  u.roles = await q(`SELECT key,name FROM roles WHERE key IN (
      SELECT role_key FROM user_roles WHERE user_id=$1 UNION SELECT role_key FROM event_members WHERE user_id=$1)
    ORDER BY array_position(ARRAY['super_admin','admin_event','anggota','peserta'], key)`, [u.id]);
  u.role = u.roles.find((r) => r.key === u.active_role) ?? u.roles[0] ?? { key: 'none', name: 'Tanpa role' };
  const perms = await q('SELECT module,actions,limited FROM permissions WHERE role_key=$1', [u.role.key]);
  u.perms = Object.fromEntries(perms.map((p) => [p.module, p]));
  return u;
});
export async function requireUser() { return (await getUser()) ?? redirect('/login'); }
