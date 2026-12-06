import { q } from '@/lib/db';
import { guard } from '@/lib/permissions';
import { createUser, toggleUser, setRoles, deleteUser } from '@/lib/actions/admin';
import { Form, Field, Check, Flash, Panel, PageHead } from '@/components/ui';
import { Avatar } from '@/components/art';
export default async function P({ searchParams }) {
  const me = await guard('super_admin'), sp = await searchParams, s = String(sp.q ?? '');
  const roles = await q("SELECT * FROM roles WHERE scope='global' ORDER BY name");
  const users = await q(`SELECT u.*, COALESCE(array_agg(r.role_key) FILTER (WHERE r.role_key IS NOT NULL),'{}') roles FROM users u LEFT JOIN user_roles r ON r.user_id=u.id WHERE name ILIKE $1 OR email ILIKE $1 GROUP BY u.id ORDER BY u.id`, [`%${s}%`]);
  const back = '/app/admin/users';
  return <><PageHead title="Pengguna" sub={`${users.length} akun`} /><Flash sp={sp} />
    <details className="panel"><summary>Buat akun baru</summary><Form action={createUser} back={back} className="grid2"><Field label="Nama" name="name" required /><Field label="Email" name="email" type="email" required /><Field label="Password awal" name="password" type="password" required /><Field label="Role" name="role" as="select" defaultValue="peserta">{roles.filter((r) => r.key !== 'super_admin').map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}</Field><div><button className="btn pink">Buat akun</button></div></Form></details>
    <form className="searchbar"><input name="q" defaultValue={s} placeholder="Cari nama atau email" aria-label="Cari pengguna" /><button className="btn">Cari</button></form>
    {users.map((u) => <details key={u.id} className="panel userrow"><summary><Avatar id={u.id} photo={u.photo} name="" size={40} /><span><b>{u.name}</b><small>{u.email}</small></span><span className={`badge ${u.is_active ? 'b-approved' : 'b-rejected'}`}>{u.is_active ? 'Aktif' : 'Nonaktif'}</span></summary>
      {u.id === me.id ? <p>Ini akunmu. Role dan status sendiri tidak bisa diubah.</p> : <div className="stack">
        <Form action={toggleUser} back={back} hidden={{ id: u.id }}><button className="btn small yellow">{u.is_active ? 'Nonaktifkan' : 'Aktifkan'} akun</button></Form>
        <Form action={setRoles} back={back} hidden={{ id: u.id }}><div className="checks">{roles.map((r) => <Check key={r.key} name="roles" value={r.key} label={r.name} defaultChecked={u.roles.includes(r.key)} />)}</div><p><small>Role Anggota Panitia diatur per event di tab Panitia.</small></p><Field label="Password Anda (konfirmasi)" name="confirm_password" type="password" required /><button className="btn small">Simpan role</button></Form>
        {!u.is_active && <Form action={deleteUser} back={back} hidden={{ id: u.id }} className="dangerbox"><Field label="Password Anda untuk menghapus permanen" name="confirm_password" type="password" required /><button className="btn small danger">Hapus permanen</button></Form>}
      </div>}</details>)}</>;
}
