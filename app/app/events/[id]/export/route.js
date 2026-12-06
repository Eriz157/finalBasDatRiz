import { q } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { canEvent, getEvent } from '@/lib/permissions';
import { fdt, LABEL } from '@/lib/format';
const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
export async function GET(_, { params }) {
  const u = await getUser(), e = await getEvent((await params).id);
  if (!u || !e || u.role.key === 'peserta' || !(await canEvent(u, 'registration', 'read', e.id))) return new Response('Akses ditolak', { status: 403 });
  const l = await q('SELECT u.name,u.email,r.status,r.ticket_code,r.attended_at FROM registrations r JOIN users u ON u.id=r.user_id WHERE event_id=$1 ORDER BY u.name', [e.id]);
  const rows = [['Nama', 'Email', 'Status', 'Tiket', 'Hadir'], ...l.map((r) => [r.name, r.email, LABEL[r.status], r.ticket_code, r.attended_at ? fdt(r.attended_at) : ''])];
  return new Response('﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="laporan-event-${e.id}.csv"` } });
}
