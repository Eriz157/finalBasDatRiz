import { requireUser } from '@/lib/auth';
import { updateProfile } from '@/lib/actions/account';
import { Form, Field, Flash, PageHead, Panel } from '@/components/ui';
import { Avatar } from '@/components/art';
import Link from 'next/link';
export default async function P({ searchParams }) {
  const u = await requireUser();
  return <><PageHead title="Profil" /><Flash sp={await searchParams} />
    <Panel><div className="profile"><Avatar id={u.id} photo={u.photo} name={u.name} size={120} /><div><h2>{u.name}</h2><p>{u.email}</p><p>{u.roles.map((r) => r.name).join(', ')}</p><Link href="/app/security">Ubah password</Link></div></div></Panel>
    <Panel title="Ubah informasi"><Form action={updateProfile} back="/app/profile" className="grid2">
      <Field label="Nama lengkap" name="name" defaultValue={u.name} required /><Field label="Nomor telepon" name="phone" defaultValue={u.phone} />
      <Field label="Keahlian" name="expertise" defaultValue={u.expertise} /><Field label="Foto profil (maks. 500 KB)" name="photo" type="file" accept="image/png,image/jpeg,image/webp" />
      <Field label="Bio" name="bio" as="textarea" defaultValue={u.bio} /><div><button className="btn pink">Simpan profil</button></div>
    </Form></Panel></>;
}
