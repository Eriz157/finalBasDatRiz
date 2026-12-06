import Link from 'next/link';
import { q, one } from '@/lib/db';
import { guard } from '@/lib/permissions';
import { submitStudent } from '@/lib/actions/student';
import { Form, Field, Flash, Panel, PageHead, Badge, Empty } from '@/components/ui';
import { rupiah, fdt, range } from '@/lib/format';

const INFO = {
  approved: 'Terverifikasi. Harga mahasiswa Unhas berlaku otomatis di event yang menyediakannya.',
  pending: 'KTM sedang ditinjau panitia. Kamu tetap bisa mendaftar event, tagihan menyesuaikan setelah disetujui.',
  rejected: 'Pengajuan ditolak. Perbaiki sesuai alasan di bawah, lalu kirim ulang.',
  revoked: 'Status dicabut. Kirim ulang KTM bila ingin mengajukan lagi.',
};
export default async function P({ searchParams }) {
  const u = await guard('peserta');
  const v = await one('SELECT * FROM student_verifications WHERE user_id=$1', [u.id]);
  const evs = await q("SELECT slug,title,price,student_price,starts_at,ends_at FROM events WHERE status='published' AND ends_at>now() AND student_price IS NOT NULL AND student_price<price ORDER BY starts_at");
  const back = '/app/student', form = !v || ['rejected', 'revoked'].includes(v.status);
  return <><PageHead title="Status mahasiswa Unhas" /><Flash sp={await searchParams} />
    <Panel title="Verifikasi KTM" aside={<Badge s={v?.status ?? 'none'} />}>
      <p>{v ? INFO[v.status] : 'Mahasiswa Universitas Hasanuddin cukup mengunggah foto KTM aktif untuk mendapat harga khusus di event berbayar. Peserta umum dan mahasiswa kampus lain tetap membayar harga normal.'}</p>
      {v && <p>NIM <b>{v.nim}</b>, diajukan {fdt(v.updated_at)}.</p>}
      {v?.note && <p className="flash err">Catatan panitia: {v.note}</p>}
      {form && <Form action={submitStudent} back={back} className="grid2">
        <Field label="NIM" name="nim" defaultValue={v?.nim ?? ''} placeholder="Contoh: H071231001" required />
        <Field label="Foto KTM (PNG/JPG/WebP, maks. 2 MB)" name="ktm" type="file" accept="image/png,image/jpeg,image/webp" required />
        <div><button className="btn pink">Kirim untuk diverifikasi</button></div>
      </Form>}
      <p className="note">Foto KTM hanya bisa dilihat olehmu dan panitia yang meninjau. Verifikasi dilakukan manual oleh panitia.</p>
    </Panel>
    <Panel title="Event dengan harga mahasiswa">
      {evs.map((e) => <p key={e.slug}><Link href={`/events/${e.slug}`}><b>{e.title}</b></Link>, {range(e.starts_at, e.ends_at)}: <s>{rupiah(e.price)}</s> <b>{rupiah(e.student_price)}</b></p>)}
      {!evs.length && <Empty>Belum ada event berbayar dengan harga mahasiswa.</Empty>}
    </Panel></>;
}
