import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { q, one } from './db';
import { requireUser } from './auth';
import { AppError, Denied } from './permissions';
import { OFFSET } from './format';

export const log = (userId, type, detail, eventId = null, status = 'berhasil') =>
  q('INSERT INTO activity_logs(user_id,type,detail,event_id,status) VALUES($1,$2,$3,$4,$5)', [userId, type, detail.slice(0, 300), eventId, status]);

export async function notify(userIds, title, body, link, kind = 'event') {
  const ids = [userIds].flat().filter(Boolean);
  if (!ids.length) return;
  const col = kind === 'task' ? 'notify_task' : 'notify_event';
  await q(`INSERT INTO notifications(user_id,title,body,link) SELECT id,$2,$3,$4 FROM users WHERE id = ANY($1) AND ${col}`, [ids, title, body.slice(0, 500), link]);
}

export function text(fd, key, { max = 200, required = true, label = key } = {}) {
  const v = String(fd.get(key) ?? '').trim();
  if (!v && required) throw new AppError(`${label} wajib diisi.`);
  if (v.length > max) throw new AppError(`${label} maksimal ${max} karakter.`);
  return v;
}
export function int(fd, key, { min = 0, max = 2147483647, label = key } = {}) {
  const raw = String(fd.get(key) ?? '').trim(), n = Number(raw);
  if (!raw || !Number.isInteger(n) || n < min || n > max) throw new AppError(`${label} tidak valid.`);
  return n;
}
export function oneOf(fd, key, list) {
  const v = String(fd.get(key) ?? '');
  if (!list.includes(v)) throw new AppError('Pilihan tidak valid.');
  return v;
}
export function when(fd, key, label) {
  const v = String(fd.get(key) ?? ''), d = new Date(v + ':00' + OFFSET);
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v) || isNaN(d)) throw new AppError(`${label} tidak valid.`);
  return d;
}
export function password(fd, key) {
  const v = String(fd.get(key) ?? '');
  if (v.length < 8 || v.length > 72 || !/[a-z]/i.test(v) || !/\d/.test(v)) throw new AppError('Password minimal 8 karakter, berisi huruf dan angka.');
  return v;
}
export async function saveFile(db, userId, file, { required = true, types = /^(application\/pdf|image\/(png|jpeg|webp)|text\/plain|application\/(zip|vnd\.openxmlformats.*|vnd\.ms-.*))$/ } = {}) {
  if (!file || typeof file === 'string' || !file.size) { if (required) throw new AppError('Pilih file terlebih dahulu.'); return null; }
  if (file.size > 2 * 1024 * 1024) throw new AppError('Ukuran file maksimal 2 MB.');
  if (!types.test(file.type)) throw new AppError('Jenis file tidak didukung.');
  const r = await db.one('INSERT INTO files(owner_id,name,mime,data) VALUES($1,$2,$3,$4) RETURNING id', [userId, file.name.slice(0, 120), file.type, Buffer.from(await file.arrayBuffer())]);
  return r.id;
}

function safePath(p) { return typeof p === 'string' && /^\/(?!\/)[\w\-/?=&.%]*$/.test(p) ? p : '/app'; }
function withMsg(path, key, msg) {
  const u = new URL(path, 'http://x'); u.searchParams.delete('ok'); u.searchParams.delete('err'); u.searchParams.set(key, msg);
  return u.pathname + u.search;
}

// Pembungkus semua server action: validasi sesi, tangkap error, tampilkan pesan.
export async function run(fd, fn, { auth = true } = {}) {
  const back = safePath(fd.get('_back'));
  const user = auth ? await requireUser() : null;
  let target;
  try {
    const r = (await fn(user)) ?? {};
    target = r.ok ? withMsg(r.to ?? back, 'ok', r.ok) : (r.to ?? back);
  } catch (e) {
    let msg = e instanceof AppError ? e.message : null;
    if (!msg && e.code === '23505') msg = 'Data tersebut sudah ada.';
    if (!msg && ['23503', '23514', '22003'].includes(e.code)) msg = 'Data tidak valid atau masih dipakai data lain.';
    if (!msg) { console.error(e); msg = 'Terjadi kesalahan di server. Coba lagi.'; }
    if (e instanceof Denied && user) await log(user.id, 'akses', `Ditolak: ${(await headers()).get('referer') ?? back}`, null, 'ditolak');
    target = withMsg(back, 'err', msg);
  }
  revalidatePath('/', 'layout');
  redirect(target);
}

// Foto unggahan (PNG/JPG/WebP, maks. 500 KB) menjadi data URL; null bila tidak ada berkas.
export async function readPhoto(fd, key = 'photo') {
  const f = fd.get(key);
  if (!f || typeof f === 'string' || !f.size) return null;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(f.type)) throw new AppError('Foto harus PNG, JPG, atau WebP.');
  if (f.size > 500 * 1024) throw new AppError('Foto maksimal 500 KB.');
  return `data:${f.type};base64,${Buffer.from(await f.arrayBuffer()).toString('base64')}`;
}
