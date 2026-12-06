import Link from 'next/link';
import { q } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { readNotification } from '@/lib/actions/account';
import { Form, Panel, PageHead, Empty } from '@/components/ui';
import { fdt } from '@/lib/format';
export default async function P({ searchParams }) {
  const u = await requireUser(), { id } = await searchParams;
  const list = await q('SELECT * FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 100', [u.id]);
  const open = list.find((x) => x.id === Number(id));
  const unread = list.filter((x) => !x.read_at).length;
  return <><PageHead title="Notifikasi" sub={`${unread} belum dibaca`}><Form action={readNotification} back="/app/notifications" hidden={{ all: 1 }}><button className="btn yellow">Tandai semua dibaca</button></Form></PageHead>
    {open && <Panel title={open.title} tone="yellowp"><p>{open.body}</p><small>{fdt(open.created_at)}</small><div className="actions">{open.link && <Link className="btn" href={open.link}>Buka halaman terkait</Link>}{!open.read_at && <Form action={readNotification} back={`/app/notifications?id=${open.id}`} hidden={{ id: open.id }}><button className="btn pink">Tandai dibaca</button></Form>}</div></Panel>}
    <Panel>{list.map((x) => <Link key={x.id} href={`/app/notifications?id=${x.id}`} className={`item link ${x.read_at ? 'read' : 'unread'}`}><b>{x.title}</b><small>{fdt(x.created_at)}{x.read_at ? '' : ', belum dibaca'}</small></Link>)}{!list.length && <Empty>Belum ada notifikasi.</Empty>}</Panel></>;
}
