// DATA DUMMY — ubah file ini sesuka hati, lalu jalankan: npm run db:reset
export const PASSWORD = 'password123';

export const roles = [
  ['super_admin', 'Super Admin', 'Mengelola dan mengawasi seluruh sistem', 'global'],
  ['admin_event', 'Admin Event', 'Mengelola event yang ditugaskan', 'global'],
  ['anggota', 'Anggota Panitia', 'Mengerjakan tugas kepanitiaan', 'event'],
  ['peserta', 'Peserta', 'Menjelajah dan mengikuti event', 'global'],
];

// Matriks permission PRD 4.3; role Ketua Panitia sudah dilebur ke Admin Event (* = akses terbatas)
const order = ['super_admin', 'admin_event', 'anggota', 'peserta'];
export const matrix = {
  users:        ['CRUD', 'R*', '', ''],
  roles:        ['CRUD', '', '', ''],
  events:       ['CRUD', 'CRUD', 'R*', 'R*'],
  registration: ['CRUD', 'CRUD', '', 'CRU*'],
  committee:    ['CRUD', 'CRUD', 'R*', ''],
  tasks:        ['CRUD', 'CRUDA*', 'RU*', ''],
  attendance:   ['CRUD', 'CRUD', 'R*', 'RU*'],
  certificate:  ['CRUD', 'CRUD', '', 'R*'],
  announcement: ['CRUD', 'CRUD', 'R*', 'R*'],
  settings:     ['CRUD', '', '', ''],
};
export const permissions = Object.entries(matrix).flatMap(([module, cells]) =>
  cells.map((c, i) => [order[i], module, c.replace('*', ''), c.endsWith('*')]));

export const users = [
  // key, nama, email, roles global, keahlian, bio
  ['super', 'Sari Wulandari', 'super@kampus.test', ['super_admin'], '', 'Penjaga sistem kampus.'],
  ['admin', 'Bagas Pratama', 'admin@kampus.test', ['admin_event', 'peserta'], '', 'Admin event Pekan Raya.'],
  ['admin2', 'Nadia Rahma', 'admin2@kampus.test', ['admin_event'], '', 'Admin event akademik.'],
  ['anggota', 'Putri Ayu', 'anggota@kampus.test', ['peserta'], '', 'Tim publikasi.'],
  ['anggota2', 'Rizky Maulana', 'anggota2@kampus.test', ['peserta'], '', 'Tim acara.'],
  ['peserta', 'Andi Saputra', 'peserta@kampus.test', ['peserta'], '', 'Mahasiswa semester 3.'],
  ['peserta2', 'Maya Lestari', 'peserta2@kampus.test', ['peserta'], '', ''],
  ['peserta3', 'Fajar Nugroho', 'peserta3@kampus.test', ['peserta'], '', ''],
];

// FOTO PROFIL
// Prioritas: file di db/foto/<kunci>.webp|png|jpg|jpeg. Jika tidak ada, dipakai foto HD dari Unsplash (dimuat browser).
// Kunci = kolom pertama pada daftar users. Ganti ID bila ingin foto lain.
// Pemateri: data event (tanpa akun login). Foto: db/foto/<kunci>.webp
export const speakers = [
  ['pemateri', 'Go Youn Jung B.Ni., E.Riz.', 'Desain Interaksi', 'Peneliti pengalaman pengguna.'],
  ['pemateri2', 'Yoga Permana', 'Kewirausahaan', 'Pendiri studio kecil yang berisik.'],
  ['pemateri3', 'Wounyoung', 'Ilustrasi', 'Menggambar maskot sejak SD.'],
  ['pemateri4', 'Hendra Wijaya', 'Data Sains', 'Suka grafik yang jujur.'],
  ['pemateri5', 'dr. Karina B.Ni., E.Riz.', 'Komunikasi Publik', 'Pembawa acara dan pelatih bicara.'],
];
const us = (id) => `https://images.unsplash.com/photo-${id}?fm=jpg&q=85&w=900&h=1125&fit=crop&crop=faces`;
export const photoUrls = {
  super: us('1573496359142-b8d87734a5a2'), admin: us('1600180758890-6b94519a8ba6'), admin2: us('1438761681033-6461ffad8d80'),
  anggota: us('1544717305-2782549b5136'), anggota2: us('1698510047345-ff32de8a3b74'), peserta: us('1546525848-3ce03ca516f6'),
  peserta2: us('1607529379169-5804750c1f9a'), peserta3: us('1576110598658-096ae24cdb97'),
  pemateri2: us('1695927621677-ec96e048dce2'), pemateri4: us('1608391957733-08caeb461b57'),
};

export const categories = [
  ['Festival', '#ff6fae'], ['Seminar', '#3db2ff'], ['Workshop', '#ffd966'], ['Kompetisi', '#7ee0b8'], ['Seni', '#c9a7ff'],
];

// day = selisih hari dari hari ini saat seeding, supaya data selalu segar
export const events = [
  { slug: 'pekan-raya-kampus', title: 'Pekan Raya Kampus', tagline: 'Dua hari penuh ide, karya, dan keseruan', category: 'Festival', location: 'Lapangan Tengah & Auditorium', day: 20, days: 2, capacity: 500, price: 0, status: 'published', featured: true,
    description: 'Festival tahunan mahasiswa: talkshow, bazar karya, lomba kilat, dan panggung musik. Datang sebagai peserta, pulang membawa teman baru.' },
  { slug: 'lokakarya-ilustrasi-maskot', title: 'Lokakarya Ilustrasi Maskot', tagline: 'Bikin karakter yang punya nyawa', category: 'Workshop', location: 'Studio Kreatif Lt. 2', day: 9, days: 1, capacity: 30, price: 50000, studentPrice: 0, status: 'published',
    description: 'Dari coretan bentuk dasar sampai lembar ekspresi. Bawa tablet atau cukup kertas dan spidol.' },
  { slug: 'seminar-data-untuk-semua', title: 'Seminar Data untuk Semua', tagline: 'Membaca angka tanpa pusing', category: 'Seminar', location: 'Auditorium Utama', day: 14, days: 1, capacity: 200, price: 0, status: 'published',
    description: 'Pengantar santai tentang data sains untuk semua jurusan.' },
  { slug: 'liga-ide-wirausaha', title: 'Liga Ide Wirausaha', tagline: 'Lima menit untuk meyakinkan juri', category: 'Kompetisi', location: 'Aula Fakultas Ekonomi', day: 33, days: 1, capacity: 60, price: 75000, studentPrice: 25000, status: 'published',
    description: 'Kompetisi pitching antar tim mahasiswa dengan mentoring singkat.' },
  { slug: 'malam-apresiasi-seni', title: 'Malam Apresiasi Seni', tagline: 'Panggung terbuka untuk semua', category: 'Seni', location: 'Taman Perpustakaan', day: -12, days: 1, capacity: 150, price: 0, status: 'finished',
    description: 'Pertunjukan musik, puisi, dan pameran mini.' },
  { slug: 'rapat-konsep-dies-natalis', title: 'Dies Natalis (Draf)', tagline: 'Masih disusun', category: 'Festival', location: 'Menyusul', day: 60, days: 1, capacity: 800, price: 0, status: 'draft', description: 'Konsep awal.' },
];

export const eventAdmins = [
  ['pekan-raya-kampus', 'admin'], ['lokakarya-ilustrasi-maskot', 'admin'], ['malam-apresiasi-seni', 'admin'],
  ['seminar-data-untuk-semua', 'admin2'], ['liga-ide-wirausaha', 'admin2'], ['rapat-konsep-dies-natalis', 'admin2'],
];
export const divisions = ['Acara', 'Publikasi', 'Perlengkapan'];
export const members = [
  ['pekan-raya-kampus', 'anggota', 'anggota', 'Publikasi'],
  ['pekan-raya-kampus', 'anggota2', 'anggota', 'Acara'],
  ['seminar-data-untuk-semua', 'anggota2', 'anggota', 'Acara'],
];
// slug, hari ke-, jam mulai, jam selesai, judul, ruang, pemateri
export const program = [
  ['pekan-raya-kampus', 0, '09:00', '10:30', 'Upacara pembukaan & parade maskot', 'Lapangan Tengah', 'pemateri5'],
  ['pekan-raya-kampus', 0, '10:45', '12:00', 'Merancang aplikasi yang ramah manusia', 'Auditorium', 'pemateri'],
  ['pekan-raya-kampus', 0, '13:00', '15:00', 'Klinik ide usaha mahasiswa', 'Ruang Diskusi A', 'pemateri2'],
  ['pekan-raya-kampus', 0, '16:00', '18:00', 'Bazar karya dan permainan', 'Lapangan Tengah', null],
  ['pekan-raya-kampus', 1, '09:00', '11:00', 'Gambar bareng: lahirnya sebuah maskot', 'Studio Kreatif', 'pemateri3'],
  ['pekan-raya-kampus', 1, '13:00', '14:30', 'Cerita dari balik angka', 'Auditorium', 'pemateri4'],
  ['pekan-raya-kampus', 1, '19:00', '21:30', 'Panggung penutup', 'Lapangan Tengah', null],
  ['lokakarya-ilustrasi-maskot', 0, '13:00', '16:00', 'Praktik desain karakter', 'Studio Kreatif', 'pemateri3'],
  ['seminar-data-untuk-semua', 0, '09:00', '12:00', 'Data untuk pemula', 'Auditorium Utama', 'pemateri4'],
  ['malam-apresiasi-seni', 0, '18:00', '21:00', 'Panggung terbuka', 'Taman', 'pemateri'],
];
// Verifikasi mahasiswa Unhas: user, NIM, status, catatan
export const students = [
  ['peserta', 'H071231001', 'approved', ''],
  ['peserta2', 'H071231045', 'pending', ''],
];
// slug, user, status, hadir
export const registrations = [
  ['pekan-raya-kampus', 'peserta', 'confirmed', false],
  ['pekan-raya-kampus', 'peserta2', 'confirmed', false],
  ['pekan-raya-kampus', 'peserta3', 'pending', false],
  ['lokakarya-ilustrasi-maskot', 'peserta', 'confirmed', false],
  ['lokakarya-ilustrasi-maskot', 'peserta2', 'confirmed', false],
  ['liga-ide-wirausaha', 'peserta3', 'awaiting_payment', false],
  ['liga-ide-wirausaha', 'peserta2', 'awaiting_payment', false],
  ['seminar-data-untuk-semua', 'peserta3', 'confirmed', false],
  ['malam-apresiasi-seni', 'peserta', 'confirmed', true],
  ['malam-apresiasi-seni', 'peserta2', 'confirmed', true],
  ['malam-apresiasi-seni', 'peserta3', 'confirmed', false],
];
// slug, penerima, divisi, judul, status, progres, deadline (hari)
export const tasks = [
  ['pekan-raya-kampus', 'anggota', 'Publikasi', 'Desain poster utama', 'submitted', 100, 3],
  ['pekan-raya-kampus', 'anggota', 'Publikasi', 'Jadwal unggahan media sosial', 'in_progress', 45, 6],
  ['pekan-raya-kampus', 'anggota2', 'Acara', 'Susun rundown hari pertama', 'revision', 70, 2],
  ['pekan-raya-kampus', 'anggota2', 'Acara', 'Cari MC cadangan', 'todo', 0, 10],
  ['pekan-raya-kampus', 'anggota', 'Publikasi', 'Rilis pers kampus', 'approved', 100, -2],
  ['seminar-data-untuk-semua', 'anggota2', 'Acara', 'Konfirmasi ruang auditorium', 'in_progress', 50, 4],
];
