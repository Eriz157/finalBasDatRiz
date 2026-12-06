'use server';
import { q, one, tx } from '@/lib/db';
import { AppError, Denied, assertEvent, canEvent, getEvent, inScope } from '@/lib/permissions';
import { run, log, notify, text, int, oneOf, when, saveFile } from '@/lib/core';

async function ev(fd) {
  const e = await getEvent(fd.get('event_id'));
  if (!e) throw new AppError('Event tidak ditemukan.');
  return e;
}
async function division(fd, eventId) {
  const id = Number(fd.get('division_id')) || null;
  if (id && !(await one('SELECT 1 FROM divisions WHERE id=$1 AND event_id=$2', [id, eventId]))) throw new AppError('Divisi tidak valid.');
  return id;
}

export async function addDivision(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd); await assertEvent(u, 'committee', 'create', e.id);
    await q('INSERT INTO divisions(event_id,name) VALUES($1,$2)', [e.id, text(fd, 'name', { max: 40, label: 'Nama divisi' })]);
    await log(u.id, 'kepanitiaan', `Menambah divisi di ${e.title}`, e.id);
    return { ok: 'Divisi ditambahkan.' };
  });
}
export async function saveMember(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd), uid = Number(fd.get('user_id'));
    const old = await one('SELECT 1 FROM event_members WHERE event_id=$1 AND user_id=$2', [e.id, uid]);
    await assertEvent(u, 'committee', old ? 'update' : 'create', e.id);
    if (uid === u.id) throw new AppError('Anda tidak boleh mengubah role milik sendiri.');
    if (!(await one('SELECT 1 FROM users WHERE id=$1 AND is_active', [uid]))) throw new AppError('Pilih pengguna.');
    await q("INSERT INTO event_members(event_id,user_id,role_key,division_id) VALUES($1,$2,'anggota',$3) ON CONFLICT (event_id,user_id) DO UPDATE SET division_id=$3", [e.id, uid, await division(fd, e.id)]);
    await notify(uid, 'Kamu masuk kepanitiaan', e.title, '/app', 'task');
    await log(u.id, 'kepanitiaan', `Mengatur anggota panitia ${e.title}`, e.id);
    return { ok: 'Anggota tersimpan.' };
  });
}
export async function removeMember(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd), uid = Number(fd.get('user_id'));
    await assertEvent(u, 'committee', 'update', e.id);
    if (uid === u.id) throw new Denied('Tidak diizinkan.');
    if (!fd.has('sure')) throw new AppError('Centang konfirmasi. Tugas anggota ini ikut terhapus.');
    if (!(await one('DELETE FROM event_members WHERE event_id=$1 AND user_id=$2 RETURNING user_id', [e.id, uid]))) throw new AppError('Anggota tidak ditemukan.');
    await log(u.id, 'kepanitiaan', `Mengeluarkan anggota dari ${e.title}`, e.id);
    return { ok: 'Anggota dikeluarkan.' };
  });
}

export async function saveTask(fd) {
  return run(fd, async (u) => {
    const id = Number(fd.get('id'));
    const old = id ? await one('SELECT * FROM tasks WHERE id=$1', [id]) : null;
    if (id && !old) throw new AppError('Tugas tidak ditemukan.');
    const e = old ? await getEvent(old.event_id) : await ev(fd);
    await assertEvent(u, 'tasks', old ? 'update' : 'create', e.id);
    if (u.role.key === 'anggota') throw new Denied('Hanya Admin Event yang mengatur tugas.');
    const who = int(fd, 'assignee_id', { label: 'Penanggung jawab' });
    if (!(await one('SELECT 1 FROM event_members WHERE event_id=$1 AND user_id=$2', [e.id, who]))) throw new AppError('Penanggung jawab harus anggota panitia event ini.');
    const v = [await division(fd, e.id), who, text(fd, 'title', { max: 120, label: 'Judul tugas' }), text(fd, 'description', { max: 2000, required: false }), when(fd, 'deadline', 'Deadline')];
    if ((!old || +v[4] !== +new Date(old.deadline)) && v[4] < new Date()) throw new AppError('Deadline tidak boleh di masa lalu.');
    if (old) await q(`UPDATE tasks SET division_id=$1,assignee_id=$2,title=$3,description=$4,deadline=$5,
      status=CASE WHEN assignee_id<>$2 THEN 'todo' ELSE status END, progress=CASE WHEN assignee_id<>$2 THEN 0 ELSE progress END WHERE id=$6`, [...v, id]);
    else await q('INSERT INTO tasks(division_id,assignee_id,title,description,deadline,event_id) VALUES($1,$2,$3,$4,$5,$6)', [...v, e.id]);
    await notify(who, old ? 'Tugas diperbarui' : 'Tugas baru untukmu', v[2], '/app/tasks', 'task');
    await log(u.id, 'tugas', `${old ? 'Mengubah' : 'Membuat'} tugas "${v[2]}"`, e.id);
    return { ok: 'Tugas tersimpan.' };
  });
}
export async function deleteTask(fd) {
  return run(fd, async (u) => {
    const t = await one('SELECT * FROM tasks WHERE id=$1', [Number(fd.get('id'))]);
    if (!t) throw new AppError('Tugas tidak ditemukan.');
    await assertEvent(u, 'tasks', 'delete', t.event_id);
    if (!fd.has('sure')) throw new AppError('Centang konfirmasi penghapusan.');
    await q('DELETE FROM tasks WHERE id=$1', [t.id]);
    await log(u.id, 'tugas', `Menghapus tugas "${t.title}"`, t.event_id);
    return { to: '/app/tasks', ok: 'Tugas dihapus.' };
  });
}
// Anggota: hanya tugas miliknya sendiri
export async function updateProgress(fd) {
  return run(fd, async (u) => {
    const t = await one('SELECT * FROM tasks WHERE id=$1', [Number(fd.get('id'))]);
    if (!t) throw new AppError('Tugas tidak ditemukan.');
    await assertEvent(u, 'tasks', 'update', t.event_id);
    if (t.assignee_id !== u.id) throw new Denied('Anda tidak dapat mengubah tugas milik orang lain.');
    if (t.status === 'approved') throw new AppError('Tugas sudah disetujui dan dikunci.');
    if (t.status === 'submitted') throw new AppError('Tugas sedang direview Admin Event.');
    const submit = fd.get('mode') === 'submit';
    const progress = submit ? 100 : int(fd, 'progress', { max: 100, label: 'Progres' });
    const body = text(fd, 'body', { max: 1000, required: submit, label: 'Catatan hasil' });
    await tx(async (db) => {
      const f = submit ? await saveFile(db, u.id, fd.get('file'), { required: false }) : null;
      const status = submit ? 'submitted' : progress === 0 && t.status === 'todo' ? 'todo' : t.status === 'revision' ? 'revision' : 'in_progress';
      await db.q('UPDATE tasks SET progress=$1,status=$2 WHERE id=$3', [progress, status, t.id]);
      await db.q('INSERT INTO task_updates(task_id,user_id,kind,body,file_id) VALUES($1,$2,$3,$4,$5)', [t.id, u.id, submit ? 'submission' : 'progress', body || `Progres ${progress}%`, f]);
    });
    if (submit) {
      const k = await q("SELECT user_id FROM event_admins WHERE event_id=$1", [t.event_id]);
      await notify(k.map((x) => x.user_id), 'Hasil tugas masuk', t.title, `/app/tasks/${t.id}`, 'task');
    }
    await log(u.id, 'tugas', `${submit ? 'Mengirim hasil' : 'Memperbarui progres'} "${t.title}"`, t.event_id);
    return { ok: submit ? 'Hasil terkirim ke Admin Event.' : 'Progres tersimpan.' };
  });
}
export async function reviewTask(fd) {
  return run(fd, async (u) => {
    const t = await one('SELECT * FROM tasks WHERE id=$1', [Number(fd.get('id'))]);
    if (!t) throw new AppError('Tugas tidak ditemukan.');
    await assertEvent(u, 'tasks', 'approve', t.event_id);
    if (t.status !== 'submitted') throw new AppError('Tugas belum dikirim.');
    const d = oneOf(fd, 'decision', ['approved', 'revision']);
    const body = text(fd, 'body', { max: 1000, required: d === 'revision', label: 'Catatan revisi' });
    await q('UPDATE tasks SET status=$1, progress=$2 WHERE id=$3', [d, d === 'approved' ? 100 : 70, t.id]);
    await q('INSERT INTO task_updates(task_id,user_id,kind,body) VALUES($1,$2,$3,$4)', [t.id, u.id, d === 'approved' ? 'approval' : 'revision', body || 'Disetujui. Kerja bagus!']);
    await notify(t.assignee_id, d === 'approved' ? 'Tugas disetujui' : 'Tugas perlu revisi', t.title, `/app/tasks/${t.id}`, 'task');
    await log(u.id, 'tugas', `${d === 'approved' ? 'Menyetujui' : 'Meminta revisi'} "${t.title}"`, t.event_id);
    return { ok: 'Review tersimpan.' };
  });
}

export async function addMeeting(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd); await assertEvent(u, 'committee', 'create', e.id);
    const title = text(fd, 'title', { label: 'Judul rapat' }), at = when(fd, 'starts_at', 'Waktu');
    if (at < new Date()) throw new AppError('Waktu rapat sudah lewat.');
    await q('INSERT INTO meetings(event_id,title,place,starts_at) VALUES($1,$2,$3,$4)', [e.id, title, text(fd, 'place', { label: 'Tempat' }), at]);
    const m = await q('SELECT user_id FROM event_members WHERE event_id=$1', [e.id]);
    await notify(m.map((x) => x.user_id), 'Jadwal rapat baru', title, '/app/team', 'task');
    await log(u.id, 'rapat', `Menjadwalkan rapat "${title}"`, e.id);
    return { ok: 'Rapat dijadwalkan.' };
  });
}
export async function sendMessage(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd);
    const member = await one('SELECT 1 FROM event_members WHERE event_id=$1 AND user_id=$2', [e.id, u.id]);
    if (!member && !(await canEvent(u, 'committee', 'update', e.id))) throw new Denied('Hanya panitia event ini.');
    await q('INSERT INTO messages(event_id,user_id,body) VALUES($1,$2,$3)', [e.id, u.id, text(fd, 'body', { max: 800, label: 'Pesan' })]);
    await log(u.id, 'koordinasi', `Mengirim pesan di ${e.title}`, e.id);
  });
}
