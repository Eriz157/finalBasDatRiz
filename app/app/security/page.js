import { q } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { changePassword, revokeSession } from '@/lib/actions/account';
import { Form, Field, Flash, Panel, PageHead, Table } from '@/components/ui';
import { fdt } from '@/lib/format';
export default async function P({ searchParams }) {
  const u = await requireUser();
  const s = await q('SELECT * FROM sessions WHERE user_id=$1 AND expires_at>now() ORDER BY created_at DESC', [u.id]);
  return <><PageHead title="Keamanan akun" /><Flash sp={await searchParams} />
    <Panel title="Ubah password"><Form action={changePassword} back="/app/security" className="grid2"><Field label="Password lama" name="current" type="password" required /><span /><Field label="Password baru" name="password" type="password" required minLength={8} /><Field label="Ulangi password baru" name="confirm" type="password" required /><div><button className="btn pink">Ubah password</button></div></Form></Panel>
    <Panel title="Sesi login aktif"><Table head={['Perangkat', 'Masuk', 'Aksi']} rows={s.map((x) => [x.user_agent.slice(0, 70) || 'Tidak diketahui', fdt(x.created_at), x.id === u.session_id ? <b key="a">Sesi ini</b> : <Form key="a" action={revokeSession} back="/app/security" hidden={{ id: x.id }}><button className="btn small">Akhiri</button></Form>])} /></Panel></>;
}
