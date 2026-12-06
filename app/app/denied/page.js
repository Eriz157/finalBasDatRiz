import Link from 'next/link';
import { Toa } from '@/components/art';
export default function P() { return <div className="panel center"><Toa className="mini" /><h1>Akses ditolak</h1><p>Role aktifmu tidak diizinkan membuka halaman itu.</p><Link className="btn" href="/app">Ke dashboard</Link></div>; }
