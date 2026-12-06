import { one } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { canEvent } from '@/lib/permissions';
// Setiap unduhan divalidasi: pemilik file, atau pengelola event terkait.
export async function GET(req, { params }) {
  const view = new URL(req.url).searchParams.has('view');
  const u = await getUser(), { id } = await params;
  if (!u || !/^\d{1,9}$/.test(id)) return new Response('Akses ditolak', { status: 403 });
  const f = await one('SELECT * FROM files WHERE id=$1', [id]);
  if (!f) return new Response('Tidak ditemukan', { status: 404 });
  let ok = f.owner_id === u.id || u.role.key === 'super_admin';
  if (!ok) {
    const link = await one(`SELECT event_id,'registration' m FROM registrations WHERE proof_file_id=$1
      UNION ALL SELECT t.event_id,'tasks' FROM task_updates x JOIN tasks t ON t.id=x.task_id WHERE x.file_id=$1
      UNION ALL SELECT 0,'ktm' FROM student_verifications WHERE ktm_file_id=$1`, [id]);
    if (link?.m === 'registration') ok = u.role.key === 'admin_event' && (await canEvent(u, 'registration', 'read', link.event_id));
    if (link?.m === 'ktm') ok = u.role.key === 'admin_event';
    if (link?.m === 'tasks') ok = ['admin_event'].includes(u.role.key) && (await canEvent(u, 'tasks', 'read', link.event_id));
  }
  if (!ok) return new Response('Akses ditolak', { status: 403 });
  const inline = view && /^image\/(png|jpeg|webp)$/.test(f.mime);
  return new Response(f.data, { headers: { 'Content-Type': f.mime, 'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(f.name)}`, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-store' } });
}
