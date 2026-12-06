import { notFound, redirect } from 'next/navigation';
import { q, one } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { canEvent } from '@/lib/permissions';
import { updateProgress, reviewTask, deleteTask } from '@/lib/actions/committee';
import TaskForm from '@/components/taskform';
import { Form, Field, Check, Flash, Panel, PageHead, Badge, Meter, Empty } from '@/components/ui';
import { fdt } from '@/lib/format';
export default async function P({ params, searchParams }) {
  const u = await requireUser(), { id } = await params;
  const t = /^\d{1,9}$/.test(id) && await one('SELECT t.*,u.name,e.title event FROM tasks t JOIN users u ON u.id=assignee_id JOIN events e ON e.id=t.event_id WHERE t.id=$1', [id]);
  if (!t) notFound();
  if (!(await canEvent(u, 'tasks', 'read', t.event_id))) redirect('/app/denied');
  const own = t.assignee_id === u.id && (await canEvent(u, 'tasks', 'update', t.event_id));
  const approve = await canEvent(u, 'tasks', 'approve', t.event_id);
  const edit = u.role.key !== 'anggota' && (await canEvent(u, 'tasks', 'update', t.event_id));
  const del = await canEvent(u, 'tasks', 'delete', t.event_id);
  const hist = await q('SELECT x.*,u.name,f.name fname FROM task_updates x JOIN users u ON u.id=x.user_id LEFT JOIN files f ON f.id=x.file_id WHERE task_id=$1 ORDER BY x.created_at DESC, x.id DESC', [t.id]);
  const back = `/app/tasks/${t.id}`;
  return <><PageHead title={t.title} sub={`${t.event}, dikerjakan ${t.name}`}><Badge s={t.status} /></PageHead><Flash sp={await searchParams} />
    <Panel><p>{t.description || 'Tanpa deskripsi.'}</p><p><b>Deadline:</b> {fdt(t.deadline)}</p><Meter value={t.progress} /><p>{t.progress}% selesai</p></Panel>
    {own && !['approved', 'submitted'].includes(t.status) && <div className="split even"><Panel title="Perbarui progres"><Form action={updateProgress} back={back} hidden={{ id: t.id, mode: 'progress' }}><Field label="Progres (%)" name="progress" type="number" min={0} max={100} defaultValue={t.progress} /><Field label="Catatan" name="body" /><button className="btn">Simpan progres</button></Form></Panel>
      <Panel title={t.status === 'revision' ? 'Kirim perbaikan' : 'Kirim hasil'} tone="yellowp"><Form action={updateProgress} back={back} hidden={{ id: t.id, mode: 'submit' }}><Field label="Catatan atau tautan hasil" name="body" as="textarea" required /><Field label="Lampiran (opsional, maks. 2 MB)" name="file" type="file" /><button className="btn pink">Kirim untuk direview</button></Form></Panel></div>}
    {approve && t.status === 'submitted' && <Panel title="Review hasil" tone="yellowp"><Form action={reviewTask} back={back} hidden={{ id: t.id }}><Field label="Catatan (wajib jika minta revisi)" name="body" as="textarea" /><div className="actions"><button className="btn pink" name="decision" value="approved">Setujui</button><button className="btn" name="decision" value="revision">Minta revisi</button></div></Form></Panel>}
    <Panel title="Riwayat pekerjaan">{hist.map((h) => <div key={h.id} className="item"><Badge s={h.kind} /> <b>{h.name}</b><p>{h.body}</p>{h.file_id && <a href={`/files/${h.file_id}`}>Unduh {h.fname}</a>}<small>{fdt(h.created_at)}</small></div>)}{!hist.length && <Empty>Belum ada pembaruan.</Empty>}</Panel>
    {edit && <details className="panel"><summary>Ubah tugas</summary><TaskForm eventId={t.event_id} task={t} back={back} /></details>}
    {del && <Form action={deleteTask} back={back} hidden={{ id: t.id }} className="inline"><Check name="sure" label="Saya yakin ingin menghapus" /><button className="btn small danger">Hapus tugas</button></Form>}</>;
}
