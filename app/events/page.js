import Link from 'next/link';
import { q } from '@/lib/db';
import Kembali from '@/components/kembali';
import { TopNav, Footer } from '@/components/public';
import { Balon, Spark } from '@/components/art';
import { Empty } from '@/components/ui';
import * as R from '@/lib/rules';
import { range, rupiah } from '@/lib/format';

export default async function Events({ searchParams }) {
  const { q: s = '', c = '' } = await searchParams;
  const cats = await q('SELECT * FROM categories ORDER BY name');
  const list = await q(`SELECT e.*, c.name category, c.color,
    (SELECT count(*)::int FROM registrations r WHERE r.event_id=e.id AND status IN ('confirmed','pending','awaiting_payment')) taken
    FROM events e LEFT JOIN categories c ON c.id=e.category_id
    WHERE status IN ('published','finished') AND (e.title ILIKE $1 OR e.description ILIKE $1 OR e.location ILIKE $1) AND ($2=0 OR e.category_id=$2)
    ORDER BY status DESC, starts_at`, [`%${String(s).slice(0, 80)}%`, Number(c) || 0]);
  return (
    <div className="poster"><div className="sheet">
      <TopNav /><Kembali href="/" label="Beranda" />
      <div className="listhead"><h1 className="title">Jelajahi event</h1><Balon className="mini float" color="#ff6fae" /><Spark className="mini2 twinkle" /></div>
      <form className="searchbar"><input name="q" defaultValue={s} placeholder="Cari judul, tempat, atau topik" aria-label="Cari event" />
        <select name="c" defaultValue={c} aria-label="Kategori"><option value="">Semua kategori</option>{cats.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
        <button className="btn yellow">Cari</button></form>
      <div className="cards">
        {list.map((e) => (
          <Link key={e.id} href={`/events/${e.slug}`} className="ecard">
            <div className="ecover" style={{ background: e.color }}><span>{e.category}</span><b>{e.title}</b></div>
            <p>{e.tagline}</p><small>{range(e.starts_at, e.ends_at)}</small><small>{e.location}</small>
            <footer><strong>{rupiah(e.price)}{R.hasStudentPrice(e) && <small className="mhstag">Mhs Unhas {rupiah(e.student_price)}</small>}</strong><span>{e.status === 'finished' ? 'Sudah selesai' : `Sisa ${Math.max(0, e.capacity - e.taken)} kursi`}</span></footer>
          </Link>
        ))}
      </div>
      {!list.length && <Empty>Tidak ada event yang cocok. Coba kata kunci lain.</Empty>}
      <Footer />
    </div></div>
  );
}
