// Tombol demo: aktif otomatis di mode development. Di production hanya jika DEMO_LOGIN=true.
export const demoEnabled = () => process.env.DEMO_LOGIN === 'true' || (process.env.NODE_ENV !== 'production' && process.env.DEMO_LOGIN !== 'false');
// Hanya akun dummy berikut yang bisa dimasuki tanpa password.
export const DEMO = [
  { role: 'super_admin', email: 'super@kampus.test', label: 'Super Admin', desc: 'Atur seluruh sistem', color: '#ffe27a', face: 1 },
  { role: 'admin_event', email: 'admin@kampus.test', label: 'Admin Event', desc: 'Kelola event dan panitia', color: '#ff9ec7', face: 2 },
  { role: 'anggota', email: 'anggota@kampus.test', label: 'Anggota Panitia', desc: 'Kerjakan tugas tim', color: '#9fd8ff', face: 5 },
  { role: 'peserta', email: 'peserta@kampus.test', label: 'Peserta', desc: 'Daftar dan ambil tiket', color: '#a8efd3', face: 7 },
];
