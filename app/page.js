import Link from 'next/link';
import { q, one } from '@/lib/db';
import { TopNav, Ribbon, Footer } from '@/components/public';
import { Tiko, Toa, Balon, Spark, Squiggle, Roket, Kamera, Bulbi, Buku, Gim, Mik, Pesawat, Nada, Awan, Gelembung, Portal, Torn, Potret } from '@/components/art';
import Roda from '@/components/roda';
import Hitung from '@/components/hitung';
import Panggung from '@/components/parallax';
import DemoButtons from '@/components/demo';
import { demoEnabled } from '@/lib/demo';
import * as R from '@/lib/rules';
import { fdate, fshort, ftime, dayKey, rupiah, range } from '@/lib/format';

export default async function Home() {
  const main = await one(`SELECT * FROM events WHERE status='published' ORDER BY featured DESC, starts_at LIMIT 1`);
  const others = await q(`SELECT e.*, c.name category, c.color FROM events e LEFT JOIN categories c ON c.id=e.category_id WHERE status='published' AND e.id<>$1 AND ends_at>now() ORDER BY starts_at LIMIT 3`, [main?.id ?? 0]);
  const speakers = main ? await q(`SELECT sp.id,sp.name,sp.photo,sp.expertise,s.title FROM event_speakers es JOIN speakers sp ON sp.id=es.speaker_id LEFT JOIN sessions_program s ON s.id=es.session_id
    WHERE es.event_id=$1 ORDER BY s.starts_at NULLS LAST, sp.name`, [main.id]) : [];
  const program = main ? await q('SELECT * FROM sessions_program WHERE event_id=$1 ORDER BY starts_at', [main.id]) : [];
  const wheel = (await q(`SELECT e.slug,e.title,e.location,e.starts_at,e.ends_at,e.price,c.name category,c.color FROM events e LEFT JOIN categories c ON c.id=e.category_id WHERE status='published' AND ends_at>now() ORDER BY featured DESC, starts_at LIMIT 8`))
    .map((e) => ({ slug: e.slug, title: e.title, location: e.location, category: e.category ?? 'Event', color: e.color ?? '#3db2ff', when: range(e.starts_at, e.ends_at), price: rupiah(e.price) }));
  const days = Object.entries(program.reduce((m, p) => ((m[dayKey(p.starts_at)] ??= []).push(p), m), {}));
  const tickets = [main, ...others].filter(Boolean).slice(0, 3);
  const site = (await one("SELECT value FROM settings WHERE key='site_name'"))?.value;
  if (!main) return <div className="poster"><div className="sheet"><TopNav /><p className="note">Belum ada event yang dipublikasikan.</p></div></div>;
  const [star, ...rest] = speakers;
  return (
    <div className="poster">
      <div className="sheet">
        <TopNav />
        <header className="hero">
          <Panggung className="stage">
            <Portal className="portal" />
            <div className="stk k-roket"><Roket className="float" /></div>
            <div className="stk k-kamera"><Kamera className="bob" /></div>
            <div className="stk k-tiko"><Tiko className="bob" /></div>
            <div className="stk k-toa"><Toa className="float" /></div>
            <div className="stk k-gim"><Gim className="bob" /></div>
            <div className="stk k-buku"><Buku className="float" /></div>
            <div className="stk k-mik"><Mik className="float" /></div>
            <div className="stk k-pesawat"><Pesawat className="bob" /></div>
            <div className="stk k-balon"><Balon className="float" color="#ff6fae" /></div>
            <div className="stk k-nada"><Nada className="bob" /></div>
            <div className="stk k-nada2"><Nada className="float" color="#ffe27a" /></div>
            <div className="stk k-awan"><Awan /></div><div className="stk k-awan2"><Awan color="#c9a7ff" /></div>
            <div className="stk k-s1"><Spark className="twinkle" /></div><div className="stk k-s2"><Spark className="twinkle" color="#fff" /></div><div className="stk k-s3"><Spark className="twinkle" color="#ff6fae" /></div>
            <div className="stk k-g1"><Gelembung className="float" /></div><div className="stk k-g2"><Gelembung className="bob" /></div>
            <div className="stk k-sq"><Squiggle color="#ffe27a" /></div>
            <div className="marquee-title">
              <Hitung to={new Date(main.starts_at).toISOString()} />
              <p className="bubbledate">{range(main.starts_at, main.ends_at)}</p>
              <div className="window">
                <div className="winbar"><i /><i /><i /><span>{dayKey(main.starts_at).slice(0, 4)}</span></div>
                <h1 className={main.title.length > 24 ? 'long' : ''}>{main.title}</h1>
                <p className="tag">{main.tagline}</p>
              </div>
              <span className="subpill">{main.location}</span>
            </div>
          </Panggung>
          <aside className="sidenote"><span className="aster">✱</span><p>{main.description}</p><Bulbi className="bulbi bob" /></aside>
        </header>
        <Link href={`/events/${main.slug}`} className="bigcta">Ambil tiket {main.price ? rupiah(main.price) : 'gratis'} <span aria-hidden="true">⟶</span></Link>
      </div>

      <Ribbon words={['Datang penasaran', 'Pulang punya teman', 'Semua boleh ikut']} className="tilt" />

      {wheel.length > 2 && <section className="rodawrap" aria-label="Event yang sedang dibuka"><h2 className="title">Putar, lalu pilih</h2><Roda items={wheel} /></section>}

      <div className="sheet">
        <section className="intro">
          <p><strong>SerunyaKampus</strong> menyatukan seluruh urusan event: dari ide pertama, pembagian tugas panitia, pendaftaran, absensi, sampai sertifikat di tanganmu.</p>
          <div className="trio">
            {[['Peserta', Gim, 'Temukan event, daftar, simpan tiket digital, absen, lalu unduh sertifikat.', '#ff8fc0'], ['Panitia', Toa, 'Terima tugas per divisi, perbarui progres, ikut rapat, dan kirim hasil kerja.', '#a99bff'], ['Admin Event', Mik, 'Buat event, atur jadwal dan pemateri, kelola pendaftaran, lalu terbitkan sertifikat.', '#55c4ff']].map(([t, Art, d, c]) => (
              <article key={t}><h3 className="pill">{t}</h3><div className="tile" style={{ '--c': c }}><Spark className="d ts twinkle" color="#fff" /><Art className="tileart" /><p>{d}</p></div></article>
            ))}
          </div>
        </section>

        <section id="pemateri" className="speakers">
          <div className="sphead">
            <div className="sptitle"><h2 className="title">Pemateri</h2><Pesawat className="spplane bob" /></div>
            <Spark className="d twinkle spk" color="#fff" />
            {star && <figure className="pcard star"><i className="tape" /><Potret id={star.id + 1} photo={star.photo} name={star.name} wide /><b>{star.name}</b><figcaption>{star.title}</figcaption></figure>}
          </div>
          <div className="quad">{rest.slice(0, 4).map((s, i) => <figure className="pcard" key={s.id}>{i === 0 && <i className="tape low" />}<Potret id={s.id} photo={s.photo} name={s.name} /><b>{s.name}</b><figcaption>{s.expertise}</figcaption></figure>)}</div>
          <p className="disclaimer">Data demo: nama, gelar, dan foto hanya contoh. Orang yang ditampilkan bukan pengisi acara ini dan tidak berafiliasi dengannya.</p>
        </section>
      </div>

      <section id="program" className="torn">
        <Torn />
        <div className="paper"><div className="sheet">
          <span className="hole" /><Squiggle className="d squig" color="#ff6fae" />
          <h2 className="title">Program acara</h2>
          <div className="days">
            {days.map(([k, list]) => <div key={k}><h3 className="daypill">{fdate(list[0].starts_at)}</h3>
              <ol>{list.map((p) => <li key={p.id}><time>{ftime(p.starts_at)} – {ftime(p.ends_at)}</time><div><b>{p.title}</b><span>{p.room}</span></div></li>)}</ol></div>)}
          </div>
          <span className="aster big">✱</span>
          <Buku className="d progbuku float" />
        </div></div>
        <Torn flip />
      </section>

      <div className="sheet">
        <div className="lonewrap"><h2 className="title lone">Setelah ini, ke mana?</h2><Roket className="lonerocket float" /></div>
        <div className="board">
          <Spark className="d b1 twinkle" /><Spark className="d b2 twinkle" color="#ff6fae" />
          {others.map((e, i) => (
            <Link href={`/events/${e.slug}`} key={e.id} className={`polaroid p${i}`} style={{ background: e.color }}>
              <i className="tape" /><span className="pname">{e.category}</span>
              <div className="pface">{(() => { const A = [Kamera, Buku, Gim][i % 3]; return <A />; })()}</div>
              <span className="pcap"><b>{e.title}</b>{fshort(e.starts_at)}, {e.location}</span>
            </Link>
          ))}
        </div>
      </div>

      {demoEnabled() && <div className="sheet"><section id="demo" className="demosection"><Kamera className="d democam bob" /><h2 className="title">Coba jadi siapa saja</h2><p>Pilih satu peran, langsung masuk tanpa mengetik apa pun.</p><DemoButtons back="/" /></section></div>}

      <Ribbon words={['TIKET', 'TIKET', 'TIKET']} className="flat" />

      <div className="sheet">
        <div className="tickets">
          {tickets.map((e, i) => (
            <article key={e.id} className="ticket">
              <span className="corner">{['➚', '●', '✱'][i]}</span>
              <h3>{e.title}</h3>
              <ul><li>{range(e.starts_at, e.ends_at)}</li><li>{e.location}</li><li>Tiket digital dengan kode QR</li></ul>
              <p className="price"><span>Harga tiket</span><strong>{rupiah(e.price)}</strong>{R.hasStudentPrice(e) && <small className="mhstag">Mahasiswa Unhas: {rupiah(e.student_price)}</small>}</p>
              <Link className="btn pink wide" href={`/events/${e.slug}`}>Daftar</Link>
            </article>
          ))}
        </div>
        <p className="deadline">Pendaftaran {main.title} ditutup {fdate(main.reg_deadline)}</p>
        <Footer name={site} />
      </div>
    </div>
  );
}
