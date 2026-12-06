'use server';
import bcrypt from 'bcryptjs';
import { q, one, tx } from '@/lib/db';
import { createSession, destroySession, sha, token } from '@/lib/auth';
import { AppError } from '@/lib/permissions';
import { DEMO, demoEnabled } from '@/lib/demo';
import { run, log, text, password, oneOf, notify } from '@/lib/core';

const mail = (fd) => {
  const e = text(fd, 'email', { label: 'Email' }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new AppError('Format email tidak valid.');
  return e;
};

export async function login(fd) {
  return run(fd, async () => {
    const email = mail(fd), pw = String(fd.get('password') ?? '');
    const u = await one('SELECT * FROM users WHERE email=$1', [email]);
    if (u?.locked_until > new Date()) throw new AppError('Terlalu banyak percobaan. Coba lagi dalam 10 menit.');
    if (!u || !(await bcrypt.compare(pw, u.password_hash))) {
      if (u) {
        await q("UPDATE users SET failed_logins=CASE WHEN failed_logins>=4 THEN 0 ELSE failed_logins+1 END, locked_until=CASE WHEN failed_logins>=4 THEN now()+interval '10 minutes' END WHERE id=$1", [u.id]);
        await log(u.id, 'login', 'Percobaan login dengan password salah', null, 'gagal');
      }
      throw new AppError('Email atau password salah.');
    }
    if (!u.is_active) throw new AppError('Akun dinonaktifkan. Hubungi administrator.');
    await q('UPDATE users SET failed_logins=0, locked_until=NULL WHERE id=$1', [u.id]);
    await createSession(u.id);
    await log(u.id, 'login', 'Masuk ke akun');
    return { to: '/app' };
  }, { auth: false });
}

export async function demoLogin(fd) {
  return run(fd, async () => {
    if (!demoEnabled()) throw new AppError('Mode demo tidak aktif.');
    const d = DEMO.find((x) => x.role === fd.get('role'));
    if (!d) throw new AppError('Akun demo tidak dikenal.');
    const u = await one('SELECT id FROM users WHERE email=$1 AND is_active', [d.email]);
    if (!u) throw new AppError('Akun demo belum ada. Jalankan: npm run db:reset');
    await destroySession();
    await createSession(u.id);
    await q('UPDATE sessions SET active_role=$1 WHERE id=(SELECT max(id) FROM sessions WHERE user_id=$2)', [d.role, u.id]);
    await log(u.id, 'login', 'Masuk lewat tombol demo');
    return { to: '/app' };
  }, { auth: false });
}

export async function register(fd) {
  return run(fd, async () => {
    const s = await one("SELECT value FROM settings WHERE key='registration_enabled'");
    if (s?.value === 'false') throw new AppError('Pembuatan akun baru sedang ditutup.');
    const name = text(fd, 'name', { max: 80, label: 'Nama' }), email = mail(fd), hash = await bcrypt.hash(password(fd, 'password'), 10);
    if (await one('SELECT 1 FROM users WHERE email=$1', [email])) throw new AppError('Email sudah terdaftar.');
    const id = await tx(async (db) => {
      const { id } = await db.one('INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id', [name, email, hash]);
      await db.q("INSERT INTO user_roles VALUES($1,'peserta')", [id]); // role ditentukan server
      return id;
    });
    await createSession(id); await log(id, 'akun', 'Mendaftar akun baru');
    await notify(id, 'Selamat datang!', 'Jelajahi event dan daftar yang kamu suka.', '/events');
    return { to: '/app', ok: 'Akun berhasil dibuat.' };
  }, { auth: false });
}

export async function logout(fd) {
  return run(fd, async (u) => { await log(u.id, 'logout', 'Keluar dari akun'); await destroySession(); return { to: '/' }; });
}

export async function forgot(fd) {
  return run(fd, async () => {
    const u = await one('SELECT id FROM users WHERE email=$1 AND is_active', [mail(fd)]);
    if (u) {
      const t = token(24);
      await q('DELETE FROM password_resets WHERE user_id=$1', [u.id]);
      await q("INSERT INTO password_resets VALUES($1,$2,now()+interval '30 minutes')", [sha(t), u.id]);
      // Belum ada layanan email: tautan dicetak di terminal server.
      console.log(`\n[RESET PASSWORD] http://localhost:3000/reset/${t}\n`);
      await log(u.id, 'keamanan', 'Meminta pemulihan password');
    }
    return { ok: 'Jika email terdaftar, tautan pemulihan sudah dibuat. Di mode lokal, lihat terminal server.' };
  }, { auth: false });
}

export async function resetPassword(fd) {
  return run(fd, async () => {
    const pw = password(fd, 'password');
    const r = await one('DELETE FROM password_resets WHERE token_hash=$1 AND expires_at>now() RETURNING user_id', [sha(String(fd.get('token')))]);
    if (!r) throw new AppError('Tautan sudah tidak berlaku. Minta tautan baru.');
    await q('UPDATE users SET password_hash=$1, failed_logins=0, locked_until=NULL WHERE id=$2', [await bcrypt.hash(pw, 10), r.user_id]);
    await q('DELETE FROM sessions WHERE user_id=$1', [r.user_id]);
    await log(r.user_id, 'keamanan', 'Password dipulihkan');
    return { to: '/login', ok: 'Password baru tersimpan. Silakan masuk.' };
  }, { auth: false });
}

export async function switchRole(fd) {
  return run(fd, async (u) => {
    const key = oneOf(fd, 'role', u.roles.map((r) => r.key));
    await q('UPDATE sessions SET active_role=$1 WHERE id=$2', [key, u.session_id]);
    return { to: '/app' };
  });
}

export async function updateProfile(fd) {
  return run(fd, async (u) => {
    const name = text(fd, 'name', { max: 80, label: 'Nama' });
    const phone = text(fd, 'phone', { max: 30, required: false }), bio = text(fd, 'bio', { max: 500, required: false });
    const expertise = text(fd, 'expertise', { max: 100, required: false });
    const f = fd.get('photo'); let photo = null;
    if (f?.size) {
      if (f.size > 500 * 1024 || !/^image\/(png|jpeg|webp)$/.test(f.type)) throw new AppError('Foto harus PNG, JPG, atau WEBP, maksimal 500 KB.');
      photo = `data:${f.type};base64,${Buffer.from(await f.arrayBuffer()).toString('base64')}`;
    }
    await q('UPDATE users SET name=$1,phone=$2,bio=$3,expertise=$4,photo=COALESCE($5,photo) WHERE id=$6', [name, phone, bio, expertise, photo, u.id]);
    await log(u.id, 'profil', 'Memperbarui profil');
    return { ok: 'Profil tersimpan.' };
  });
}

export async function changePassword(fd) {
  return run(fd, async (u) => {
    const row = await one('SELECT password_hash FROM users WHERE id=$1', [u.id]);
    if (!(await bcrypt.compare(String(fd.get('current') ?? ''), row.password_hash))) throw new AppError('Password lama salah.');
    const pw = password(fd, 'password');
    if (pw !== fd.get('confirm')) throw new AppError('Konfirmasi password tidak sama.');
    await q('UPDATE users SET password_hash=$1 WHERE id=$2', [await bcrypt.hash(pw, 10), u.id]);
    await q('DELETE FROM sessions WHERE user_id=$1 AND id<>$2', [u.id, u.session_id]);
    await log(u.id, 'keamanan', 'Mengubah password');
    return { ok: 'Password diubah. Sesi di perangkat lain telah diakhiri.' };
  });
}

export async function revokeSession(fd) {
  return run(fd, async (u) => {
    await q('DELETE FROM sessions WHERE id=$1 AND user_id=$2 AND id<>$3', [Number(fd.get('id')) || 0, u.id, u.session_id]);
    await log(u.id, 'keamanan', 'Mengakhiri sesi login');
    return { ok: 'Sesi diakhiri.' };
  });
}

export async function savePreferences(fd) {
  return run(fd, async (u) => {
    await q('UPDATE users SET theme=$1,notify_event=$2,notify_task=$3 WHERE id=$4', [oneOf(fd, 'theme', ['light', 'dark']), fd.has('notify_event'), fd.has('notify_task'), u.id]);
    return { ok: 'Preferensi tersimpan.' };
  });
}

export async function readNotification(fd) {
  return run(fd, async (u) => {
    if (fd.get('all')) await q('UPDATE notifications SET read_at=now() WHERE user_id=$1 AND read_at IS NULL', [u.id]);
    else await q('UPDATE notifications SET read_at=COALESCE(read_at,now()) WHERE id=$1 AND user_id=$2', [Number(fd.get('id')) || 0, u.id]);
  });
}

export async function reportIssue(fd) {
  return run(fd, async (u) => {
    await q('INSERT INTO issues(user_id,subject,body) VALUES($1,$2,$3)', [u.id, text(fd, 'subject', { max: 120, label: 'Judul' }), text(fd, 'body', { max: 1500, label: 'Penjelasan' })]);
    const admins = await q("SELECT user_id FROM user_roles WHERE role_key='super_admin'");
    await notify(admins.map((a) => a.user_id), 'Laporan masalah baru', `Dari ${u.name}`, '/app/help');
    await log(u.id, 'bantuan', 'Mengirim laporan masalah');
    return { ok: 'Laporan terkirim ke administrator.' };
  });
}
