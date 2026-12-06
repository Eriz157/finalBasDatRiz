import Link from 'next/link';
import Hitung from '@/components/hitung';
import { q, one } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { scopedEventIds } from '@/lib/permissions';
import { Stats, Panel, Bars, Badge, Empty, Meter, Flash } from '@/components/ui';
import { Tiko, Spark, Roket, Nada, Awan, Portal } from '@/components/art';
import { fdt, range } from '@/lib/format';

const n = async (sql, p) => Number((await one(sql, p)).n);
export default async function Dashboard({ searchParams }) {
  const u = await requireUser(), k = u.role.key, ids = await scopedEventIds(u);
  let stats = [], chart = null, work = [], workTitle = 'Event yang relevan';
  if (k === 'super_admin') {
    stats = [['Pengguna', await n('SELECT count(*) n FROM users'), '/app/admin/users'], ['Event', ids.length, '/app/events'], ['Pendaftaran', await n('SELECT count(*) n FROM registrations'), '/app/admin/analytics'], ['Laporan masalah baru', await n("SELECT count(*) n FROM issues WHERE status='baru'"), '/app/help']];
    chart = ['Pengguna per role', (await q('SELECT r.name l, count(x.user_id)::int v FROM roles r LEFT JOIN (SELECT user_id,role_key FROM user_roles UNION SELECT user_id,role_key FROM event_members) x ON x.role_key=r.key GROUP BY r.name ORDER BY v DESC')).map((r) => [r.l, r.v])];
  } else if (k === 'admin_event') {
    stats = [['Event dikelola', ids.length, '/app/events'], ['Peserta terdaftar', await n("SELECT count(*) n FROM registrations WHERE status='confirmed' AND event_id=ANY($1)", [ids])], ['Menunggu persetujuan', await n("SELECT count(*) n FROM registrations WHERE status='pending' AND event_id=ANY($1)", [ids])], ['Tugas menunggu review', await n("SELECT count(*) n FROM tasks WHERE status='submitted' AND event_id=ANY($1)", [ids]), '/app/tasks']];
    chart = ['Pendaftar aktif per event', (await q("SELECT e.title l, count(r.id)::int v FROM events e LEFT JOIN registrations r ON r.event_id=e.id AND r.status IN ('confirmed','pending','awaiting_payment') WHERE e.id=ANY($1) GROUP BY e.id ORDER BY v DESC", [ids])).map((r) => [r.l, r.v])];
  } else if (k === 'anggota') {
    const where = 't.assignee_id=$2', p = [ids, u.id];
    const c = async (s) => n(`SELECT count(*) n FROM tasks t WHERE t.event_id=ANY($1) AND ${where} AND ${s}`, p);
    stats = [['Total tugas', await c('true'), '/app/tasks'], ['Menunggu review', await c("status='submitted'"), '/app/tasks'], ['Perlu revisi', await c("status='revision'"), '/app/tasks'], ['Disetujui', await c("status='approved'"), '/app/tasks']];
    workTitle = 'Tugasku, urut deadline';
    work = (await q(`SELECT t.* FROM tasks t WHERE t.event_id=ANY($1) AND ${where} AND status<>'approved' ORDER BY deadline LIMIT 6`, p)).map((t) => ({ id: t.id, href: `/app/tasks/${t.id}`, title: t.title, sub: `Deadline ${fdt(t.deadline)}`, s: t.status, v: t.progress }));
  } else {
    stats = [['Event diikuti', ids.length, '/app/registrations'], ['Tiket aktif', await n("SELECT count(*) n FROM registrations WHERE user_id=$1 AND status='confirmed'", [u.id]), '/app/registrations'], ['Perlu dibayar', await n("SELECT count(*) n FROM registrations WHERE user_id=$1 AND status='awaiting_payment'", [u.id]), '/app/registrations'], ['Sertifikat', await n('SELECT count(*) n FROM certificates WHERE user_id=$1', [u.id]), '/app/certificates']];
  }
  if (!work.length && k !== 'anggota') {
    const href = (e) => ['super_admin', 'admin_event'].includes(k) ? `/app/events/${e.id}` : `/events/${e.slug}`;
    work = (await q("SELECT * FROM events WHERE id=ANY($1) AND ends_at>now() AND status<>'cancelled' ORDER BY starts_at LIMIT 5", [ids])).map((e) => ({ id: e.id, href: e.status === 'draft' && !['super_admin', 'admin_event'].includes(k) ? '/app' : href(e), title: e.title, sub: range(e.starts_at, e.ends_at), s: e.status }));
  }
  const staff = ['super_admin', 'admin_event'].includes(k);
  const up = await one("SELECT id,slug,title,starts_at FROM events WHERE id=ANY($1) AND status='published' AND starts_at>now() ORDER BY starts_at LIMIT 1", [ids]);
  const next = up && { title: up.title, starts: new Date(up.starts_at).toISOString(), href: staff ? `/app/events/${up.id}` : `/events/${up.slug}` };
  const logs = await q('SELECT * FROM activity_logs WHERE user_id=$1 ORDER BY created_at DESC LIMIT 5', [u.id]);
  const notes = await q('SELECT * FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 4', [u.id]);
  return <>
    <Flash sp={await searchParams} />
    <header className="welcome"><Portal className="portal" /><Roket className="d wroket float" /><Nada className="d wnada bob" /><Awan className="d wawan" /><Spark className="d s1 twinkle" /><Spark className="d s2 twinkle" color="#fff" /><div><h1>Halo, {u.name.split(' ')[0]}!</h1><p>Kamu sedang masuk sebagai {u.role.name}.</p></div><Tiko className="welcometiko bob" /></header>
    {next && <Link href={next.href} className="menuju"><div><span>Event terdekatmu</span><b>{next.title}</b></div><Hitung to={next.starts} /></Link>}
    <Stats items={stats} />
    <div className="split even">
      <Panel title={workTitle}>{work.length ? work.map((w) => <Link key={w.id} href={w.href} className="item link"><b>{w.title}</b><small>{w.sub}</small><Badge s={w.s} />{w.v !== undefined && <Meter value={w.v} />}</Link>) : <Empty>Belum ada yang perlu dikerjakan.</Empty>}</Panel>
      <div>
        {chart && <Panel title={chart[0]} tone="yellowp"><Bars data={chart[1]} /></Panel>}
        <Panel title="Notifikasi terbaru" aside={<Link href="/app/notifications">Semua</Link>}>{notes.map((x) => <div key={x.id} className="item"><b>{x.title}</b><small>{x.body}</small></div>)}{!notes.length && <Empty>Belum ada notifikasi.</Empty>}</Panel>
        <Panel title="Aktivitas terakhir">{logs.map((x) => <div key={x.id} className="item"><b>{x.detail}</b><small>{fdt(x.created_at)}</small></div>)}{!logs.length && <Empty>Belum ada aktivitas.</Empty>}</Panel>
      </div>
    </div>
  </>;
}
