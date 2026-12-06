import Link from 'next/link';
import { redirect } from 'next/navigation';
import { q } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { has, scopedEventIds } from '@/lib/permissions';
import { PageHead, Badge, Empty, Meter, Flash } from '@/components/ui';
import { range } from '@/lib/format';
export default async function P({ searchParams }) {
  const u = await requireUser(); if (!has(u, 'events')) redirect('/app/denied');
  const ids = await scopedEventIds(u), manage = u.role.key !== 'peserta';
  if (!manage) redirect('/events');
  const l = await q("SELECT e.*,c.name category,c.color,(SELECT count(*)::int FROM registrations r WHERE r.event_id=e.id AND status IN ('confirmed','pending','awaiting_payment')) taken FROM events e LEFT JOIN categories c ON c.id=category_id WHERE e.id=ANY($1) ORDER BY starts_at DESC", [ids]);
  return <><PageHead title={u.role.key === 'super_admin' ? 'Semua event' : 'Event saya'}>{has(u, 'events', 'create') && <Link className="btn pink" href="/app/events/new">Buat event</Link>}</PageHead><Flash sp={await searchParams} />
    <div className="cards">{l.map((e) => <Link key={e.id} href={`/app/events/${e.id}`} className="ecard"><div className="ecover" style={{ background: e.color }}><span>{e.category}</span><b>{e.title}</b></div><small>{range(e.starts_at, e.ends_at)}</small><Badge s={e.status} /><Meter value={e.taken} max={e.capacity} /><small>{e.taken}/{e.capacity} pendaftar</small></Link>)}</div>
    {!l.length && <Empty>Belum ada event yang ditugaskan kepadamu.</Empty>}</>;
}
