import { q } from '@/lib/db';
import { saveTask } from '@/lib/actions/committee';
import { Form, Field } from './ui';
import { inputDT } from '@/lib/format';
export default async function TaskForm({ eventId, task, back }) {
  const mem = await q('SELECT u.id,u.name FROM event_members m JOIN users u ON u.id=m.user_id WHERE event_id=$1 ORDER BY u.name', [eventId]);
  const divs = await q('SELECT * FROM divisions WHERE event_id=$1 ORDER BY name', [eventId]);
  if (!mem.length) return <p>Tambahkan anggota panitia dulu di tab Panitia.</p>;
  return <Form action={saveTask} back={back} hidden={task ? { id: task.id } : { event_id: eventId }} className="grid2" key={task ? JSON.stringify(task) : eventId}>
    <Field label="Judul tugas" name="title" defaultValue={task?.title} required /><Field label="Deadline" name="deadline" type="datetime-local" defaultValue={inputDT(task?.deadline)} required />
    <Field label="Penanggung jawab" name="assignee_id" as="select" defaultValue={task?.assignee_id}>{mem.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</Field>
    <Field label="Divisi" name="division_id" as="select" defaultValue={task?.division_id ?? ''}><option value="">Tanpa divisi</option>{divs.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</Field>
    <Field label="Deskripsi" name="description" as="textarea" defaultValue={task?.description} /><div><button className="btn pink">{task ? 'Simpan tugas' : 'Bagikan tugas'}</button></div>
  </Form>;
}
