import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { q, one } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { canEvent, inScope, getEvent, has } from '@/lib/permissions';
import * as R from '@/lib/rules';
import * as A from '@/lib/actions/events';
import * as C from '@/lib/actions/committee';
import { Avatar } from '@/components/art';
import EventForm from '@/components/eventform';
import { Form, Field, Check, Flash, Panel, PageHead, Table, Badge, Stats, Bars, Empty } from '@/components/ui';
import { fdt, ftime, fdate, rupiah, range, LABEL } from '@/lib/format';

export default async function P({ params, searchParams }) {
  const u = await requireUser(), { id } = await params, sp = await searchParams;
  const e = await getEvent(id); if (!e) notFound();
  if (u.role.key === 'peserta' || !(await inScope(u, e.id))) redirect('/app/denied');
  const can = (m, a = 'read') => canEvent(u, m, a, e.id);
  const full = ['super_admin', 'admin_event'].includes(u.role.key) || has(u, 'events', 'update');
  const tabs = [['info', 'Informasi', true], ['jadwal', 'Jadwal', true], ['peserta', 'Peserta', await can('registration')], ['panitia', 'Panitia', await can('committee')],
    ['pengumuman', 'Pengumuman', await can('announcement')], ['absensi', 'Absensi', await can('attendance')], ['sertifikat', 'Sertifikat', await can('certificate')], ['pemateri', 'Pemateri', full], ['laporan', 'Statistik & laporan', true]].filter((t) => t[2]);
  const tab = tabs.some((t) => t[0] === sp.tab) ? sp.tab : 'info';
  const back = `/app/events/${e.id}?tab=${tab}`, H = { event_id: e.id };
  let body;

  if (tab === 'info') {
    const edit = await can('events', 'update'), del = await can('events', 'delete');
    const admins = await q('SELECT u.id,u.name FROM event_admins a JOIN users u ON u.id=a.user_id WHERE event_id=$1', [e.id]);
    body = <>{edit ? <Panel title="Ubah informasi"><EventForm e={e} cats={await q('SELECT * FROM categories ORDER BY name')} back={back} /></Panel>
      : <Panel title="Informasi"><p>{e.description}</p><p>{range(e.starts_at, e.ends_at)}<br />{e.location}<br />{e.taken}/{e.capacity} pendaftar, {rupiah(e.price)}{R.hasStudentPrice(e) && <>, mahasiswa Unhas {rupiah(e.student_price)}</>}</p></Panel>}
      <Panel title="Admin penanggung jawab">{admins.map((a) => <div className="item row" key={a.id}><b>{a.name}</b>{u.role.key === 'super_admin' && <Form action={A.setEventAdmin} back={back} hidden={{ ...H, user_id: a.id, remove: 1 }}><button className="btn small">Lepas</button></Form>}</div>)}
        {u.role.key === 'super_admin' && <Form action={A.setEventAdmin} back={back} hidden={H} className="inline"><Field label="Tambah admin" name="user_id" as="select">{(await q("SELECT DISTINCT u.id,u.name FROM users u JOIN user_roles r ON r.user_id=u.id WHERE role_key NOT IN ('super_admin','peserta')")).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Field><button className="btn small">Tugaskan</button></Form>}</Panel>
      {del && <Panel title="Hapus event" tone="dangerbox"><Form action={A.deleteEvent} back={back} hidden={H}><p>Semua pendaftaran, tugas, dan sertifikat event ini ikut terhapus.</p><Field label={`Ketik "${e.title}" untuk konfirmasi`} name="confirm_title" required /><button className="btn danger">Hapus event</button></Form></Panel>}</>;
  }
  if (tab === 'jadwal') {
    const edit = await can('events', 'update');
    const l = await q('SELECT * FROM sessions_program WHERE event_id=$1 ORDER BY starts_at', [e.id]);
    body = <><Panel title="Jadwal kegiatan"><Table head={['Waktu', 'Sesi', 'Ruang', ...(edit ? ['Aksi'] : [])]} rows={l.map((s) => [`${fdate(s.starts_at)}, ${ftime(s.starts_at)} – ${ftime(s.ends_at)}`, s.title, s.room, ...(edit ? [<Form key="d" action={A.deleteProgram} back={back} hidden={{ ...H, id: s.id }} className="inline"><Check name="sure" label="Yakin" /><button className="btn small danger">Hapus</button></Form>] : [])])} /></Panel>
      {edit && <Panel title="Tambah sesi"><Form action={A.addProgram} back={back} hidden={H} className="grid2"><Field label="Judul sesi" name="title" required /><Field label="Ruang" name="room" /><Field label="Mulai" name="starts_at" type="datetime-local" required /><Field label="Selesai" name="ends_at" type="datetime-local" required /><div><button className="btn pink">Tambah sesi</button></div></Form></Panel>}</>;
  }
  if (tab === 'peserta') {
    const manage = await can('registration', 'delete');
    const l = await q('SELECT r.*,u.name,u.email,u.phone FROM registrations r JOIN users u ON u.id=r.user_id WHERE event_id=$1 ORDER BY created_at', [e.id]);
    body = <Panel title={`Peserta (${e.taken}/${e.capacity})`}><Table head={['Nama', 'Kontak', 'Catatan', 'Tagihan', 'Status', 'Bukti', ...(manage ? ['Aksi'] : [])]} rows={l.map((r) => [r.name, `${r.email} ${r.phone}`, r.note || '-', <span key="p">{rupiah(r.amount)}{r.price_type === 'mahasiswa' && <small> · mahasiswa Unhas</small>}</span>, <Badge key="s" s={r.status} />, r.proof_file_id && manage ? <a key="f" href={`/files/${r.proof_file_id}`}>Unduh</a> : '-',
      ...(manage ? [r.status === 'cancelled' || (r.status === 'confirmed' && r.attended_at) ? '-' : <div key="a" className="actions">{r.status !== 'confirmed' && (!(r.amount > 0) || r.proof_file_id) && <Form action={A.decideRegistration} back={back} hidden={{ ...H, id: r.id, decision: 'confirmed' }}><button className="btn small">Setujui</button></Form>}{r.status !== 'rejected' && <Form action={A.decideRegistration} back={back} hidden={{ ...H, id: r.id, decision: 'rejected' }}><button className="btn small yellow">Tolak</button></Form>}</div>] : [])])} /></Panel>;
  }
  if (tab === 'panitia') {
    const add = await can('committee', 'create'), upd = await can('committee', 'update');
    const divs = await q('SELECT * FROM divisions WHERE event_id=$1 ORDER BY name', [e.id]);
    const mem = await q('SELECT m.*,u.name,d.name division FROM event_members m JOIN users u ON u.id=m.user_id LEFT JOIN divisions d ON d.id=m.division_id WHERE m.event_id=$1 ORDER BY u.name', [e.id]);
    const users = add ? await q('SELECT id,name,email FROM users WHERE is_active AND id<>$1 ORDER BY name', [u.id]) : [];
    body = <><Panel title="Anggota panitia"><Table head={['Nama', 'Divisi', ...(upd ? ['Aksi'] : [])]} rows={mem.map((m) => [m.name, m.division ?? '-', ...(upd ? [m.user_id === u.id ? '-' : <Form key="x" action={C.removeMember} back={back} hidden={{ ...H, user_id: m.user_id }} className="inline"><Check name="sure" label="Yakin" /><button className="btn small danger">Keluarkan</button></Form>] : [])])} /></Panel>
      <Panel title="Divisi"><p>{divs.map((d) => <span key={d.id} className="badge">{d.name}</span>)}</p>{add && <Form action={C.addDivision} back={back} hidden={H} className="inline"><Field label="Divisi baru" name="name" required /><button className="btn small">Tambah divisi</button></Form>}</Panel>
      {add && <Panel title="Tambah atau pindahkan anggota"><Form action={C.saveMember} back={back} hidden={H} className="grid2"><Field label="Pengguna" name="user_id" as="select">{users.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.email})</option>)}</Field><Field label="Divisi" name="division_id" as="select"><option value="">Tanpa divisi</option>{divs.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</Field><div><button className="btn pink">Simpan anggota</button></div></Form></Panel>}</>;
  }
  if (tab === 'pengumuman') {
    const add = await can('announcement', 'create'), del = has(u, 'announcement', 'delete');
    const inside = ['super_admin', 'admin_event', 'anggota'].includes(u.role.key);
    const l = await q("SELECT * FROM announcements WHERE event_id=$1 AND (audience='public' OR $2) ORDER BY created_at DESC", [e.id, inside]);
    body = <>{add && <Panel title="Buat pengumuman"><Form action={A.addAnnouncement} back={back} hidden={H}><Field label="Judul" name="title" required /><Field label="Isi" name="body" as="textarea" required /><Field label="Ditujukan untuk" name="audience" as="select" defaultValue="public"><option value="public">Publik dan peserta</option><option value="committee">Panitia saja</option></Field><button className="btn pink">Kirim pengumuman</button></Form></Panel>}
      <Panel title="Pengumuman">{l.map((a) => <article key={a.id} className="item"><b>{a.title}</b> <Badge s={a.audience} /><p>{a.body}</p><small>{fdt(a.created_at)}</small>{del && <Form action={A.deleteAnnouncement} back={back} hidden={{ ...H, id: a.id }} className="inline"><Check name="sure" label="Yakin" /><button className="btn small danger">Hapus</button></Form>}</article>)}{!l.length && <Empty>Belum ada pengumuman.</Empty>}</Panel></>;
  }
  if (tab === 'absensi') {
    const mark = await can('attendance', 'create');
    const l = await q("SELECT r.*,u.name FROM registrations r JOIN users u ON u.id=r.user_id WHERE event_id=$1 AND status='confirmed' ORDER BY u.name", [e.id]);
    body = <>{mark && <Panel title={e.attendance_open ? 'Absensi sedang dibuka' : 'Absensi ditutup'} tone="yellowp"><p>Kode absensi: <strong className="bigcode">{e.attendance_code}</strong></p><Form action={A.toggleAttendance} back={back} hidden={H}><button className="btn">{e.attendance_open ? 'Tutup absensi' : 'Buka absensi'}</button></Form></Panel>}
      <Panel title="Daftar hadir"><Table head={['Nama', 'Tiket', 'Hadir', ...(mark ? ['Aksi'] : [])]} rows={l.map((r) => [r.name, r.ticket_code, r.attended_at ? fdt(r.attended_at) : 'Belum', ...(mark ? [<Form key="m" action={A.markAttendance} back={back} hidden={{ ...H, id: r.id }}><button className="btn small">{r.attended_at ? 'Batalkan' : 'Tandai hadir'}</button></Form>] : [])])} /></Panel></>;
  }
  if (tab === 'sertifikat') {
    const make = await can('certificate', 'create'), del = await can('certificate', 'delete');
    const l = await q('SELECT c.*,u.name FROM certificates c JOIN users u ON u.id=c.user_id WHERE event_id=$1 ORDER BY u.name', [e.id]);
    body = <Panel title="Sertifikat" aside={make && <Form action={A.issueCertificates} back={back} hidden={H}><button className="btn pink">Terbitkan sertifikat</button></Form>}><p>Syarat: event selesai dan peserta tercatat hadir.</p><Table head={['Nama', 'Jenis', 'Kode', ...(del ? ['Aksi'] : [])]} rows={l.map((c) => [c.name, c.kind, <Link key="l" href={`/certificate/${c.code}`}>{c.code}</Link>, ...(del ? [<Form key="d" action={A.revokeCertificate} back={back} hidden={{ ...H, id: c.id }} className="inline"><Check name="sure" label="Yakin" /><button className="btn small danger">Cabut</button></Form>] : [])])} /></Panel>;
  }
  if (tab === 'pemateri') {
    const l = await q('SELECT es.id,s.name,s.expertise,s.affiliation,s.photo,p.title sesi FROM event_speakers es JOIN speakers s ON s.id=es.speaker_id LEFT JOIN sessions_program p ON p.id=es.session_id WHERE es.event_id=$1 ORDER BY p.starts_at NULLS LAST, s.name', [e.id]);
    const pool = await q('SELECT id,name FROM speakers WHERE id NOT IN (SELECT speaker_id FROM event_speakers WHERE event_id=$1) ORDER BY name', [e.id]);
    const ses = await q('SELECT id,title FROM sessions_program WHERE event_id=$1 ORDER BY starts_at', [e.id]);
    const edit = await can('events', 'update');
    const sesi = <Field label="Sesi" name="session_id" as="select"><option value="">Belum ditentukan</option>{ses.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</Field>;
    body = <><Panel title="Pemateri di event ini"><p>Pemateri tampil di halaman event dan beranda. Mereka tidak memiliki akun masuk.{u.role.key === 'super_admin' && <> Kelola semua pemateri di <Link href="/app/admin/speakers">Direktori pemateri</Link>.</>}</p>{l.length ? <Table head={['Foto', 'Nama', 'Keahlian', 'Asal', 'Sesi', ...(edit ? ['Aksi'] : [])]} rows={l.map((i) => [<Avatar key="a" id={i.id} photo={i.photo} name={i.name} size={44} />, i.name, i.expertise || '-', i.affiliation || '-', i.sesi ?? '-', ...(edit ? [<Form key="d" action={A.removeSpeaker} back={back} hidden={{ ...H, id: i.id }} className="inline"><Check name="sure" label="Yakin" /><button className="btn small danger">Hapus</button></Form>] : [])])} /> : <Empty>Belum ada pemateri. Tambahkan di bawah.</Empty>}</Panel>
      {edit && pool.length > 0 && <Panel title="Pilih dari pemateri yang sudah ada"><Form action={A.addSpeaker} back={back} hidden={H} className="grid2"><Field label="Pemateri" name="speaker_id" as="select">{pool.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Field>{sesi}<div><button className="btn pink">Tambahkan</button></div></Form></Panel>}
      {edit && <Panel title="Tambah pemateri dari mana saja"><p>Isi nama dan foto pemateri, termasuk yang dari luar kampus. Tidak perlu akun.</p><Form action={A.addSpeaker} back={back} hidden={H} className="grid2"><Field label="Nama lengkap" name="name" required /><Field label="Keahlian" name="expertise" /><Field label="Asal instansi" name="affiliation" />{sesi}<Field label="Foto (maks. 500 KB)" name="photo" type="file" accept="image/png,image/jpeg,image/webp" /><Field label="Bio singkat" name="bio" as="textarea" /><div><button className="btn pink">Simpan pemateri</button></div></Form></Panel>}</>;
  }
  if (tab === 'laporan') {
    const s = await one(`SELECT count(*) FILTER (WHERE status='confirmed')::int c, count(*) FILTER (WHERE status IN ('pending','awaiting_payment'))::int p, count(attended_at)::int h, COALESCE(sum(amount) FILTER (WHERE status='confirmed'),0)::int rev, count(*) FILTER (WHERE status='confirmed' AND price_type='mahasiswa')::int mhs FROM registrations WHERE event_id=$1`, [e.id]);
    const t = await q('SELECT status l,count(*)::int v FROM tasks WHERE event_id=$1 GROUP BY status', [e.id]);
    const d = await q("SELECT COALESCE(d.name,'Tanpa divisi') l, round(avg(t.progress))::int v FROM tasks t LEFT JOIN divisions d ON d.id=t.division_id WHERE t.event_id=$1 GROUP BY d.name", [e.id]);
    const r = await one('SELECT round(avg(rating),1)::float v, count(*)::int n FROM reviews WHERE event_id=$1', [e.id]);
    body = <><Stats items={[['Terdaftar', s.c], ['Menunggu', s.p], ['Hadir', s.h], [`Rating (${r.n} ulasan)`, r.v ?? '-']]} /><p>Pemasukan terverifikasi: <b>{e.price ? rupiah(s.rev).replace('Gratis', 'Rp0') : 'event gratis'}</b>{s.mhs > 0 && <>, termasuk {s.mhs} peserta berharga mahasiswa Unhas</>}</p>
      <div className="split even"><Panel title="Tugas per status"><Bars data={t.map((x) => [LABEL[x.l], x.v])} /></Panel><Panel title="Laporan divisi: rata-rata progres (%)" tone="yellowp"><Bars data={d.map((x) => [x.l, x.v])} /></Panel></div>
      {(await can('registration')) && <p><a className="btn" href={`/app/events/${e.id}/export`}>Unduh laporan CSV</a></p>}</>;
  }
  return <><PageHead title={e.title} sub={range(e.starts_at, e.ends_at)}><Badge s={e.status} /></PageHead><Flash sp={sp} />
    <div className="tabs">{tabs.map(([k, l]) => <Link key={k} href={`/app/events/${e.id}?tab=${k}`} aria-current={k === tab ? 'page' : undefined}>{l}</Link>)}</div>{body}</>;
}
