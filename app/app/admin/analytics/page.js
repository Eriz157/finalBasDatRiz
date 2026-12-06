import { q, one } from '@/lib/db';
import { guard } from '@/lib/permissions';
import { Panel, PageHead, Bars, Stats } from '@/components/ui';
import { rupiah } from '@/lib/format';
const pairs = async (s) => (await q(s)).map((r) => [r.l, r.v]);
export default async function P() {
  await guard('super_admin');
  const t = await one(`SELECT (SELECT count(*) FROM users WHERE is_active)::int u, (SELECT count(*) FROM events)::int e, (SELECT count(*) FROM registrations WHERE attended_at IS NOT NULL)::int h,
    (SELECT COALESCE(sum(r.amount),0) FROM registrations r WHERE r.status='confirmed')::int p`);
  return <><PageHead title="Analitik sistem" /><Stats items={[['Akun aktif', t.u], ['Event', t.e], ['Kehadiran', t.h], ['Pemasukan terverifikasi', rupiah(t.p).replace('Gratis', 'Rp0')]]} />
    <div className="split even"><Panel title="Event per kategori"><Bars data={await pairs('SELECT c.name l, count(e.id)::int v FROM categories c LEFT JOIN events e ON e.category_id=c.id GROUP BY c.name ORDER BY v DESC')} /></Panel>
    <Panel title="Status pendaftaran" tone="yellowp"><Bars data={await pairs("SELECT CASE status WHEN 'confirmed' THEN 'Terdaftar' WHEN 'pending' THEN 'Menunggu persetujuan' WHEN 'awaiting_payment' THEN 'Menunggu bayar' WHEN 'rejected' THEN 'Ditolak' ELSE 'Dibatalkan' END l, count(*)::int v FROM registrations GROUP BY status ORDER BY v DESC")} /></Panel></div>
    <Panel title="Rating rata-rata per event"><Bars data={await pairs('SELECT e.title l, round(avg(r.rating),1)::float v FROM reviews r JOIN events e ON e.id=r.event_id GROUP BY e.title')} /></Panel></>;
}
