'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

// Panggung putar 3D: seret, tombol panah, atau keyboard.
export default function Roda({ items }) {
  const n = items.length;
  const [at, setAt] = useState(0), [drag, setDrag] = useState(0), [hold, setHold] = useState(false);
  const start = useRef(null), moved = useRef(false);
  const front = ((at % n) + n) % n;
  useEffect(() => {
    if (hold || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setAt((a) => a + 1), 4200); return () => clearInterval(t);
  }, [hold]);
  const end = () => { if (start.current === null) return; setAt((a) => a - Math.round(drag)); setDrag(0); start.current = null; setHold(false); };
  // jarak melingkar tiap poster dari posisi tengah
  const offset = (i) => { const d = ((((i - at + drag) % n) + n) % n); return d > n / 2 ? d - n : d; };
  return <div className="roda" onPointerEnter={() => setHold(true)} onPointerLeave={() => { end(); setHold(false); }} onFocus={() => setHold(true)}
    onKeyDown={(e) => { if (e.key === 'ArrowRight') setAt(at + 1); if (e.key === 'ArrowLeft') setAt(at - 1); }}>
    <div className="rodaview" onPointerDown={(e) => { start.current = e.clientX; moved.current = false; setHold(true); }}
      onPointerMove={(e) => { if (start.current === null) return; const d = e.clientX - start.current; if (Math.abs(d) > 6) moved.current = true; setDrag(d / 180); }}
      onPointerUp={end} onPointerCancel={end}>
      <div className={`rodaring ${drag ? 'tarik' : ''}`}>
        {items.map((e, i) => { const o = offset(i), far = Math.abs(o); return <Link key={e.slug} href={`/events/${e.slug}`} draggable={false} className={`poster3d ${i === front ? 'depan' : ''}`}
          style={{ '--o': o, '--abs': far, '--c': e.color, zIndex: 100 - Math.round(far * 10), opacity: far > 2.4 ? 0 : 1, pointerEvents: far > 2.4 ? 'none' : undefined }} tabIndex={i === front ? 0 : -1}
          onClick={(ev) => { if (moved.current) ev.preventDefault(); else if (i !== front) { ev.preventDefault(); setAt(at + Math.round(o)); } }}>
          <span>{e.category}</span><b>{e.title}</b><small>{e.when}</small><small>{e.location}</small><em>{e.price}</em>
        </Link>; })}
      </div>
    </div>
    <div className="rodanav"><button type="button" className="btn white" onClick={() => setAt(at - 1)} aria-label="Event sebelumnya">←</button>
      <p aria-live="polite">{items[front].title}</p><button type="button" className="btn white" onClick={() => setAt(at + 1)} aria-label="Event berikutnya">→</button></div>
  </div>;
}
