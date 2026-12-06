import { q } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { Panel, PageHead, Table, Badge } from '@/components/ui';
import { fdt } from '@/lib/format';
export default async function P() {
  const u = await requireUser();
  const l = await q('SELECT * FROM activity_logs WHERE user_id=$1 ORDER BY created_at DESC LIMIT 200', [u.id]);
  return <><PageHead title="Riwayat aktivitas" sub="Hanya aktivitas akunmu sendiri." /><Panel><Table head={['Waktu', 'Jenis', 'Aktivitas', 'Status']} rows={l.map((x) => [fdt(x.created_at), x.type, x.detail, <Badge key="s" s={x.status} />])} /></Panel></>;
}
