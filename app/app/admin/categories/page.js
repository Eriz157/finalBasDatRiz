import { q } from '@/lib/db';
import { guard } from '@/lib/permissions';
import { saveCategory, deleteCategory } from '@/lib/actions/admin';
import { Form, Field, Check, Flash, Panel, PageHead } from '@/components/ui';
export default async function P({ searchParams }) {
  await guard('super_admin');
  const l = await q('SELECT c.*, count(e.id)::int n FROM categories c LEFT JOIN events e ON e.category_id=c.id GROUP BY c.id ORDER BY name'), back = '/app/admin/categories';
  return <><PageHead title="Kategori event" /><Flash sp={await searchParams} />
    <Panel title="Tambah kategori"><Form action={saveCategory} back={back} className="inline"><Field label="Nama" name="name" required /><Field label="Warna" name="color" type="color" defaultValue="#3db2ff" /><button className="btn pink">Tambah</button></Form></Panel>
    {l.map((c) => <Panel key={c.id} title={`${c.name} (${c.n} event)`}><span className="swatch" style={{ background: c.color }} /><Form action={saveCategory} back={back} hidden={{ id: c.id }} className="inline"><Field label="Nama" name="name" defaultValue={c.name} /><Field label="Warna" name="color" type="color" defaultValue={c.color} /><button className="btn small">Simpan</button></Form><Form action={deleteCategory} back={back} hidden={{ id: c.id }} className="inline"><Check name="sure" label="Saya yakin" /><button className="btn small danger">Hapus</button></Form></Panel>)}</>;
}
