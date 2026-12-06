import { requireUser } from '@/lib/auth';
import { savePreferences } from '@/lib/actions/account';
import { Form, Field, Check, Flash, Panel, PageHead } from '@/components/ui';
export default async function P({ searchParams }) {
  const u = await requireUser();
  return <><PageHead title="Preferensi" /><Flash sp={await searchParams} />
    <Panel><Form action={savePreferences} back="/app/preferences" key={`${u.theme}${u.notify_event}${u.notify_task}`}>
      <Field label="Tampilan" name="theme" as="select" defaultValue={u.theme}><option value="light">Mode terang</option><option value="dark">Mode gelap</option></Field>
      <Check name="notify_event" label="Notifikasi event dan pendaftaran" defaultChecked={u.notify_event} />
      <Check name="notify_task" label="Notifikasi tugas dan rapat" defaultChecked={u.notify_task} />
      <p>Bahasa: Indonesia (bahasa lain belum tersedia).</p><button className="btn pink">Simpan preferensi</button>
    </Form></Panel></>;
}
