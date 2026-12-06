import Link from 'next/link';
import { demoEnabled } from '@/lib/demo';
import { getUser } from '@/lib/auth';
export async function TopNav() {
  const u = await getUser();
  return (
    <nav className="topnav">
      <Link href="/" className="logo">SerunyaKampus</Link>
      <div><Link href="/events">Jelajahi event</Link><Link href="/#pemateri">Pemateri</Link><Link href="/#program">Program</Link>{demoEnabled() && <Link href="/#demo">Coba demo</Link>}
        <Link href={u ? '/app' : '/login'} className="btn small yellow">{u ? 'Dashboard' : 'Masuk'}</Link></div>
    </nav>
  );
}
export const Ribbon = ({ words, className = '' }) => (
  <div className={`ribbon ${className}`} aria-hidden="true"><div>{[0, 1].map((k) => <span key={k}>{Array.from({ length: 3 }).flatMap((_, i) => words.map((w, j) => <b key={`${i}-${j}`}>{w} <i>✦</i></b>))}</span>)}</div></div>
);
export function Footer({ name = 'SerunyaKampus' }) {
  return <footer className="footbar"><strong>{name}</strong><div className="flinks"><Link href="/events">Jelajahi event</Link><Link href="/#pemateri">Pemateri</Link><Link href="/#program">Program</Link></div>
    <div className="socials"><Link href="/login" aria-label="Masuk">☺</Link><Link href="/register" aria-label="Buat akun">✚</Link></div><Link href="/events" className="btn white">Cari tiket</Link></footer>;
}
