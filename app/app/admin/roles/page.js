import Link from 'next/link';
import { q } from '@/lib/db';
import { guard } from '@/lib/permissions';
import { createRole, savePermissions, deleteRole } from '@/lib/actions/admin';
import { Form, Field, Flash, Panel, PageHead } from '@/components/ui';
import { MODULES } from '@/lib/format';
export default async function P({ searchParams }) {
  await guard('super_admin'); const sp = await searchParams;
  const roles = await q('SELECT * FROM roles ORDER BY is_system DESC, name'), perms = await q('SELECT * FROM permissions');
  const cur = roles.find((r) => r.key === sp.role) ?? roles.find((r) => r.key === 'admin_event');
  const get = (r, m) => perms.find((p) => p.role_key === r && p.module === m);
  const back = `/app/admin/roles?role=${cur.key}`, lock = cur.key === 'super_admin';
  return <><PageHead title="Role & permission" /><Flash sp={sp} />
    <Panel title="Matriks permission" tone="yellowp"><div className="tablewrap"><table className="matrix"><thead><tr><th>Modul</th>{roles.map((r) => <th key={r.key}>{r.name}</th>)}</tr></thead><tbody>{Object.entries(MODULES).map(([m, label]) => <tr key={m}><td>{label}</td>{roles.map((r) => { const p = get(r.key, m); return <td key={r.key}>{p?.actions ? p.actions + (p.limited ? '*' : '') : '—'}</td>; })}</tr>)}</tbody></table></div><small>* dibatasi kepemilikan event atau penugasan.</small></Panel>
    <div className="tabs">{roles.map((r) => <Link key={r.key} href={`/app/admin/roles?role=${r.key}`} aria-current={r.key === cur.key ? 'page' : undefined}>{r.name}</Link>)}</div>
    <Panel title={`Atur: ${cur.name}`}>{lock ? <p>Permission Super Admin dikunci.</p> : <Form action={savePermissions} back={back} hidden={{ role: cur.key }} key={cur.key}>
      {Object.entries(MODULES).filter(([m]) => !['roles', 'settings'].includes(m)).map(([m, label]) => <fieldset key={m}><legend>{label}</legend>{[...'CRUDA'].map((a) => <label key={a} className="check"><input type="checkbox" name={`${m}_${a}`} defaultChecked={get(cur.key, m)?.actions.includes(a)} /> {{ C: 'Create', R: 'Read', U: 'Update', D: 'Delete', A: 'Approve' }[a]}</label>)}<label className="check"><input type="checkbox" name={`${m}_limited`} defaultChecked={get(cur.key, m)?.limited ?? true} /> Terbatas</label></fieldset>)}
      <Field label="Password Anda (konfirmasi)" name="confirm_password" type="password" required /><button className="btn pink">Simpan permission</button></Form>}
      {!cur.is_system && <Form action={deleteRole} back={back} hidden={{ role: cur.key }} className="dangerbox"><Field label="Password untuk menghapus role" name="confirm_password" type="password" required /><button className="btn small danger">Hapus role</button></Form>}</Panel>
    <details className="panel"><summary>Buat role baru</summary><Form action={createRole} back={back} className="grid2"><Field label="Kode (mis. bendahara)" name="key" required /><Field label="Nama role" name="name" required /><Field label="Deskripsi" name="description" /><div><button className="btn">Buat role</button></div></Form></details></>;
}
