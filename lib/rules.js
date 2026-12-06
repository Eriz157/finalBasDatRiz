// Aturan bisnis murni (tanpa database) supaya bisa diuji: npm test.
// Setiap fungsi mengembalikan pesan penolakan, atau null bila boleh.
const t = (d) => new Date(d).getTime();
const live = (e) => e.status === 'published' || e.status === 'finished';

export function eventTimes({ starts_at, ends_at, reg_deadline, status }, now = Date.now()) {
  if (t(ends_at) < t(starts_at)) return 'Waktu selesai harus setelah waktu mulai.';
  if (t(reg_deadline) > t(ends_at)) return 'Batas pendaftaran tidak boleh melewati waktu selesai event.';
  if (status === 'finished' && t(starts_at) > now) return 'Event yang belum dimulai tidak bisa ditandai selesai.';
  return null;
}
export function canRegister(e, taken, now = Date.now()) {
  if (!e || e.status !== 'published') return 'Event tidak tersedia.';
  if (t(e.ends_at) < now) return 'Event sudah selesai.';
  if (t(e.reg_deadline) < now) return 'Pendaftaran sudah ditutup.';
  if (taken >= e.capacity) return 'Kuota sudah penuh.';
  return null;
}
export function canUploadProof(r, e, now = Date.now()) {
  if (!((r.amount ?? e.price) > 0)) return 'Tidak ada tagihan, jadi bukti pembayaran tidak diperlukan.';
  if (e.status !== 'published' || t(e.ends_at) < now) return 'Event ini sudah tidak menerima pembayaran.';
  if (!['awaiting_payment', 'rejected'].includes(r.status)) return 'Pembayaran tidak sedang ditunggu.';
  return null;
}
export function canCancel(r, e, now = Date.now()) {
  if (r.status === 'cancelled') return 'Pendaftaran sudah dibatalkan.';
  if (r.attended_at) return 'Pendaftaran yang sudah tercatat hadir tidak bisa dibatalkan.';
  if (t(e.starts_at) < now) return 'Pendaftaran tidak bisa diubah setelah event dimulai.';
  return null;
}
export function canDecide(r, e, decision) {
  if (!r || r.status === 'cancelled') return 'Pendaftaran tidak bisa diproses.';
  if (e.status === 'cancelled') return 'Event sudah dibatalkan.';
  if (r.status === decision) return 'Pendaftaran sudah berstatus tersebut.';
  if (decision === 'rejected' && r.attended_at) return 'Peserta sudah tercatat hadir, tidak bisa ditolak.';
  if (decision === 'confirmed' && (r.amount ?? e.price) > 0 && !r.proof_file_id) return 'Belum ada bukti pembayaran dari peserta ini.';
  return null;
}
export const canAttend = (e) => (live(e) ? null : 'Absensi hanya untuk event yang dipublikasikan atau selesai.');
export function canCertify(e, now = Date.now()) {
  if (!live(e)) return 'Event draf atau dibatalkan tidak menerbitkan sertifikat.';
  if (t(e.ends_at) > now && e.status !== 'finished') return 'Sertifikat terbit setelah event selesai.';
  return null;
}
export function sessionFits(s, e, others = []) {
  if (t(s.ends_at) <= t(s.starts_at)) return 'Jam selesai harus setelah jam mulai.';
  if (t(s.starts_at) < t(e.starts_at) || t(s.ends_at) > t(e.ends_at)) return 'Sesi harus berada di dalam rentang waktu event.';
  const room = (s.room || '').trim().toLowerCase();
  const clash = room && others.find((o) => (o.room || '').trim().toLowerCase() === room && t(s.starts_at) < t(o.ends_at) && t(s.ends_at) > t(o.starts_at));
  return clash ? `Ruang ${s.room} sudah dipakai sesi "${clash.title}" di jam itu.` : null;
}

// ---------- Privilege mahasiswa Universitas Hasanuddin ----------
// Harga yang dibayar: harga mahasiswa hanya berlaku bila KTM terverifikasi dan event menyediakannya.
export function priceFor(e, verified) {
  const normal = e.price ?? 0, sp = e.student_price;
  if (verified && sp !== null && sp !== undefined && sp < normal) return { amount: sp, type: 'mahasiswa' };
  return { amount: normal, type: 'normal' };
}
export const hasStudentPrice = (e) => e.student_price !== null && e.student_price !== undefined && e.student_price < (e.price ?? 0);
export const normalizeNim = (s) => String(s ?? '').replace(/\s+/g, '').toUpperCase();
export const validNim = (s) => /^[A-Z0-9]{8,15}$/.test(normalizeNim(s));
export function canSubmitStudent(v) {
  if (v?.status === 'approved') return 'Status mahasiswa kamu sudah terverifikasi.';
  if (v?.status === 'pending') return 'KTM kamu sedang ditinjau. Tunggu hasilnya dulu.';
  return null;
}
export function canReviewStudent(v, decision) {
  if (!v) return 'Pengajuan tidak ditemukan.';
  if (decision === 'revoked') return v.status === 'approved' ? null : 'Hanya status yang sudah disetujui yang bisa dicabut.';
  return v.status === 'pending' ? null : 'Pengajuan ini sudah diproses.';
}
