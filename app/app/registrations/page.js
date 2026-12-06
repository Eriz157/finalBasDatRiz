import Link from 'next/link';
import { q, one } from '@/lib/db';
import { guard } from '@/lib/permissions';
import { updateRegistration, uploadProof, selfAttend, addReview } from '@/lib/actions/events';
import { Form, Field, Check, Flash, Panel, PageHead, Badge, Empty } from '@/components/ui';
import { canUploadProof, canCancel, hasStudentPrice } from '@/lib/rules';
import { range, rupiah, fdt } from '@/lib/format';
export default async function P({ searchParams }) {
  const u = await guard('peserta');
  const l = await q(`SELECT r.*,e.title,e.slug,e.starts_at,e.ends_at,e.price,e.student_price,e.status AS event_status,e.attendance_open,e.id eid,v.rating,v.comment,
    (SELECT title||': '||body FROM announcements a WHERE a.event_id=e.id AND audience='public' ORDER BY created_at DESC LIMIT 1) news
    FROM registrations r JOIN events e ON e.id=r.event_id LEFT JOIN reviews v ON v.event_id=e.id AND v.user_id=r.user_id WHERE r.user_id=$1 ORDER BY e.starts_at DESC`, [u.id]);
  const soon = l.filter((r) => r.status === 'confirmed' && r.event_status === 'published' && new Date(r.starts_at) > new Date()).reverse();
  const back = '/app/registrations';
  const verified = !!(await one("SELECT 1 FROM student_verifications WHERE user_id=$1 AND status='approved'", [u.id]));
  return <><PageHead title="Pendaftaran saya" /><Flash sp={await searchParams} />
    {soon[0] && <Panel title="Pengingat event" tone="yellowp"><p><b>{soon[0].title}</b> berlangsung {Math.max(1, Math.ceil((new Date(soon[0].starts_at) - Date.now()) / 864e5))} hari lagi.</p></Panel>}
    {l.map((r) => <Panel key={r.id} title={r.title} aside={<Badge s={r.status} />}>
      <p><Link href={`/events/${r.slug}`}>{range(r.starts_at, r.ends_at)}</Link>, {rupiah(r.amount)}{r.price_type === 'mahasiswa' && <span className="badge b-approved">Harga mahasiswa Unhas</span>}. Didaftarkan {fdt(r.created_at)}.</p>
      {r.news && <p className="note">{r.news}</p>}
      {!verified && hasStudentPrice(r) && ['awaiting_payment'].includes(r.status) && <p className="note">Mahasiswa Universitas Hasanuddin bayar {rupiah(r.student_price)}. <Link href="/app/student">Verifikasi KTM-mu</Link> dan tagihan ini otomatis menyesuaikan.</p>}
      <div className="actions">{r.status === 'confirmed' && r.event_status !== 'cancelled' && <Link className="btn pink" href={`/app/tickets/${r.id}`}>Buka tiket digital</Link>}{r.attended_at && <span className="badge b-approved">Sudah hadir</span>}</div>
      {r.event_status === 'cancelled' && <p className="flash err">Event ini dibatalkan.</p>}
      {!canUploadProof(r, { price: r.price, status: r.event_status, ends_at: r.ends_at }) && <Form action={uploadProof} back={back} hidden={{ id: r.id }} className="inline"><Field label={`Bukti transfer ${rupiah(r.amount)} (gambar/PDF)`} name="file" type="file" accept="image/*,application/pdf" required /><button className="btn">Kirim bukti</button></Form>}
      {r.status === 'confirmed' && !r.attended_at && r.attendance_open && <Form action={selfAttend} back={back} hidden={{ id: r.id }} className="inline"><Field label="Kode absensi dari panitia" name="code" required /><button className="btn yellow">Absen sekarang</button></Form>}
      {r.attended_at && <details><summary>{r.rating ? `Ulasanmu: ${'★'.repeat(r.rating)}` : 'Beri ulasan'}</summary><Form action={addReview} back={back} hidden={{ event_id: r.eid }}><Field label="Nilai" name="rating" as="select" defaultValue={r.rating ?? 5}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} bintang</option>)}</Field><Field label="Komentar" name="comment" as="textarea" defaultValue={r.comment ?? ''} /><button className="btn">Simpan ulasan</button></Form></details>}
      {!canCancel(r, r) && <details><summary>Ubah atau batalkan</summary><Form action={updateRegistration} back={back} hidden={{ id: r.id }}><Field label="Catatan" name="note" defaultValue={r.note} /><button className="btn small">Simpan catatan</button></Form><Form action={updateRegistration} back={back} hidden={{ id: r.id, cancel: 1 }} className="inline"><Check name="sure" label="Ya, batalkan" /><button className="btn small danger">Batalkan pendaftaran</button></Form></details>}
    </Panel>)}
    {!l.length && <Empty>Kamu belum mendaftar event apa pun. <Link href="/events">Jelajahi event</Link></Empty>}</>;
}
