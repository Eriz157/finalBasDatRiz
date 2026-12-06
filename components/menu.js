import { has } from '@/lib/permissions';
export function menuFor(u) {
  const k = u.role.key;
  const main = [['/app', 'Dashboard']];
  if (k === 'super_admin') main.push(['/app/admin/users', 'Pengguna'], ['/app/admin/roles', 'Role & permission'], ['/app/events', 'Semua event'], ['/app/students', 'Verifikasi mahasiswa'], ['/app/admin/speakers', 'Pemateri'], ['/app/admin/categories', 'Kategori'], ['/app/admin/analytics', 'Analitik'], ['/app/admin/audit', 'Audit'], ['/app/admin/settings', 'Konfigurasi']);
  else if (k === 'admin_event') main.push(['/app/events', 'Kelola event'], ['/app/students', 'Verifikasi mahasiswa'], ['/app/tasks', 'Tugas panitia'], ['/app/team', 'Koordinasi'], ['/app/users', 'Pengguna']);
  else if (k === 'anggota') main.push(['/app/tasks', 'Tugas saya'], ['/app/team', 'Tim & rapat'], ['/app/events', 'Event saya']);
  else if (k === 'peserta') main.push(['/events', 'Jelajahi event'], ['/app/registrations', 'Pendaftaran'], ['/app/student', 'Status mahasiswa'], ['/app/certificates', 'Sertifikat']);
  else { if (has(u, 'events')) main.push(['/app/events', 'Event']); if (has(u, 'tasks')) main.push(['/app/tasks', 'Tugas']); }
  const universal = [['/app/search', 'Cari'], ['/app/notifications', 'Notifikasi'], ['/app/profile', 'Profil'], ['/app/activity', 'Riwayat'], ['/app/security', 'Keamanan'], ['/app/preferences', 'Preferensi'], ['/app/help', 'Bantuan']];
  return { main, universal };
}
