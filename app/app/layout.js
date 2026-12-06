import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { one } from '@/lib/db';
import { logout, switchRole } from '@/lib/actions/account';
import { menuFor } from '@/components/menu';
import Lompat from '@/components/ux';
import { Jalur } from '@/components/kembali';
import SideNav from '@/components/sidenav';
import { Avatar } from '@/components/art';
import { Form } from '@/components/ui';

export default async function AppLayout({ children }) {
  const u = await requireUser();
  const { n } = await one('SELECT count(*)::int n FROM notifications WHERE user_id=$1 AND read_at IS NULL', [u.id]);
  const m = menuFor(u);
  return (
    <div className="shell">
      <aside className="side">
        <Link href="/" className="logo">SerunyaKampus</Link>
        <div className="me"><Avatar id={u.id} photo={u.photo} name={u.name} size={52} /><div><b>{u.name}</b><span>{u.role.name}</span></div></div>
        {u.roles.length > 1 && <Form action={switchRole} back="/app" className="switch"><select name="role" defaultValue={u.role.key} key={u.role.key} aria-label="Ganti role">{u.roles.map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}</select><button className="btn small">Ganti</button></Form>}
        <SideNav {...m} unread={n} />
        <Form action={logout} back="/app"><button className="btn small white wide">Keluar</button></Form>
      </aside>
      <main className="content"><div className="bar"><Jalur /><Lompat items={[...m.main, ...m.universal, ['/events', 'Jelajahi event'], ['/', 'Beranda situs']].filter((x, i, a) => a.findIndex((y) => y[0] === x[0]) === i)} /></div>{children}</main>
    </div>
  );
}
