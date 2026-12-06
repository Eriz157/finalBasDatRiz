import { q } from '@/lib/db';
import { guard } from '@/lib/permissions';
import { saveSettings } from '@/lib/actions/admin';
import { Form, Field, Check, Flash, Panel, PageHead } from '@/components/ui';
export default async function P({ searchParams }) {
  await guard('super_admin');
  const s = Object.fromEntries((await q('SELECT * FROM settings')).map((r) => [r.key, r.value]));
  return <><PageHead title="Konfigurasi sistem" /><Flash sp={await searchParams} /><Panel><Form action={saveSettings} back="/app/admin/settings" className="grid2">
    <Field label="Nama situs" name="site_name" defaultValue={s.site_name} /><Field label="Email kontak" name="contact_email" defaultValue={s.contact_email} /><Field label="Telepon kontak" name="contact_phone" defaultValue={s.contact_phone} />
    <Check name="registration_enabled" label="Izinkan pembuatan akun baru" defaultChecked={s.registration_enabled === 'true'} /><div><button className="btn pink">Simpan konfigurasi</button></div></Form></Panel></>;
}
