import Link from 'next/link';
import { redirect } from 'next/navigation';
import { q } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { has, scopedEventIds } from '@/lib/permissions';
import TaskForm from '@/components/taskform';
import { PageHead, Flash, Meter, Empty } from '@/components/ui';
import { fshort, LABEL } from '@/lib/format';
export default async function P({ searchParams }) {
  const u = await requireUser(); if (!has(u, 'tasks')) redirect('/app/denied');
  const sp = await searchParams;
  const ids = await scopedEventIds(u), mine = u.role.key === 'anggota';
  const l = await q('SELECT t.*,u.name,e.title event,d.name division FROM tasks t JOIN users u ON u.id=assignee_id JOIN events e ON e.id=t.event_id LEFT JOIN divisions d ON d.id=t.division_id WHERE t.event_id=ANY($1) AND ($2 OR assignee_id=$3) ORDER BY deadline', [ids, !mine, u.id]);
  const events = has(u, 'tasks', 'create') ? await q('SELECT id,title FROM events e WHERE id=ANY($1) ORDER BY (SELECT count(*) FROM event_members m WHERE m.event_id=e.id) DESC, starts_at', [ids]) : [];
  const sel = events.find((e) => e.id === Number(sp.event)) ?? events[0];
  return <><PageHead title={mine ? 'Tugas saya' : 'Tugas panitia'} sub={mine ? 'Buka kartu untuk memperbarui progres dan mengirim hasil.' : 'Pantau progres, minta revisi, dan setujui hasil.'} /><Flash sp={sp} />
    {sel && <details className="panel"><summary>Buat tugas baru</summary>{events.length > 1 && <div className="tabs">{events.map((e) => <Link key={e.id} href={`/app/tasks?event=${e.id}`} aria-current={e.id === sel.id ? 'page' : undefined}>{e.title}</Link>)}</div>}<TaskForm eventId={sel.id} back={`/app/tasks?event=${sel.id}`} /></details>}
    <div className="kanban">{['todo', 'in_progress', 'revision', 'submitted', 'approved'].map((s) => { const col = l.filter((t) => t.status === s); return <section key={s} className={`col k-${s}`}><h2>{LABEL[s]} <em>{col.length}</em></h2>{col.map((t) => <Link key={t.id} href={`/app/tasks/${t.id}`} className="task"><b>{t.title}</b><small>{t.event}</small><small>{t.name}{t.division ? `, ${t.division}` : ''}</small><Meter value={t.progress} /><small className={new Date(t.deadline) < new Date() && s !== 'approved' ? 'late' : ''}>Deadline {fshort(t.deadline)}</small></Link>)}</section>; })}</div>
    {!l.length && <Empty>Belum ada tugas.</Empty>}</>;
}
