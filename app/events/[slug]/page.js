import Link from 'next/link';
import { notFound } from 'next/navigation';
import { q, one } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { has, getEvent } from '@/lib/permissions';
import { registerEvent } from '@/lib/actions/events';
import Kembali from '@/components/kembali';
import { TopNav, Footer } from '@/components/public';
import { Avatar, Spark, Tiko } from '@/components/art';
import { Form, Field, Flash, Meter, Badge, Empty } from '@/components/ui';
import * as R from '@/lib/rules';
import { range, rupiah, fdt, ftime, fdate } from '@/lib/format';

export default async function Detail({ params, searchParams }) {
  const { slug } = await params, sp = await searchParams;
  const found = await one("SELECT id FROM events WHERE slug=$1 AND status<>'draft'", [slug]);
  if (!found) notFound();
  const e = await getEvent(found.id), u = await getUser();
  const sv = u ? await one('SELECT status FROM student_verifications WHERE user_id=$1', [u.id]) : null;
  const program = await q('SELECT * FROM sessions_program WHERE event_id=$1 ORDER BY starts_at', [e.id]);
  const speakers = await q('SELECT s.id,s.name,s.photo,s.expertise,s.affiliation,p.title FROM event_speakers es JOIN speakers s ON s.id=es.speaker_id LEFT JOIN sessions_program p ON p.id=es.session_id WHERE es.event_id=$1 ORDER BY p.starts_at NULLS LAST, s.name', [e.id]);
  const news = await q("SELECT * FROM announcements WHERE event_id=$1 AND audience='public' ORDER BY created_at DESC", [e.id]);
  const reviews = await q('SELECT r.*,u.name FROM reviews r JOIN users u ON u.id=r.user_id WHERE event_id=$1 ORDER BY created_at DESC', [e.id]);
  const mine = u && await one('SELECT status FROM registrations WHERE event_id=$1 AND user_id=$2', [e.id, u.id]);
  const open = e.status === 'published' && new Date(e.reg_deadline) > new Date() && new Date(e.ends_at) > new Date() && e.taken < e.capacity;
  const back = `/events/${slug}`;
  return (
    <div className="poster"><div className="sheet">
      <TopNav /><Kembali href="/events" label="Semua event" /><Flash sp={sp} />
      {e.status === 'cancelled' && <p className="flash err">Event ini dibatalkan oleh penyelenggara.</p>}
      <header className="detailhero" style={{ background: e.color }}><Spark className="d s1 twinkle" /><p className="datepill">{range(e.starts_at, e.ends_at)}</p><h1>{e.title}</h1><p>{e.tagline}</p><Tiko className="d tiko bob" /></header>
      <div className="split">
        <div>
          <section className="panel"><h2>Tentang event</h2><p>{e.description}</p><p><b>Tempat:</b> {e.location}<br /><b>Kategori:</b> {e.category}</p></section>
          <section className="panel yellowp"><h2>Jadwal</h2>{program.length ? <ol className="rows">{program.map((p) => <li key={p.id}><time>{fdate(p.starts_at)}, {ftime(p.starts_at)}</time><b>{p.title}</b><span>{p.room}</span></li>)}</ol> : <Empty>Jadwal segera diumumkan.</Empty>}</section>
          {speakers.length > 0 && <section className="panel"><h2>Pemateri</h2><small>Data demo: nama dan foto hanya contoh, bukan pengisi acara sebenarnya.</small><div className="people">{speakers.map((s) => <div key={s.id}><Avatar id={s.id} photo={s.photo} name={s.name} size={64} /><b>{s.name}</b><span>{s.expertise}</span>{s.affiliation && <small>{s.affiliation}</small>}{s.title && <small>{s.title}</small>}</div>)}</div></section>}
          {news.length > 0 && <section className="panel"><h2>Pengumuman</h2>{news.map((n) => <article key={n.id} className="item"><b>{n.title}</b><p>{n.body}</p><small>{fdt(n.created_at)}</small></article>)}</section>}
          <section className="panel"><h2>Ulasan peserta</h2>{reviews.length ? reviews.map((r) => <article key={r.user_id} className="item"><b>{r.name} <span className="stars">{'★'.repeat(r.rating)}</span></b><p>{r.comment}</p></article>) : <Empty>Belum ada ulasan.</Empty>}</section>
        </div>
        <aside className="ticket sticky">
          <h3>Pendaftaran</h3>
          <p className="price"><span>Harga tiket</span><strong>{rupiah(e.price)}</strong></p>
          {R.hasStudentPrice(e) && <div className="mhs"><b>Mahasiswa Universitas Hasanuddin: {rupiah(e.student_price)}</b>
            {!u ? <span>Masuk, lalu verifikasi KTM-mu untuk mendapatkan harga ini.</span>
              : sv?.status === 'approved' ? <span>KTM terverifikasi. Harga ini otomatis berlaku untukmu.</span>
              : sv?.status === 'pending' ? <span>KTM sedang ditinjau. Kamu bisa mendaftar sekarang, tagihan menyesuaikan setelah disetujui.</span>
              : <span>Unggah KTM aktif untuk verifikasi. <Link href="/app/student">Verifikasi sekarang</Link></span>}
            <small>Peserta umum dan mahasiswa kampus lain tetap membayar harga normal.</small></div>}
          <Meter value={e.taken} max={e.capacity} /><p>{e.taken} dari {e.capacity} kursi terisi</p><p>Ditutup {fdt(e.reg_deadline)}</p>
          {mine && mine.status !== 'cancelled' ? <><p>Status kamu: <Badge s={mine.status} /></p><Link className="btn wide" href="/app/registrations">Lihat pendaftaran</Link></>
            : !open ? <p className="flash err">Pendaftaran tidak tersedia.</p>
            : !u ? <Link className="btn pink wide" href="/login">Masuk untuk mendaftar</Link>
            : !has(u, 'registration', 'create') ? <p>Role <b>{u.role.name}</b> tidak bisa mendaftar. Ganti ke role Peserta di dashboard.</p>
            : <Form action={registerEvent} back={back} hidden={{ event_id: e.id }}><Field label="Catatan untuk panitia (opsional)" name="note" maxLength={300} /><button className="btn pink wide">Daftar sekarang</button></Form>}
        </aside>
      </div>
      <Footer />
    </div></div>
  );
}
