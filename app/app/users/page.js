import { q } from '@/lib/db';
import { guard, has, scopedEventIds } from '@/lib/permissions';
import { redirect } from 'next/navigation';
import { Panel, PageHead, Table } from '@/components/ui';
export default async function P() {
  const u = await guard(); if (!has(u, 'users')) redirect('/app/denied');
  const ids = await scopedEventIds(u);
  const l = await q(`SELECT DISTINCT u.name,u.email,e.title,x.peran FROM (SELECT user_id,event_id,'Peserta' peran FROM registrations WHERE status<>'cancelled' UNION SELECT user_id,event_id,initcap(role_key) FROM event_members) x JOIN users u ON u.id=x.user_id JOIN events e ON e.id=x.event_id WHERE e.id=ANY($1) ORDER BY e.title,u.name`, [ids]);
  return <><PageHead title="Pengguna" sub="Hanya orang yang terlibat di event tanggung jawabmu (baca saja)." /><Panel><Table head={['Nama', 'Email', 'Event', 'Peran']} rows={l.map((x) => [x.name, x.email, x.title, x.peran])} /></Panel></>;
}
