'use client';
import { useState } from 'react';
// Tiket hologram: miring mengikuti kursor, bisa dibalik.
export default function Tiket3D({ front, back }) {
  const [flip, setFlip] = useState(false);
  const move = (e) => { if (e.pointerType === 'touch') return; const el = e.currentTarget, r = el.getBoundingClientRect(); el.style.setProperty('--x', ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); el.style.setProperty('--y', ((e.clientY - r.top) / r.height - 0.5).toFixed(3)); };
  const rest = (e) => { e.currentTarget.style.setProperty('--x', 0); e.currentTarget.style.setProperty('--y', 0); };
  return <div className="t3d"><div className={`t3dcard ${flip ? 'balik' : ''}`} onPointerMove={move} onPointerLeave={rest}>
    <div className="t3dface" inert={flip}>{front}<i className="holo noprint" /></div><div className="t3dface t3dback" inert={!flip}>{back}</div></div>
    <button type="button" className="btn white noprint" onClick={() => setFlip(!flip)}>{flip ? 'Lihat kode QR' : 'Balik tiket'}</button></div>;
}
