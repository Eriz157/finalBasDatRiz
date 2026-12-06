'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

const NAMA = { app: 'Dashboard', events: 'Event', tasks: 'Tugas', team: 'Tim', users: 'Pengguna', registrations: 'Pendaftaran', tickets: 'Tiket', certificates: 'Sertifikat', admin: 'Admin', roles: 'Role', categories: 'Kategori', speakers: 'Pemateri', student: 'Status mahasiswa', students: 'Verifikasi mahasiswa', analytics: 'Analitik', audit: 'Audit', settings: 'Konfigurasi', search: 'Cari', notifications: 'Notifikasi', profile: 'Profil', activity: 'Riwayat', security: 'Keamanan', preferences: 'Preferensi', help: 'Bantuan', new: 'Baru', denied: 'Akses ditolak' };

const baca = () => { try { return JSON.parse(sessionStorage.getItem('jejak') || '[]'); } catch { return []; } };

// Dipasang sekali di seluruh situs: mencatat urutan halaman yang dibuka.
export function Jejak() {
  const path = usePathname();
  useEffect(() => {
    const s = baca(), i = s.lastIndexOf(path);
    try { sessionStorage.setItem('jejak', JSON.stringify(i >= 0 ? s.slice(0, i + 1) : [...s, path].slice(-30))); } catch {}
  }, [path]);
  return null;
}
// Kembali ke halaman yang tadi dibuka; kalau datang dari luar, naik ke halaman induk.
function useBack(fallback) {
  const router = useRouter(), path = usePathname();
  return () => {
    const s = baca(), i = s.lastIndexOf(path);
    const prev = i > 0 ? s[i - 1] : null;
    router.push(prev && !/^\/(login|register)/.test(prev) ? prev : fallback);
  };
}

export default function Kembali({ href, label }) {
  const go = useBack(href);
  return <div className="jalur noprint"><button type="button" className="btn yellow small kembali" onClick={go}><span aria-hidden="true">←</span> Kembali</button><Link href={href}>{label}</Link></div>;
}

export function Jalur() {
  const path = usePathname();
  const seg = path.split('/').filter(Boolean);
  // segmen tanpa halaman sendiri tidak dijadikan tautan
  const crumbs = seg.map((s, i) => ({ href: '/' + seg.slice(0, i + 1).join('/'), name: /^\d+$/.test(s) ? 'Detail' : NAMA[s] ?? s, raw: s })).filter((c) => !['admin', 'tickets'].includes(c.raw));
  const parent = path.startsWith('/app/tickets') ? '/app/registrations' : crumbs.at(-2)?.href ?? '/app';
  const go = useBack(parent);
  if (path === '/app') return null;
  return <div className="jalur noprint">
    <button type="button" className="btn yellow small kembali" onClick={go}><span aria-hidden="true">←</span> Kembali</button>
    <nav aria-label="Jejak halaman"><ol>{crumbs.map((c, i) => <li key={c.href}>{i === crumbs.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.href}>{c.name}</Link>}</li>)}</ol></nav>
  </div>;
}
