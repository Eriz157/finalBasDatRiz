import Link from 'next/link';
import { q } from '@/lib/db';
import { guard, scopedEventIds, canEvent } from '@/lib/permissions';
import { addMeeting, sendMessage } from '@/lib/actions/committee';
import { Form, Field, Flash, Panel, PageHead, Empty, Badge } from '@/components/ui';
import { Avatar } from '@/components/art';
import { fdt } from '@/lib/format';
export default async function P({ searchParams }) {
  const u = await guard('admin_event', 'anggota'), sp = await searchParams, ids = await scopedEventIds(u);
  const events = await q('SELECT id,title FROM events e WHERE id=ANY($1) ORDER BY (SELECT count(*) FROM event_members m WHERE m.event_id=e.id) DESC, starts_at', [ids]);
  const e = events.find((x) => x.id === Number(sp.event)) ?? events[0];
  if (!e) return <Empty>Belum ada kepanitiaan untukmu.</Empty>;
  const back = `/app/team?event=${e.id}`, lead = await canEvent(u, 'committee', 'create', e.id);
  const meet = await q('SELECT * FROM meetings WHERE event_id=$1 ORDER BY starts_at', [e.id]);
  const msg = await q('SELECT * FROM (SELECT m.*,u.name,u.photo FROM messages m JOIN users u ON u.id=user_id WHERE event_id=$1 ORDER BY m.id DESC LIMIT 50) x ORDER BY id', [e.id]);
  const news = await q("SELECT * FROM announcements WHERE event_id=$1 AND audience='committee' ORDER BY created_at DESC", [e.id]);
  const mem = await q('SELECT u.id,u.name,u.photo,m.role_key,d.name division FROM event_members m JOIN users u ON u.id=user_id LEFT JOIN divisions d ON d.id=division_id WHERE m.event_id=$1', [e.id]);
  return <><PageHead title={u.role.key === 'admin_event' ? 'Koordinasi' : 'Tim & rapat'} sub={e.title}>{lead && <Link className="btn yellow" href={`/app/events/${e.id}?tab=panitia`}>Kelola divisi & anggota</Link>}</PageHead><Flash sp={sp} />
    {events.length > 1 && <div className="tabs">{events.map((x) => <Link key={x.id} href={`/app/team?event=${x.id}`} aria-current={x.id === e.id ? 'page' : undefined}>{x.title}</Link>)}</div>}
    <div className="split even"><div>
      <Panel title="Obrolan tim"><div className="chat">{msg.map((m) => <div key={m.id} className={m.user_id === u.id ? 'bubble mine' : 'bubble'}><Avatar id={m.user_id} photo={m.photo} name="" size={36} /><p><b>{m.name}</b>{m.body}<small>{fdt(m.created_at)}</small></p></div>)}{!msg.length && <Empty>Mulai percakapan pertama.</Empty>}</div><Form action={sendMessage} back={back} hidden={{ event_id: e.id }} className="inline"><Field label="Pesan" name="body" required maxLength={800} /><button className="btn pink">Kirim</button></Form></Panel>
      <Panel title="Anggota">{mem.map((m) => <div key={m.id} className="item row"><Avatar id={m.id} photo={m.photo} name="" size={36} /><b>{m.name}</b><small>{m.division ?? 'tanpa divisi'}</small></div>)}</Panel>
    </div><div>
      <Panel title="Jadwal rapat" tone="yellowp">{meet.map((m) => <div key={m.id} className="item"><b>{m.title}</b><small>{fdt(m.starts_at)}, {m.place}</small></div>)}{!meet.length && <Empty>Belum ada rapat.</Empty>}</Panel>
      {lead && <Panel title="Jadwalkan rapat"><Form action={addMeeting} back={back} hidden={{ event_id: e.id }}><Field label="Judul" name="title" required /><Field label="Tempat" name="place" required /><Field label="Waktu" name="starts_at" type="datetime-local" required /><button className="btn">Jadwalkan</button></Form></Panel>}
      <Panel title="Pengumuman panitia" aside={lead && <Link href={`/app/events/${e.id}?tab=pengumuman`}>Tulis baru</Link>}>{news.map((a) => <div key={a.id} className="item"><b>{a.title}</b><p>{a.body}</p></div>)}{!news.length && <Empty>Belum ada.</Empty>}</Panel>
    </div></div></>;
}
