import { q } from '@/lib/db';
import { guard } from '@/lib/permissions';
import { saveSpeaker, deleteSpeaker } from '@/lib/actions/admin';
import { Form, Field, Check, Flash, Panel, PageHead } from '@/components/ui';
import { Avatar } from '@/components/art';

const Kolom = ({ s = {} }) => <>
  <Field label="Nama lengkap (beserta gelar)" name="name" defaultValue={s.name} required />
  <Field label="Keahlian / topik" name="expertise" defaultValue={s.expertise} />
  <Field label="Asal instansi (kampus, perusahaan, komunitas)" name="affiliation" defaultValue={s.affiliation} />
  <Field label="Kontak (email atau telepon)" name="contact" defaultValue={s.contact} />
  <Field label="Foto (PNG/JPG/WebP, maks. 500 KB)" name="photo" type="file" accept="image/png,image/jpeg,image/webp" />
  <Field label="Bio singkat" name="bio" as="textarea" defaultValue={s.bio} />
</>;

export default async function P({ searchParams }) {
  await guard('super_admin');
  const l = await q('SELECT s.*, (SELECT count(*)::int FROM event_speakers es WHERE es.speaker_id=s.id) n FROM speakers s ORDER BY s.name'), back = '/app/admin/speakers';
  return <><PageHead title="Direktori pemateri" /><Flash sp={await searchParams} />
    <p>Pemateri bisa siapa saja, termasuk dari luar kampus, dan tidak memerlukan akun. Setelah masuk ke sini, Admin Event bisa menambahkannya ke event.</p>
    <Panel title="Tambah pemateri"><Form action={saveSpeaker} back={back} className="grid2"><Kolom /><div><button className="btn pink">Simpan pemateri</button></div></Form></Panel>
    {l.map((s) => <Panel key={s.id} title={`${s.name} (${s.n} event)`}>
      <Avatar id={s.id} photo={s.photo} name={s.name} size={72} />
      <Form action={saveSpeaker} back={back} hidden={{ id: s.id }} className="grid2"><Kolom s={s} />{s.photo && <Check name="remove_photo" label="Hapus foto saat ini" />}<div><button className="btn small">Simpan perubahan</button></div></Form>
      <Form action={deleteSpeaker} back={back} hidden={{ id: s.id }} className="inline"><Check name="sure" label="Saya yakin" /><button className="btn small danger">Hapus pemateri</button></Form>
    </Panel>)}
    {!l.length && <p className="empty">Belum ada pemateri.</p>}</>;
}
