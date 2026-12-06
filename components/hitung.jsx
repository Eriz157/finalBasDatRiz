'use client';
import { useEffect, useState } from 'react';
export default function Hitung({ to }) {
  const [now, setNow] = useState(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const s = now === null ? null : Math.max(0, Math.floor((new Date(to) - now) / 1000));
  const part = [['hari', 86400, 1e9], ['jam', 3600, 24], ['menit', 60, 60], ['detik', 1, 60]];
  return <div className="hitung" role="timer">{part.map(([l, d, m]) => <span key={l}><b>{s === null ? '··' : String(Math.floor(s / d) % m).padStart(2, '0')}</b>{l}</span>)}</div>;
}
