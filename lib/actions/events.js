'use server';
import { q, one, tx } from '@/lib/db';
import { token } from '@/lib/auth';
import { AppError, Denied, assertEvent, assertModule, getEvent } from '@/lib/permissions';
import * as R from '@/lib/rules';
import { run, log, notify, text, int, oneOf, when, saveFile, readPhoto } from '@/lib/core';

const deny = (msg) => { if (msg) throw new AppError(msg); };
const code = (p) => p + '-' + token(4).toUpperCase();
async function ev(fd, key = 'event_id') {
  const e = await getEvent(fd.get(key));
  if (!e) throw new AppError('Event tidak ditemukan.');
  return e;
}
const participants = async (id) => (await q("SELECT user_id FROM registrations WHERE event_id=$1 AND status='confirmed'", [id])).map((r) => r.user_id);
const committee = async (id) => (await q('SELECT user_id FROM event_members WHERE event_id=$1', [id])).map((r) => r.user_id);

export async function saveEvent(fd) {
  return run(fd, async (u) => {
    const id = Number(fd.get('id'));
    if (id) await assertEvent(u, 'events', 'update', id); else assertModule(u, 'events', 'create');
    const title = text(fd, 'title', { max: 100, label: 'Judul' });
    const starts = when(fd, 'starts_at', 'Waktu mulai'), ends = when(fd, 'ends_at', 'Waktu selesai'), dl = when(fd, 'reg_deadline', 'Batas pendaftaran');
    deny(R.eventTimes({ starts_at: starts, ends_at: ends, reg_deadline: dl, status: String(fd.get('status')) }));
    const cap = int(fd, 'capacity', { min: 1, max: 100000, label: 'Kapasitas' });
    const price = int(fd, 'price', { max: 10000000, label: 'Harga' });
    const spRaw = String(fd.get('student_price') ?? '').trim();
    const sp = spRaw === '' || price === 0 ? null : int(fd, 'student_price', { max: 10000000, label: 'Harga mahasiswa' });
    if (sp !== null && sp > price) throw new AppError('Harga mahasiswa tidak boleh lebih tinggi dari harga normal.');
    const vals = [title, text(fd, 'tagline', { max: 140, required: false }), text(fd, 'description', { max: 3000, required: false }),
      Number(fd.get('category_id')) || null, text(fd, 'location', { max: 120, label: 'Lokasi' }), starts, ends, dl, cap,
      price, oneOf(fd, 'status', ['draft', 'published', 'finished', 'cancelled']), sp];
    if (id) {
      const old = await getEvent(id);
      if (cap < old.taken) throw new AppError(`Kapasitas tidak boleh di bawah jumlah pendaftar aktif (${old.taken}).`);
      if (await one('SELECT 1 FROM sessions_program WHERE event_id=$1 AND (starts_at<$2 OR ends_at>$3)', [id, starts, ends])) throw new AppError('Ada sesi jadwal di luar waktu baru. Sesuaikan jadwalnya terlebih dahulu.');
      await q('UPDATE events SET title=$1,tagline=$2,description=$3,category_id=$4,location=$5,starts_at=$6,ends_at=$7,reg_deadline=$8,capacity=$9,price=$10,status=$11,student_price=$12 WHERE id=$13', [...vals, id]);
      await log(u.id, 'event', `Mengubah event ${title}`, id);
      const active = (await q("SELECT user_id FROM registrations WHERE event_id=$1 AND status<>'cancelled'", [id])).map((r) => r.user_id);
      await notify(active, vals[10] === 'cancelled' && old.status !== 'cancelled' ? 'Event dibatalkan' : 'Informasi event diperbarui', title, '/app/registrations');
      return { ok: 'Event tersimpan.' };
    }
    const slug = (title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'event') + '-' + token(2);
    const row = await tx(async (db) => {
      const r = await db.one(`INSERT INTO events(title,tagline,description,category_id,location,starts_at,ends_at,reg_deadline,capacity,price,status,student_price,slug,attendance_code,created_by)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING id`, [...vals, slug, token(3).toUpperCase(), u.id]);
      if (u.role.key !== 'super_admin') await db.q('INSERT INTO event_admins VALUES($1,$2)', [r.id, u.id]);
      return r;
    });
    await log(u.id, 'event', `Membuat event ${title}`, row.id);
    return { to: `/app/events/${row.id}`, ok: 'Event dibuat.' };
  });
}

export async function deleteEvent(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd); await assertEvent(u, 'events', 'delete', e.id);
    if (String(fd.get('confirm_title')).trim() !== e.title) throw new AppError('Ketik judul event persis untuk mengonfirmasi penghapusan.');
    await q('DELETE FROM events WHERE id=$1', [e.id]);
    await log(u.id, 'event', `Menghapus event ${e.title}`);
    return { to: '/app/events', ok: 'Event dihapus.' };
  });
}

export async function setEventAdmin(fd) {
  return run(fd, async (u) => {
    if (u.role.key !== 'super_admin') throw new Denied('Khusus Super Admin.');
    const e = await ev(fd), uid = Number(fd.get('user_id'));
    if (fd.get('remove')) await q('DELETE FROM event_admins WHERE event_id=$1 AND user_id=$2', [e.id, uid]);
    else {
      if (!(await one("SELECT 1 FROM user_roles WHERE user_id=$1 AND role_key NOT IN ('super_admin','peserta')", [uid]))) throw new AppError('Pengguna belum punya role Admin Event.');
      await q('INSERT INTO event_admins VALUES($1,$2) ON CONFLICT DO NOTHING', [e.id, uid]);
      await notify(uid, 'Anda ditugaskan mengelola event', e.title, `/app/events/${e.id}`);
    }
    await log(u.id, 'event', `Mengatur admin event ${e.title}`, e.id);
    return { ok: 'Admin event diperbarui.' };
  });
}

export async function addProgram(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd); await assertEvent(u, 'events', 'update', e.id);
    const a = when(fd, 'starts_at', 'Mulai'), b = when(fd, 'ends_at', 'Selesai');
    const title = text(fd, 'title', { label: 'Judul sesi' }), room = text(fd, 'room', { required: false });
    await tx(async (db) => {
      await db.q('SELECT 1 FROM events WHERE id=$1 FOR UPDATE', [e.id]);
      deny(R.sessionFits({ starts_at: a, ends_at: b, room }, e, await db.q('SELECT * FROM sessions_program WHERE event_id=$1', [e.id])));
      await db.q('INSERT INTO sessions_program(event_id,title,room,starts_at,ends_at) VALUES($1,$2,$3,$4,$5)', [e.id, title, room, a, b]);
    });
    await log(u.id, 'jadwal', `Menambah sesi di ${e.title}`, e.id);
    return { ok: 'Sesi ditambahkan.' };
  });
}
export async function deleteProgram(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd); await assertEvent(u, 'events', 'update', e.id);
    if (!fd.has('sure')) throw new AppError('Centang konfirmasi dahulu.');
    await q('DELETE FROM sessions_program WHERE id=$1 AND event_id=$2', [Number(fd.get('id')), e.id]);
    await log(u.id, 'jadwal', `Menghapus sesi di ${e.title}`, e.id);
    return { ok: 'Sesi dihapus.' };
  });
}

export async function addSpeaker(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd); await assertEvent(u, 'events', 'update', e.id);
    if (e.status === 'cancelled') throw new AppError('Event sudah dibatalkan.');
    const sid = Number(fd.get('session_id')) || null;
    if (sid && !(await one('SELECT 1 FROM sessions_program WHERE id=$1 AND event_id=$2', [sid, e.id]))) throw new AppError('Sesi tidak valid.');
    let id = Number(fd.get('speaker_id')) || null, name;
    if (id) {
      const s = await one('SELECT name FROM speakers WHERE id=$1', [id]);
      if (!s) throw new AppError('Pemateri tidak ditemukan.');
      name = s.name;
    } else {
      name = text(fd, 'name', { label: 'Nama pemateri', max: 120 });
      const photo = await readPhoto(fd);
      id = (await one('INSERT INTO speakers(name,expertise,affiliation,contact,bio,photo) VALUES($1,$2,$3,$4,$5,$6) RETURNING id', [name, text(fd, 'expertise', { required: false, max: 120 }), text(fd, 'affiliation', { required: false, max: 120 }), text(fd, 'contact', { required: false, max: 120 }), text(fd, 'bio', { required: false, max: 500 }), photo])).id;
    }
    await q('INSERT INTO event_speakers(event_id,speaker_id,session_id) VALUES($1,$2,$3) ON CONFLICT (event_id,speaker_id) DO UPDATE SET session_id=$3', [e.id, id, sid]);
    await log(u.id, 'pemateri', `Menambahkan pemateri ${name} ke ${e.title}`, e.id);
    return { ok: 'Pemateri ditambahkan.' };
  });
}
export async function removeSpeaker(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd); await assertEvent(u, 'events', 'update', e.id);
    if (!fd.has('sure')) throw new AppError('Centang konfirmasi dahulu.');
    const r = await one('DELETE FROM event_speakers WHERE event_id=$1 AND id=$2 RETURNING speaker_id', [e.id, Number(fd.get('id'))]);
    if (!r) throw new AppError('Pemateri tidak ditemukan di event ini.');
    // data pemateri yang tidak dipakai event mana pun ikut dibersihkan
    await q('DELETE FROM speakers WHERE id=$1 AND NOT EXISTS (SELECT 1 FROM event_speakers WHERE speaker_id=$1)', [r.speaker_id]);
    await log(u.id, 'pemateri', `Menghapus pemateri dari ${e.title}`, e.id);
    return { ok: 'Pemateri dihapus dari event.' };
  });
}

export async function registerEvent(fd) {
  return run(fd, async (u) => {
    assertModule(u, 'registration', 'create');
    const note = text(fd, 'note', { max: 300, required: false });
    const e = await tx(async (db) => {
      const e = await db.one('SELECT * FROM events WHERE id=$1 FOR UPDATE', [Number(fd.get('event_id'))]); // kunci baris: kapasitas aman
      if (!e) throw new AppError('Event tidak ditemukan.');
      const old = await db.one('SELECT status FROM registrations WHERE event_id=$1 AND user_id=$2', [e.id, u.id]);
      if (old && old.status !== 'cancelled') throw new AppError('Anda sudah terdaftar di event ini.');
      const { n } = await db.one("SELECT count(*)::int n FROM registrations WHERE event_id=$1 AND status IN ('confirmed','pending','awaiting_payment')", [e.id]);
      deny(R.canRegister(e, n));
      const verified = !!(await db.one("SELECT 1 FROM student_verifications WHERE user_id=$1 AND status='approved'", [u.id]));
      const p = R.priceFor(e, verified);
      const status = p.amount > 0 ? 'awaiting_payment' : 'confirmed';
      await db.q(`INSERT INTO registrations(event_id,user_id,note,status,ticket_code,amount,price_type) VALUES($1,$2,$3,$4,$5,$6,$7)
        ON CONFLICT (event_id,user_id) DO UPDATE SET note=$3,status=$4,ticket_code=$5,amount=$6,price_type=$7,proof_file_id=NULL,attended_at=NULL,created_at=now()`,
        [e.id, u.id, note, status, status === 'confirmed' ? code('TKT') : null, p.amount, p.type]);
      return { ...e, paid: p.amount, ptype: p.type };
    });
    await log(u.id, 'pendaftaran', `Mendaftar ${e.title}`, e.id);
    await notify(u.id, e.paid ? 'Selesaikan pembayaran' : 'Tiket sudah terbit', e.title, '/app/registrations');
    return { to: '/app/registrations', ok: e.paid ? 'Pendaftaran dicatat. Unggah bukti pembayaran.' : e.ptype === 'mahasiswa' ? 'Berhasil! Gratis untuk mahasiswa Unhas, tiketmu sudah terbit.' : 'Berhasil! Tiket digitalmu sudah terbit.' };
  });
}

async function ownReg(u, fd) {
  assertModule(u, 'registration', 'update');
  const r = await one('SELECT r.*, e.title, e.starts_at, e.ends_at, e.price, e.status AS event_status FROM registrations r JOIN events e ON e.id=r.event_id WHERE r.id=$1 AND r.user_id=$2', [Number(fd.get('id')), u.id]);
  if (!r) throw new Denied('Pendaftaran ini bukan milik Anda.');
  return r;
}
export async function updateRegistration(fd) {
  return run(fd, async (u) => {
    const r = await ownReg(u, fd);
    deny(R.canCancel(r, r));
    if (fd.get('cancel')) {
      if (!fd.has('sure')) throw new AppError('Centang konfirmasi pembatalan.');
      await q("UPDATE registrations SET status='cancelled', ticket_code=NULL WHERE id=$1", [r.id]);
    } else await q('UPDATE registrations SET note=$1 WHERE id=$2', [text(fd, 'note', { max: 300, required: false }), r.id]);
    await log(u.id, 'pendaftaran', `${fd.get('cancel') ? 'Membatalkan' : 'Mengubah'} pendaftaran ${r.title}`, r.event_id);
    return { ok: 'Pendaftaran diperbarui.' };
  });
}
export async function uploadProof(fd) {
  return run(fd, async (u) => {
    const r = await ownReg(u, fd);
    deny(R.canUploadProof(r, { ...r, status: r.event_status }));
    await tx(async (db) => {
      const e = await db.one('SELECT capacity FROM events WHERE id=$1 FOR UPDATE', [r.event_id]);
      if (r.status === 'rejected') {
        const { n } = await db.one("SELECT count(*)::int n FROM registrations WHERE event_id=$1 AND status IN ('confirmed','pending','awaiting_payment')", [r.event_id]);
        if (n >= e.capacity) throw new AppError('Kuota sudah penuh.');
      }
      const f = await saveFile(db, u.id, fd.get('file'), { types: /^(image\/(png|jpeg|webp)|application\/pdf)$/ });
      await db.q("UPDATE registrations SET proof_file_id=$1, status='pending' WHERE id=$2", [f, r.id]);
    });
    const admins = await q('SELECT user_id FROM event_admins WHERE event_id=$1', [r.event_id]);
    await notify(admins.map((a) => a.user_id), 'Bukti pembayaran masuk', r.title, `/app/events/${r.event_id}?tab=peserta`);
    await log(u.id, 'pembayaran', `Mengunggah bukti bayar ${r.title}`, r.event_id);
    return { ok: 'Bukti terkirim, menunggu verifikasi.' };
  });
}
export async function decideRegistration(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd); await assertEvent(u, 'registration', 'delete', e.id); // hanya pengelola penuh, bukan peserta
    const d = oneOf(fd, 'decision', ['confirmed', 'rejected']);
    const r = await tx(async (db) => {
      await db.q('SELECT 1 FROM events WHERE id=$1 FOR UPDATE', [e.id]);
      const r = await db.one('SELECT * FROM registrations WHERE id=$1 AND event_id=$2', [Number(fd.get('id')), e.id]);
      deny(R.canDecide(r, e, d));
      if (d === 'confirmed') {
        const { n } = await db.one("SELECT count(*)::int n FROM registrations WHERE event_id=$1 AND id<>$2 AND status IN ('confirmed','pending','awaiting_payment')", [e.id, r.id]);
        if (n >= e.capacity) throw new AppError('Kuota sudah penuh.');
      }
      await db.q('UPDATE registrations SET status=$1, ticket_code=$2 WHERE id=$3', [d, d === 'confirmed' ? r.ticket_code ?? code('TKT') : null, r.id]);
      return r;
    });
    await notify(r.user_id, d === 'confirmed' ? 'Tiket sudah terbit' : 'Pendaftaran ditolak', e.title, '/app/registrations');
    await log(u.id, 'pendaftaran', `${d === 'confirmed' ? 'Menyetujui' : 'Menolak'} pendaftaran #${r.id}`, e.id);
    return { ok: 'Pendaftaran diproses.' };
  });
}

// ---------- Absensi & sertifikat ----------
export async function toggleAttendance(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd); await assertEvent(u, 'attendance', 'update', e.id);
    if (['super_admin', 'admin_event'].indexOf(u.role.key) < 0 && !u.perms.attendance.actions.includes('C')) throw new Denied('Tidak punya izin.');
    if (!e.attendance_open) deny(R.canAttend(e));
    await q('UPDATE events SET attendance_open = NOT attendance_open WHERE id=$1', [e.id]);
    await log(u.id, 'absensi', `${e.attendance_open ? 'Menutup' : 'Membuka'} absensi ${e.title}`, e.id);
    return { ok: 'Status absensi diperbarui.' };
  });
}
export async function markAttendance(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd); await assertEvent(u, 'attendance', 'create', e.id);
    deny(R.canAttend(e));
    if (await one("SELECT 1 FROM certificates c JOIN registrations r ON r.user_id=c.user_id AND r.event_id=c.event_id WHERE r.id=$1 AND r.event_id=$2 AND c.kind='peserta'", [Number(fd.get('id')), e.id])) throw new AppError('Sertifikat peserta ini sudah terbit. Cabut sertifikat dulu bila kehadirannya keliru.');
    const r = await one("UPDATE registrations SET attended_at = CASE WHEN attended_at IS NULL THEN now() END WHERE id=$1 AND event_id=$2 AND status='confirmed' RETURNING id", [Number(fd.get('id')), e.id]);
    if (!r) throw new AppError('Peserta belum terkonfirmasi.');
    await log(u.id, 'absensi', `Mengubah kehadiran #${r.id}`, e.id);
  });
}
export async function selfAttend(fd) {
  return run(fd, async (u) => {
    assertModule(u, 'attendance', 'update');
    const r = await one(`SELECT r.id, r.attended_at, e.id event_id, e.title, e.attendance_open, e.attendance_code, e.status FROM registrations r JOIN events e ON e.id=r.event_id
      WHERE r.id=$1 AND r.user_id=$2 AND r.status='confirmed'`, [Number(fd.get('id')), u.id]);
    if (!r) throw new Denied('Pendaftaran tidak ditemukan.');
    if (r.attended_at) throw new AppError('Anda sudah absen.');
    deny(R.canAttend(r));
    if (!r.attendance_open) throw new AppError('Absensi belum dibuka panitia.');
    if (text(fd, 'code', { label: 'Kode absensi' }).toUpperCase() !== r.attendance_code) throw new AppError('Kode absensi salah.');
    await q('UPDATE registrations SET attended_at=now() WHERE id=$1', [r.id]);
    await log(u.id, 'absensi', `Hadir di ${r.title}`, r.event_id);
    return { ok: 'Kehadiran tercatat. Selamat bersenang-senang!' };
  });
}
export async function issueCertificates(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd); await assertEvent(u, 'certificate', 'create', e.id);
    deny(R.canCertify(e));
    const list = await q("SELECT user_id, 'peserta' kind FROM registrations WHERE event_id=$1 AND status='confirmed' AND attended_at IS NOT NULL", [e.id]);
    let n = 0;
    for (const r of list) {
      const x = await one('INSERT INTO certificates(event_id,user_id,kind,code) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING id', [e.id, r.user_id, r.kind, code('CERT')]);
      if (x) { n++; await notify(r.user_id, 'Sertifikat tersedia', e.title, '/app/certificates'); }
    }
    await log(u.id, 'sertifikat', `Menerbitkan ${n} sertifikat ${e.title}`, e.id);
    return { ok: `${n} sertifikat baru diterbitkan.` };
  });
}
export async function revokeCertificate(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd); await assertEvent(u, 'certificate', 'delete', e.id);
    if (!fd.has('sure')) throw new AppError('Centang konfirmasi dahulu.');
    await q('DELETE FROM certificates WHERE id=$1 AND event_id=$2', [Number(fd.get('id')), e.id]);
    await log(u.id, 'sertifikat', `Mencabut sertifikat di ${e.title}`, e.id);
    return { ok: 'Sertifikat dicabut.' };
  });
}
export async function addReview(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd);
    if (!(await one("SELECT 1 FROM registrations WHERE event_id=$1 AND user_id=$2 AND status='confirmed' AND attended_at IS NOT NULL", [e.id, u.id]))) throw new Denied('Ulasan hanya untuk peserta yang hadir.');
    await q('INSERT INTO reviews(event_id,user_id,rating,comment) VALUES($1,$2,$3,$4) ON CONFLICT (event_id,user_id) DO UPDATE SET rating=$3,comment=$4', [e.id, u.id, int(fd, 'rating', { min: 1, max: 5, label: 'Nilai' }), text(fd, 'comment', { max: 500, required: false })]);
    await log(u.id, 'ulasan', `Mengulas ${e.title}`, e.id);
    return { ok: 'Terima kasih atas ulasannya.' };
  });
}

// ---------- Pengumuman ----------
export async function addAnnouncement(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd); await assertEvent(u, 'announcement', 'create', e.id);
    const audience = oneOf(fd, 'audience', ['public', 'committee']);
    const title = text(fd, 'title', { max: 100, label: 'Judul' });
    await q('INSERT INTO announcements(event_id,author_id,audience,title,body) VALUES($1,$2,$3,$4,$5)', [e.id, u.id, audience, title, text(fd, 'body', { max: 1500, label: 'Isi' })]);
    await notify(audience === 'public' ? await participants(e.id) : await committee(e.id), `Pengumuman: ${title}`, e.title, audience === 'public' ? '/app/registrations' : `/app/events/${e.id}?tab=pengumuman`);
    await log(u.id, 'pengumuman', `Mengirim pengumuman "${title}"`, e.id);
    return { ok: 'Pengumuman terkirim.' };
  });
}
export async function deleteAnnouncement(fd) {
  return run(fd, async (u) => {
    const e = await ev(fd);
    await assertEvent(u, 'announcement', u.perms.announcement?.actions.includes('D') ? 'delete' : 'update', e.id);
    if (!u.perms.announcement.actions.includes('D')) throw new Denied('Role ini tidak boleh menghapus pengumuman.');
    if (!fd.has('sure')) throw new AppError('Centang konfirmasi dahulu.');
    await q('DELETE FROM announcements WHERE id=$1 AND event_id=$2', [Number(fd.get('id')), e.id]);
    await log(u.id, 'pengumuman', 'Menghapus pengumuman', e.id);
    return { ok: 'Pengumuman dihapus.' };
  });
}
