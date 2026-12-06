import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../lib/rules.js';
const now = Date.parse('2026-06-10T00:00:00Z'), d = (n) => new Date(now + n * 864e5);
const ev = { status: 'published', price: 50000, capacity: 2, starts_at: d(5), ends_at: d(6), reg_deadline: d(4) };
test('waktu event', () => {
  assert.equal(R.eventTimes(ev, now), null);
  assert.match(R.eventTimes({ ...ev, reg_deadline: d(9) }, now), /Batas pendaftaran/);
  assert.match(R.eventTimes({ ...ev, status: 'finished' }, now), /belum dimulai/);
});
test('pendaftaran: kuota, tenggat, status', () => {
  assert.equal(R.canRegister(ev, 1, now), null);
  assert.match(R.canRegister(ev, 2, now), /penuh/);
  assert.match(R.canRegister({ ...ev, status: 'cancelled' }, 0, now), /tidak tersedia/);
  assert.match(R.canRegister({ ...ev, ends_at: d(-1) }, 0, now), /selesai/);
});
test('bukti bayar hanya untuk event berbayar yang aktif', () => {
  assert.equal(R.canUploadProof({ status: 'awaiting_payment' }, ev, now), null);
  assert.ok(R.canUploadProof({ status: 'rejected' }, { ...ev, price: 0 }, now));
  assert.ok(R.canUploadProof({ status: 'awaiting_payment' }, { ...ev, status: 'cancelled' }, now));
});
test('batal dan keputusan', () => {
  assert.ok(R.canCancel({ status: 'confirmed', attended_at: d(0) }, ev, now));
  assert.ok(R.canCancel({ status: 'cancelled' }, ev, now));
  assert.match(R.canDecide({ status: 'awaiting_payment' }, ev, 'confirmed'), /bukti/);
  assert.equal(R.canDecide({ status: 'pending', proof_file_id: 1 }, ev, 'confirmed'), null);
  assert.match(R.canDecide({ status: 'confirmed', attended_at: d(0) }, ev, 'rejected'), /hadir/);
});
test('sertifikat tidak untuk event batal', () => {
  assert.ok(R.canCertify({ ...ev, status: 'cancelled', ends_at: d(-1) }, now));
  assert.equal(R.canCertify({ ...ev, status: 'finished' }, now), null);
});
test('jadwal: di dalam event dan ruang tidak bentrok', () => {
  const e = { starts_at: d(0), ends_at: d(2) }, a = { title: 'A', room: 'Aula', starts_at: d(0.1), ends_at: d(0.3) };
  assert.equal(R.sessionFits({ room: 'Studio', starts_at: d(0.1), ends_at: d(0.2) }, e, [a]), null);
  assert.match(R.sessionFits({ room: 'aula ', starts_at: d(0.2), ends_at: d(0.4) }, e, [a]), /sudah dipakai/);
  assert.match(R.sessionFits({ room: '', starts_at: d(3), ends_at: d(4) }, e), /rentang/);
});

test('harga mahasiswa hanya untuk KTM terverifikasi', () => {
  const e = { price: 50000, student_price: 0 };
  assert.deepEqual(R.priceFor(e, true), { amount: 0, type: 'mahasiswa' });
  assert.deepEqual(R.priceFor(e, false), { amount: 50000, type: 'normal' });
  assert.deepEqual(R.priceFor({ price: 50000, student_price: null }, true), { amount: 50000, type: 'normal' });
  assert.deepEqual(R.priceFor({ price: 50000, student_price: 60000 }, true), { amount: 50000, type: 'normal' });
  assert.deepEqual(R.priceFor({ price: 0, student_price: 0 }, true), { amount: 0, type: 'normal' });
  assert.equal(R.priceFor({ price: 75000, student_price: 25000 }, true).amount, 25000);
});
test('NIM dan pengajuan', () => {
  assert.equal(R.normalizeNim(' h071 231001 '), 'H071231001');
  assert.ok(R.validNim('H071231001')); assert.ok(!R.validNim('123')); assert.ok(!R.validNim('H07-1231001'));
  assert.equal(R.canSubmitStudent(null), null); assert.equal(R.canSubmitStudent({ status: 'rejected' }), null);
  assert.ok(R.canSubmitStudent({ status: 'pending' })); assert.ok(R.canSubmitStudent({ status: 'approved' }));
  assert.equal(R.canReviewStudent({ status: 'pending' }, 'approved'), null);
  assert.ok(R.canReviewStudent({ status: 'approved' }, 'approved'));
  assert.equal(R.canReviewStudent({ status: 'approved' }, 'revoked'), null);
  assert.ok(R.canReviewStudent({ status: 'pending' }, 'revoked'));
});
test('tagihan memakai jumlah pendaftaran, bukan harga normal', () => {
  const ev = { price: 50000, status: 'published', ends_at: new Date(Date.now() + 864e5) };
  assert.ok(R.canUploadProof({ status: 'awaiting_payment', amount: 0 }, ev));
  assert.equal(R.canUploadProof({ status: 'awaiting_payment', amount: 25000 }, ev), null);
  assert.equal(R.canDecide({ status: 'pending', amount: 0 }, ev, 'confirmed'), null);
  assert.match(R.canDecide({ status: 'pending', amount: 25000 }, ev, 'confirmed'), /bukti/);
});
