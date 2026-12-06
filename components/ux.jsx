'use client';
import { Jejak } from './kembali';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';

// Umpan balik: tombol sibuk saat mengirim, toast hasil, konfeti saat sukses.
function Toast() {
  const sp = useSearchParams(), path = usePathname();
  const [msg, setMsg] = useState(null);
  const ok = sp.get('ok'), err = sp.get('err');
  useEffect(() => {
    document.querySelectorAll('[aria-busy=true]').forEach((b) => b.removeAttribute('aria-busy'));
    if (!ok && !err) return;
    setMsg({ text: ok ?? err, bad: !ok });
    const u = new URL(window.location.href); u.searchParams.delete('ok'); u.searchParams.delete('err');
    window.history.replaceState(null, '', u.pathname + u.search + u.hash); // pesan tidak muncul lagi saat refresh
  }, [ok, err, path]);
  useEffect(() => { if (!msg || msg.bad) return; const t = setTimeout(() => setMsg(null), 6000); return () => clearTimeout(t); }, [msg]);
  if (!msg) return null;
  return <div className={`toast ${msg.bad ? 'bad' : ''}`} role={msg.bad ? 'alert' : 'status'}>
    {!msg.bad && <span className="pesta" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</span>}
    <b aria-hidden="true">{msg.bad ? '!' : '✓'}</b><p>{msg.text}</p><button type="button" onClick={() => setMsg(null)} aria-label="Tutup pesan">✕</button></div>;
}

// Lompat cepat: Ctrl+K atau tombol "/"
function Lompat({ items }) {
  const router = useRouter(), dlg = useRef(null);
  const [q, setQ] = useState(''), [n, setN] = useState(0);
  const found = useMemo(() => {
    const list = items.filter(([, l]) => l.toLowerCase().includes(q.toLowerCase()));
    return q.trim() ? [...list, [`/app/search?q=${encodeURIComponent(q.trim())}`, `Cari "${q.trim()}" di semua data`]] : list;
  }, [items, q]);
  const open = () => { setQ(''); setN(0); dlg.current?.showModal(); };
  useEffect(() => {
    const key = (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) { e.preventDefault(); open(); }
    };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, []);
  const pick = (href) => { dlg.current.close(); router.push(href); };
  return <>
    <button type="button" className="lompatbtn noprint" onClick={open}>Lompat ke… <kbd>Ctrl K</kbd></button>
    <dialog ref={dlg} className="lompat" onClick={(e) => e.target === dlg.current && dlg.current.close()}>
      <input value={q} placeholder="Mau ke mana?" aria-label="Mau ke mana?" autoFocus onChange={(e) => { setQ(e.target.value); setN(0); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setN((n + 1) % Math.max(1, found.length)); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setN((n - 1 + found.length) % Math.max(1, found.length)); }
          if (e.key === 'Enter' && found[n]) { e.preventDefault(); pick(found[n][0]); }
        }} />
      <ul>{found.map(([h, l], i) => <li key={h}><button type="button" className={i === n ? 'on' : ''} onClick={() => pick(h)}>{l}</button></li>)}</ul>
    </dialog>
  </>;
}

export function Umpan() {
  const [top, setTop] = useState(false);
  useEffect(() => {
    const submit = (e) => { const b = e.submitter; if (b) setTimeout(() => { b.setAttribute('aria-busy', 'true'); setTimeout(() => b.removeAttribute('aria-busy'), 8000); }, 0); };
    const scroll = () => setTop(window.scrollY > 700);
    document.addEventListener('submit', submit); window.addEventListener('scroll', scroll, { passive: true });
    return () => { document.removeEventListener('submit', submit); window.removeEventListener('scroll', scroll); };
  }, []);
  return <><Jejak /><Suspense><Toast /></Suspense>{top && <button type="button" className="keatas noprint" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Kembali ke atas">↑</button>}</>;
}
export default Lompat;
