import Link from 'next/link';
import { q } from '@/lib/db';
import { guard } from '@/lib/permissions';
import { PageHead, Empty } from '@/components/ui';
import { fdate } from '@/lib/format';
export default async function P() {
  const u = await guard('peserta');
  const l = await q('SELECT c.*,e.title FROM certificates c JOIN events e ON e.id=event_id WHERE user_id=$1 AND kind=$2 ORDER BY issued_at DESC', [u.id, 'peserta']);
  return <><PageHead title="Sertifikat" /><div className="cards">{l.map((c) => <Link key={c.id} href={`/certificate/${c.code}`} className="ecard"><div className="ecover" style={{ background: '#ffe27a' }}><span>Sertifikat {c.kind}</span><b>{c.title}</b></div><small>Terbit {fdate(c.issued_at)}</small><footer><strong>Buka & unduh</strong></footer></Link>)}</div>{!l.length && <Empty>Sertifikat muncul setelah kamu hadir dan panitia menerbitkannya.</Empty>}</>;
}
