import Link from 'next/link';
import { q } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { has, scopedEventIds, isLimited } from '@/lib/permissions';
import { Panel, PageHead, Empty, Badge } from '@/components/ui';
export default async function P({ searchParams }) {
  const u = await requireUser(), s = String((await searchParams).q ?? '').trim().slice(0, 80), like = `%${s}%`;
  let events = [], users = [], tasks = [], news = [];
  if (s) {
    const ids = await scopedEventIds(u), manager = ['super_admin', 'admin_event'].includes(u.role.key);
    events = await q("SELECT id,slug,title,status FROM events WHERE title ILIKE $1 AND (status IN ('published','finished') OR ($3 AND id=ANY($2))) LIMIT 20", [like, ids, manager]);
    events = events.map((e) => ({ ...e, href: manager && ids.includes(e.id) ? `/app/events/${e.id}` : `/events/${e.slug}` }));
    if (has(u, 'users')) {
      users = isLimited(u, 'users')
        ? await q(`SELECT name,email FROM users WHERE (name ILIKE $1 OR email ILIKE $1) AND id IN (SELECT user_id FROM registrations WHERE event_id=ANY($2) UNION SELECT user_id FROM event_members WHERE event_id=ANY($2)) LIMIT 20`, [like, ids])
        : await q('SELECT name,email FROM users WHERE name ILIKE $1 OR email ILIKE $1 LIMIT 20', [like]);
    }
    if (has(u, 'tasks')) tasks = await q('SELECT id,title,status FROM tasks WHERE title ILIKE $1 AND event_id=ANY($2) AND ($3 OR assignee_id=$4) LIMIT 20', [like, ids, u.role.key !== 'anggota', u.id]);
    const inside = ['super_admin', 'admin_event', 'anggota'].includes(u.role.key);
    news = await q("SELECT a.id,a.title,a.body FROM announcements a WHERE (title ILIKE $1 OR body ILIKE $1) AND event_id=ANY($2) AND (audience='public' OR $3) LIMIT 20", [like, ids, inside]);
  }
  return <><PageHead title="Cari" sub="Hasil mengikuti hak akses role aktifmu." />
    <form className="searchbar"><input name="q" defaultValue={s} placeholder="Event, tugas, pengumuman..." aria-label="Kata kunci" autoFocus /><button className="btn pink">Cari</button></form>
    {!s ? <Empty>Ketik kata kunci untuk mulai mencari.</Empty> : <>
      <Panel title="Event">{events.map((e) => <Link className="item link" key={e.id} href={e.href}><b>{e.title}</b><Badge s={e.status} /></Link>)}{!events.length && <Empty>Tidak ada.</Empty>}</Panel>
      {users.length > 0 && <Panel title="Pengguna">{users.map((x) => <div className="item" key={x.email}><b>{x.name}</b><small>{x.email}</small></div>)}</Panel>}
      {tasks.length > 0 && <Panel title="Tugas">{tasks.map((t) => <Link className="item link" key={t.id} href={`/app/tasks/${t.id}`}><b>{t.title}</b><Badge s={t.status} /></Link>)}</Panel>}
      {news.length > 0 && <Panel title="Pengumuman">{news.map((a) => <div className="item" key={a.id}><b>{a.title}</b><small>{a.body}</small></div>)}</Panel>}
    </>}</>;
}
