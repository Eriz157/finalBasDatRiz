import Link from 'next/link';
import { notFound } from 'next/navigation';
import { one } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { canEvent } from '@/lib/permissions';
import { Spark, Tiko, Balon, Squiggle } from '@/components/art';
import PrintButton from '@/components/print';
import { range, fdate } from '@/lib/format';
export default async function P({ params }) {
  const u = await requireUser(), { code } = await params;
  const c = await one('SELECT c.*,u.name,e.title,e.starts_at,e.ends_at FROM certificates c JOIN users u ON u.id=user_id JOIN events e ON e.id=event_id WHERE code=$1', [code]);
  if (!c) notFound();
  if (c.user_id !== u.id && !(['super_admin', 'admin_event'].includes(u.role.key) && (await canEvent(u, 'certificate', 'read', c.event_id)))) notFound();
  return <main className="certpage"><div className="cert"><Spark className="d s1" /><Spark className="d s2" color="#ff6fae" /><Balon className="d bal" /><Squiggle className="d squig" color="#3db2ff" />
    <h1>Sertifikat Penghargaan</h1><p>diberikan kepada</p><h2>{c.name}</h2><p>sebagai <b>{c.kind === 'pemateri' ? 'Pemateri' : 'Peserta'}</b> pada</p><h3>{c.title}</h3><p>{range(c.starts_at, c.ends_at)}</p><Tiko className="certtiko" /><small>Kode {c.code}, diterbitkan {fdate(c.issued_at)}</small></div>
    <div className="actions noprint"><PrintButton label="Unduh sebagai PDF" /><Link className="btn white" href="/app">Kembali</Link></div></main>;
}
