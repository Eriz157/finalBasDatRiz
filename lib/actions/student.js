'use server';
import { q, one, tx } from '@/lib/db';
import { AppError, Denied } from '@/lib/permissions';
import * as R from '@/lib/rules';
import { run, log, notify, text, saveFile } from '@/lib/core';
import { token } from '@/lib/auth';

const staff = (u) => ['super_admin', 'admin_event'].includes(u.role.key);

// Peserta mengajukan verifikasi mahasiswa Universitas Hasanuddin (NIM + foto KTM).
export async function submitStudent(fd) {
  return run(fd, async (u) => {
    if (u.role.key !== 'peserta') throw new Denied('Pengajuan dibuat dari role Peserta.');
    const nim = R.normalizeNim(text(fd, 'nim', { max: 20, label: 'NIM' }));
    if (!R.validNim(nim)) throw new AppError('NIM harus 8 sampai 15 huruf atau angka, tanpa spasi atau tanda baca.');
    const old = await one('SELECT * FROM student_verifications WHERE user_id=$1', [u.id]);
    const no = R.canSubmitStudent(old); if (no) throw new AppError(no);
    try {
      await tx(async (db) => {
        const f = await saveFile(db, u.id, fd.get('ktm'), { types: /^image\/(png|jpeg|webp)$/ });
        await db.q(`INSERT INTO student_verifications(user_id,nim,ktm_file_id,status) VALUES($1,$2,$3,'pending')
          ON CONFLICT (user_id) DO UPDATE SET nim=$2, ktm_file_id=$3, status='pending', note='', reviewed_by=NULL, reviewed_at=NULL, updated_at=now()`, [u.id, nim, f]);
      });
    } catch (e) { if (e.code === '23505') throw new AppError('NIM ini sedang dipakai akun lain. Hubungi panitia bila itu NIM kamu.'); throw e; }
    const to = (await q("SELECT user_id id FROM user_roles WHERE role_key IN ('super_admin','admin_event')")).map((r) => r.id);
    await notify(to, 'Pengajuan verifikasi mahasiswa', `${u.name} mengajukan verifikasi KTM.`, '/app/students');
    await log(u.id, 'mahasiswa', 'Mengajukan verifikasi mahasiswa Unhas');
    return { ok: 'KTM terkirim. Kamu akan diberi kabar setelah ditinjau.' };
  });
}

// Terapkan atau tarik harga mahasiswa pada pendaftaran yang belum lunas.
async function reprice(db, userId, verified) {
  const regs = await db.q(`SELECT r.id, r.status, r.ticket_code, e.price, e.student_price, e.title, e.id eid FROM registrations r JOIN events e ON e.id=r.event_id
    WHERE r.user_id=$1 AND r.status IN ('awaiting_payment','pending') AND e.status='published' AND e.ends_at>now()`, [userId]);
  const changed = [];
  for (const r of regs) {
    const p = R.priceFor(r, verified);
    if (verified && p.type === 'mahasiswa') {
      if (p.amount === 0) await db.q("UPDATE registrations SET amount=0, price_type='mahasiswa', status='confirmed', ticket_code=COALESCE(ticket_code,$2) WHERE id=$1", [r.id, 'TKT-' + token(4).toUpperCase()]);
      else if (r.status === 'awaiting_payment') await db.q("UPDATE registrations SET amount=$2, price_type='mahasiswa' WHERE id=$1", [r.id, p.amount]);
      else continue; // bukti sudah dikirim untuk harga normal: panitia menyetujui seperti biasa
      changed.push({ ...r, amount: p.amount });
    } else if (!verified) {
      const q2 = await db.q("SELECT 1 FROM registrations WHERE id=$1 AND price_type='mahasiswa'", [r.id]);
      if (!q2.length) continue;
      await db.q("UPDATE registrations SET amount=$2, price_type='normal', status='awaiting_payment', proof_file_id=NULL WHERE id=$1", [r.id, r.price]);
      changed.push({ ...r, amount: r.price });
    }
  }
  return changed;
}

export async function decideStudent(fd) {
  return run(fd, async (u) => {
    if (!staff(u)) throw new Denied('Khusus pengelola.');
    const decision = String(fd.get('decision'));
    if (!['approved', 'rejected', 'revoked'].includes(decision)) throw new AppError('Keputusan tidak valid.');
    const note = text(fd, 'note', { max: 200, required: decision !== 'approved', label: 'Alasan' });
    let who, changed = [];
    await tx(async (db) => {
      const v = await db.one('SELECT * FROM student_verifications WHERE id=$1 FOR UPDATE', [Number(fd.get('id'))]);
      const no = R.canReviewStudent(v, decision); if (no) throw new AppError(no);
      await db.q('UPDATE student_verifications SET status=$1, note=$2, reviewed_by=$3, reviewed_at=now(), updated_at=now() WHERE id=$4', [decision, note, u.id, v.id]);
      if (decision === 'approved') changed = await reprice(db, v.user_id, true);
      if (decision === 'revoked') changed = await reprice(db, v.user_id, false);
      who = v.user_id;
    });
    const msg = { approved: 'Status mahasiswa Unhas terverifikasi. Harga khusus berlaku.', rejected: `Verifikasi ditolak: ${note}`, revoked: `Status mahasiswa dicabut: ${note}` }[decision];
    await notify(who, decision === 'approved' ? 'Verifikasi mahasiswa disetujui' : decision === 'rejected' ? 'Verifikasi mahasiswa ditolak' : 'Status mahasiswa dicabut', msg, '/app/student');
    for (const r of changed) await notify(who, r.amount === 0 && decision === 'approved' ? 'Tiket gratis sudah terbit' : 'Tagihan berubah', `${r.title}: ${r.amount ? 'Rp' + r.amount.toLocaleString('id-ID') : 'Gratis'}`, '/app/registrations');
    await log(u.id, 'mahasiswa', `${{ approved: 'Menyetujui', rejected: 'Menolak', revoked: 'Mencabut' }[decision]} verifikasi mahasiswa #${fd.get('id')}`);
    return { ok: decision === 'approved' ? `Disetujui.${changed.length ? ` ${changed.length} pendaftaran disesuaikan.` : ''}` : 'Keputusan tersimpan.' };
  });
}
