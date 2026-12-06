import { q } from '@/lib/db';
import { guard } from '@/lib/permissions';
import { decideStudent } from '@/lib/actions/student';
import { Form, Field, Check, Flash, Panel, PageHead, Badge, Empty } from '@/components/ui';
import { fdt } from '@/lib/format';

export default async function P({ searchParams }) {
  await guard('super_admin', 'admin_event');
  const l = await q(`SELECT v.*, u.name, u.email FROM student_verifications v JOIN users u ON u.id=v.user_id
    ORDER BY (v.status='pending') DESC, v.updated_at DESC`), back = '/app/students';
  return <><PageHead title="Verifikasi mahasiswa Unhas" /><Flash sp={await searchParams} />
    <p>Cocokkan nama dan NIM dengan foto KTM. Saat disetujui, tagihan peserta yang belum lunas otomatis memakai harga mahasiswa.</p>
    {l.map((v) => <Panel key={v.id} title={`${v.name} (${v.nim})`} aside={<Badge s={v.status} />}>
      <p>{v.email}, diajukan {fdt(v.updated_at)}{v.note && <>. Catatan: {v.note}</>}</p>
      {v.ktm_file_id ? <a href={`/files/${v.ktm_file_id}?view=1`} target="_blank" rel="noreferrer"><img src={`/files/${v.ktm_file_id}?view=1`} alt={`KTM ${v.name}`} style={{ maxWidth: 340, width: '100%', borderRadius: 12, border: '2px solid #1d1d1d' }} /></a> : <p className="flash err">File KTM tidak tersedia.</p>}
      {v.status === 'pending' && <div className="actions">
        <Form action={decideStudent} back={back} hidden={{ id: v.id, decision: 'approved' }} className="inline"><button className="btn mint">Setujui</button></Form>
        <Form action={decideStudent} back={back} hidden={{ id: v.id, decision: 'rejected' }} className="inline"><Field label="Alasan penolakan" name="note" required /><button className="btn small danger">Tolak</button></Form>
      </div>}
      {v.status === 'approved' && <Form action={decideStudent} back={back} hidden={{ id: v.id, decision: 'revoked' }} className="inline"><Field label="Alasan pencabutan" name="note" required /><button className="btn small danger">Cabut status</button></Form>}
    </Panel>)}
    {!l.length && <Empty>Belum ada pengajuan.</Empty>}</>;
}
