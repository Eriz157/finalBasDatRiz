'use server';
import bcrypt from 'bcryptjs';
import { q, one, tx } from '@/lib/db';
import { AppError, assertSuper, assertModule } from '@/lib/permissions';
import { run, log, text, password, oneOf, notify, readPhoto } from '@/lib/core';
import { MODULES } from '@/lib/format';

// Tindakan sensitif (ubah role, hapus permanen) wajib konfirmasi password.
async function reauth(u, fd) {
  const r = await one('SELECT password_hash FROM users WHERE id=$1', [u.id]);
  if (!(await bcrypt.compare(String(fd.get('confirm_password') ?? ''), r.password_hash))) throw new AppError('Konfirmasi gagal: password Anda salah.');
}
function sup(u, module, action) { assertSuper(u); assertModule(u, module, action); }

export async function createUser(fd) {
  return run(fd, async (u) => {
    sup(u, 'users', 'create');
    const name = text(fd, 'name', { max: 80, label: 'Nama' }), email = text(fd, 'email', { label: 'Email' }).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new AppError('Format email tidak valid.');
    const hash = await bcrypt.hash(password(fd, 'password'), 10);
    const role = await one("SELECT key FROM roles WHERE key=$1 AND scope='global' AND key<>'super_admin'", [fd.get('role')]);
    if (!role) throw new AppError('Role tidak valid.');
    await tx(async (db) => {
      const { id } = await db.one('INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id', [name, email, hash]);
      await db.q('INSERT INTO user_roles VALUES($1,$2)', [id, role.key]);
    });
    await log(u.id, 'admin', `Membuat akun ${email}`);
    return { ok: 'Akun dibuat.' };
  });
}

export async function toggleUser(fd) {
  return run(fd, async (u) => {
    sup(u, 'users', 'update');
    const id = Number(fd.get('id'));
    if (id === u.id) throw new AppError('Anda tidak bisa menonaktifkan akun sendiri.');
    const t = await one('UPDATE users SET is_active = NOT is_active WHERE id=$1 RETURNING email,is_active', [id]);
    if (!t) throw new AppError('Akun tidak ditemukan.');
    if (!t.is_active) await q('DELETE FROM sessions WHERE user_id=$1', [id]);
    await log(u.id, 'admin', `${t.is_active ? 'Mengaktifkan' : 'Menonaktifkan'} akun ${t.email}`);
    return { ok: 'Status akun diperbarui.' };
  });
}

export async function setRoles(fd) {
  return run(fd, async (u) => {
    sup(u, 'roles', 'update');
    const id = Number(fd.get('id'));
    if (id === u.id) throw new AppError('Anda tidak boleh mengubah role milik sendiri.');
    await reauth(u, fd);
    const valid = (await q("SELECT key FROM roles WHERE scope='global'")).map((r) => r.key);
    const picked = fd.getAll('roles').filter((r) => valid.includes(r));
    await tx(async (db) => {
      await db.q('DELETE FROM user_roles WHERE user_id=$1', [id]);
      for (const r of picked) await db.q('INSERT INTO user_roles VALUES($1,$2)', [id, r]);
    });
    await log(u.id, 'role', `Mengubah role pengguna #${id} menjadi ${picked.join(', ') || '(kosong)'}`);
    await notify(id, 'Role akun diperbarui', 'Cek menu role di dashboard.', '/app');
    return { ok: 'Role diperbarui.' };
  });
}

export async function deleteUser(fd) {
  return run(fd, async (u) => {
    sup(u, 'users', 'delete');
    const id = Number(fd.get('id'));
    if (id === u.id) throw new AppError('Anda tidak bisa menghapus akun sendiri.');
    await reauth(u, fd);
    if (await one('SELECT is_active FROM users WHERE id=$1 AND is_active', [id])) throw new AppError('Nonaktifkan akun terlebih dahulu sebelum menghapus permanen.');
    const t = await one('DELETE FROM users WHERE id=$1 RETURNING email', [id]);
    await log(u.id, 'admin', `Menghapus permanen akun ${t?.email}`);
    return { to: '/app/admin/users', ok: 'Akun dihapus permanen.' };
  });
}

export async function createRole(fd) {
  return run(fd, async (u) => {
    sup(u, 'roles', 'create');
    const key = text(fd, 'key', { max: 30, label: 'Kode' }), name = text(fd, 'name', { max: 40, label: 'Nama role' });
    if (!/^[a-z][a-z0-9_]{2,30}$/.test(key)) throw new AppError('Kode role: huruf kecil, angka, atau garis bawah (min. 3).');
    await q('INSERT INTO roles(key,name,description) VALUES($1,$2,$3)', [key, name, text(fd, 'description', { required: false })]);
    for (const m of Object.keys(MODULES)) await q("INSERT INTO permissions VALUES($1,$2,'',true)", [key, m]);
    await log(u.id, 'role', `Membuat role ${key}`);
    return { ok: 'Role dibuat. Atur permission-nya di bawah.', to: `/app/admin/roles?role=${key}` };
  });
}

export async function savePermissions(fd) {
  return run(fd, async (u) => {
    sup(u, 'roles', 'update');
    const key = String(fd.get('role'));
    if (key === 'super_admin') throw new AppError('Permission Super Admin dikunci agar sistem tidak terkunci.');
    if (!(await one('SELECT 1 FROM roles WHERE key=$1', [key]))) throw new AppError('Role tidak ditemukan.');
    await reauth(u, fd);
    await tx(async (db) => {
      for (const m of Object.keys(MODULES)) {
        // modul sistem hanya untuk Super Admin
        const actions = ['roles', 'settings'].includes(m) ? '' : [...'CRUDA'].filter((a) => fd.has(`${m}_${a}`)).join('');
        await db.q('INSERT INTO permissions VALUES($1,$2,$3,$4) ON CONFLICT (role_key,module) DO UPDATE SET actions=$3, limited=$4', [key, m, actions, fd.has(`${m}_limited`)]);
      }
    });
    await log(u.id, 'role', `Mengubah permission role ${key}`);
    return { ok: 'Permission tersimpan.' };
  });
}

export async function deleteRole(fd) {
  return run(fd, async (u) => {
    sup(u, 'roles', 'delete'); await reauth(u, fd);
    const r = await one('DELETE FROM roles WHERE key=$1 AND NOT is_system RETURNING key', [fd.get('role')]);
    if (!r) throw new AppError('Role bawaan tidak bisa dihapus.');
    await log(u.id, 'role', `Menghapus role ${r.key}`);
    return { to: '/app/admin/roles', ok: 'Role dihapus.' };
  });
}

export async function saveCategory(fd) {
  return run(fd, async (u) => {
    assertSuper(u);
    const name = text(fd, 'name', { max: 40, label: 'Nama kategori' }), color = String(fd.get('color'));
    if (!/^#[0-9a-f]{6}$/i.test(color)) throw new AppError('Warna tidak valid.');
    const id = Number(fd.get('id'));
    if (id) await q('UPDATE categories SET name=$1,color=$2 WHERE id=$3', [name, color, id]);
    else await q('INSERT INTO categories(name,color) VALUES($1,$2)', [name, color]);
    await log(u.id, 'admin', `Menyimpan kategori ${name}`);
    return { ok: 'Kategori tersimpan.' };
  });
}
export async function deleteCategory(fd) {
  return run(fd, async (u) => {
    assertSuper(u);
    if (!fd.has('sure')) throw new AppError('Centang konfirmasi dahulu.');
    await q('DELETE FROM categories WHERE id=$1', [Number(fd.get('id'))]);
    await log(u.id, 'admin', 'Menghapus kategori');
    return { ok: 'Kategori dihapus.' };
  });
}

export async function saveSettings(fd) {
  return run(fd, async (u) => {
    sup(u, 'settings', 'update');
    const v = {
      site_name: text(fd, 'site_name', { max: 40, label: 'Nama situs' }), contact_email: text(fd, 'contact_email', { label: 'Email kontak' }),
      contact_phone: text(fd, 'contact_phone', { max: 30, label: 'Telepon' }), registration_enabled: fd.has('registration_enabled') ? 'true' : 'false',
    };
    for (const [k, val] of Object.entries(v)) await q('INSERT INTO settings VALUES($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2', [k, val]);
    await log(u.id, 'admin', 'Mengubah konfigurasi sistem');
    return { ok: 'Konfigurasi tersimpan.' };
  });
}

export async function closeIssue(fd) {
  return run(fd, async (u) => {
    assertSuper(u);
    const r = await one("UPDATE issues SET status='selesai' WHERE id=$1 RETURNING user_id,subject", [Number(fd.get('id'))]);
    if (r) await notify(r.user_id, 'Laporan diselesaikan', r.subject, '/app/help');
    return { ok: 'Laporan ditandai selesai.' };
  });
}

// ---------- Direktori pemateri (Super Admin): siapa pun boleh, tanpa akun ----------
export async function saveSpeaker(fd) {
  return run(fd, async (u) => {
    assertSuper(u);
    const id = Number(fd.get('id')) || null;
    const v = [text(fd, 'name', { max: 120, label: 'Nama pemateri' }), text(fd, 'expertise', { required: false, max: 120 }), text(fd, 'affiliation', { required: false, max: 120 }), text(fd, 'contact', { required: false, max: 120 }), text(fd, 'bio', { required: false, max: 500 })];
    const photo = await readPhoto(fd);
    if (id) {
      if (!(await one('SELECT 1 FROM speakers WHERE id=$1', [id]))) throw new AppError('Pemateri tidak ditemukan.');
      await q('UPDATE speakers SET name=$1,expertise=$2,affiliation=$3,contact=$4,bio=$5,photo=CASE WHEN $7 THEN NULL ELSE COALESCE($6,photo) END WHERE id=$8', [...v, photo, fd.has('remove_photo') && !photo, id]);
    } else await q('INSERT INTO speakers(name,expertise,affiliation,contact,bio,photo) VALUES($1,$2,$3,$4,$5,$6)', [...v, photo]);
    await log(u.id, 'pemateri', `${id ? 'Mengubah' : 'Menambahkan'} pemateri ${v[0]}`);
    return { ok: id ? 'Data pemateri disimpan.' : 'Pemateri ditambahkan.' };
  });
}
export async function deleteSpeaker(fd) {
  return run(fd, async (u) => {
    assertSuper(u);
    if (!fd.has('sure')) throw new AppError('Centang konfirmasi dahulu.');
    const s = await one('DELETE FROM speakers WHERE id=$1 RETURNING name', [Number(fd.get('id'))]);
    if (!s) throw new AppError('Pemateri tidak ditemukan.');
    await log(u.id, 'pemateri', `Menghapus pemateri ${s.name} dari direktori`);
    return { ok: 'Pemateri dihapus, termasuk dari semua event.' };
  });
}
