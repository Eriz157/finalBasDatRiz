import { q } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { reportIssue } from '@/lib/actions/account';
import { closeIssue } from '@/lib/actions/admin';
import { Form, Field, Flash, Panel, PageHead, Badge, Empty } from '@/components/ui';
import { fdt } from '@/lib/format';
const GUIDE = [['Peserta', 'Buka Jelajahi event, pilih event, tekan Daftar. Event berbayar: unggah bukti bayar di menu Pendaftaran.'], ['Panitia', 'Admin Event membuat tugas di menu Tugas panitia. Anggota memperbarui progres lalu mengirim hasil untuk direview.'], ['Admin Event', 'Buka Kelola event, pilih event, lalu gunakan tab untuk jadwal, pemateri, peserta, panitia, absensi, dan sertifikat.']];
const FAQ = [['Bagaimana cara absen?', 'Saat panitia membuka absensi, masukkan kode absensi di menu Pendaftaran.'], ['Kapan sertifikat tersedia?', 'Setelah event selesai dan admin menerbitkannya, untuk yang tercatat hadir.'], ['Kenapa menu saya berbeda?', 'Menu mengikuti role aktif. Jika punya beberapa role, ganti di bagian atas menu.']];
export default async function P({ searchParams }) {
  const u = await requireUser(), sup = u.role.key === 'super_admin';
  const s = Object.fromEntries((await q('SELECT * FROM settings')).map((r) => [r.key, r.value]));
  const issues = await q('SELECT i.*,u.name FROM issues i JOIN users u ON u.id=i.user_id WHERE $1 OR user_id=$2 ORDER BY created_at DESC', [sup, u.id]);
  return <><PageHead title="Pusat bantuan" /><Flash sp={await searchParams} />
    <div className="split even"><Panel title="Panduan">{GUIDE.map(([a, b]) => <details key={a}><summary>{a}</summary><p>{b}</p></details>)}</Panel><Panel title="Pertanyaan umum">{FAQ.map(([a, b]) => <details key={a}><summary>{a}</summary><p>{b}</p></details>)}</Panel></div>
    <Panel title="Kontak administrator" tone="yellowp"><p>Email: {s.contact_email}<br />Telepon: {s.contact_phone}</p></Panel>
    <Panel title="Laporkan masalah"><Form action={reportIssue} back="/app/help"><Field label="Judul" name="subject" required /><Field label="Apa yang terjadi?" name="body" as="textarea" required /><button className="btn pink">Kirim laporan</button></Form></Panel>
    <Panel title={sup ? 'Laporan masuk' : 'Laporanmu'}>{issues.map((i) => <div key={i.id} className="item"><b>{i.subject}</b><p>{i.body}</p><small>{i.name}, {fdt(i.created_at)}</small> <Badge s={i.status} />{sup && i.status === 'baru' && <Form action={closeIssue} back="/app/help" hidden={{ id: i.id }}><button className="btn small">Tandai selesai</button></Form>}</div>)}{!issues.length && <Empty>Belum ada laporan.</Empty>}</Panel></>;
}
