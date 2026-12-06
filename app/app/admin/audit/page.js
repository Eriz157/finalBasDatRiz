import { q } from '@/lib/db';
import { guard } from '@/lib/permissions';
import { Panel, PageHead, Table, Badge } from '@/components/ui';
import { fdt } from '@/lib/format';
export default async function P({ searchParams }) {
  await guard('super_admin'); const s = String((await searchParams).q ?? '');
  const l = await q("SELECT a.*, u.name FROM activity_logs a LEFT JOIN users u ON u.id=a.user_id WHERE detail ILIKE $1 OR type ILIKE $1 OR COALESCE(u.name,'') ILIKE $1 ORDER BY created_at DESC LIMIT 300", [`%${s}%`]);
  return <><PageHead title="Audit aktivitas" sub="300 catatan terbaru." /><form className="searchbar"><input name="q" defaultValue={s} placeholder="Saring nama, jenis, atau isi" aria-label="Saring" /><button className="btn">Saring</button></form>
    <Panel><Table head={['Waktu', 'Pengguna', 'Jenis', 'Aktivitas', 'Status']} rows={l.map((x) => [fdt(x.created_at), x.name ?? '(dihapus)', x.type, x.detail, <Badge key="s" s={x.status} />])} /></Panel></>;
}
