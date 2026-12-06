import { redirect } from 'next/navigation';
import { q, one } from './db';
import { requireUser } from './auth';

const LETTER = { create: 'C', read: 'R', update: 'U', delete: 'D', approve: 'A' };
export const has = (u, module, action = 'read') => !!u.perms[module]?.actions.includes(LETTER[action]);
export const isLimited = (u, module) => u.perms[module]?.limited ?? true;

// Cakupan event yang "dimiliki" oleh role aktif pengguna (Data-Level Authorization)
const SCOPE = {
  admin_event: 'SELECT event_id FROM event_admins WHERE user_id=$1',
  anggota: "SELECT event_id FROM event_members WHERE user_id=$1 AND role_key='anggota'",
  peserta: "SELECT event_id FROM registrations WHERE user_id=$1 AND status<>'cancelled'",
};
export async function scopedEventIds(u) {
  if (u.role.key === 'super_admin') return (await q('SELECT id FROM events')).map((r) => r.id);
  // role buatan Super Admin hanya mencakup event tempat ia ditugaskan sebagai admin
  return (await q(SCOPE[u.role.key] ?? SCOPE.admin_event, [u.id])).map((r) => Object.values(r)[0]);
}
export async function inScope(u, eventId) { return (await scopedEventIds(u)).includes(Number(eventId)); }

export async function canEvent(u, module, action, eventId) {
  if (!has(u, module, action)) return false;
  // "Admin Event hanya dapat mengelola event yang ditugaskan" berlaku walau selnya tanpa tanda *
  if (u.role.key === 'super_admin') return true;
  if (!isLimited(u, module) && u.role.key !== 'admin_event') return true;
  return inScope(u, eventId);
}

export class AppError extends Error {}
export class Denied extends AppError {}
export async function assertEvent(u, module, action, eventId) {
  if (!(await canEvent(u, module, action, eventId))) throw new Denied('Anda tidak punya izin untuk tindakan ini.');
}
export function assertModule(u, module, action) {
  if (!has(u, module, action)) throw new Denied('Anda tidak punya izin untuk tindakan ini.');
}
export function assertSuper(u) { if (u.role.key !== 'super_admin') throw new Denied('Khusus Super Admin.'); }

// Penjaga halaman
export async function guard(...roleKeys) {
  const u = await requireUser();
  if (roleKeys.length && !roleKeys.includes(u.role.key)) redirect('/app/denied');
  return u;
}
export async function getEvent(id) {
  if (!/^\d{1,9}$/.test(String(id))) return null;
  return one(`SELECT e.*, c.name AS category, c.color,
    (SELECT count(*)::int FROM registrations r WHERE r.event_id=e.id AND r.status IN ('confirmed','pending','awaiting_payment')) AS taken
    FROM events e LEFT JOIN categories c ON c.id=e.category_id WHERE e.id=$1`, [id]);
}
