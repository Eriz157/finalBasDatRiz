import { Form, Field } from './ui';
import { saveEvent } from '@/lib/actions/events';
import { inputDT } from '@/lib/format';
export default function EventForm({ e, cats, back }) {
  return <Form action={saveEvent} back={back} hidden={e ? { id: e.id } : {}} className="grid2" key={e ? JSON.stringify(e) : 'new'}>
    <Field label="Judul event" name="title" defaultValue={e?.title} required /><Field label="Tagline" name="tagline" defaultValue={e?.tagline} />
    <Field label="Kategori" name="category_id" as="select" defaultValue={e?.category_id ?? cats[0]?.id}>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Field>
    <Field label="Lokasi" name="location" defaultValue={e?.location} required />
    <Field label="Mulai (WITA)" name="starts_at" type="datetime-local" defaultValue={inputDT(e?.starts_at)} required /><Field label="Selesai" name="ends_at" type="datetime-local" defaultValue={inputDT(e?.ends_at)} required />
    <Field label="Batas pendaftaran" name="reg_deadline" type="datetime-local" defaultValue={inputDT(e?.reg_deadline)} required /><Field label="Kapasitas peserta" name="capacity" type="number" min={1} defaultValue={e?.capacity ?? 100} required />
    <Field label="Harga (0 = gratis)" name="price" type="number" min={0} defaultValue={e?.price ?? 0} required />
    <Field label="Harga mahasiswa Unhas (kosongkan bila tidak ada potongan, 0 = gratis)" name="student_price" type="number" min={0} defaultValue={e?.student_price ?? ''} />
    <Field label="Status" name="status" as="select" defaultValue={e?.status ?? 'draft'}><option value="draft">Draf</option><option value="published">Dipublikasikan</option><option value="finished">Selesai</option><option value="cancelled">Dibatalkan</option></Field>
    <Field label="Deskripsi" name="description" as="textarea" defaultValue={e?.description} /><div><button className="btn pink">{e ? 'Simpan event' : 'Buat event'}</button></div>
  </Form>;
}
