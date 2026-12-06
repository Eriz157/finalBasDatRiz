<h1 align="center">🎉 SerunyaKampus</h1>
<img width="1176" height="732" alt="Screenshot 2026-12-06 at 22 33 27" src="https://github.com/user-attachments/assets/f4c87076-1f70-4f04-83f7-fa09a2ee57fa" />

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React">
  <img src="https://img.shields.io/badge/JavaScript-ES2023-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/PostgreSQL-13+-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Node.js-20.9+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/CSS-Custom-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS">
</p>

<h3 align="center">
Sistem manajemen event kampus: dari pendaftaran peserta, tiket QR, tugas panitia, absensi, hingga sertifikat, dalam satu aplikasi.
</h3>

<p align="center">
  <a href="#-fitur">📋 Fitur</a> ·
  <a href="#-instalasi">🚀 Instalasi</a> ·
  <a href="#-kontribusi">🤝 Kontribusi</a>
</p>

---

## 📋 Daftar Isi

- [🎯 Tentang Proyek](#-tentang-proyek)
- [🖼 Tampilan](#-tampilan)
- [✨ Fitur](#-fitur)
- [🧰 Teknologi yang Digunakan](#-teknologi-yang-digunakan)
- [💻 Persyaratan Sistem](#-persyaratan-sistem)
- [🚀 Instalasi](#-instalasi)
- [🔧 Konfigurasi](#-konfigurasi)
- [📁 Struktur Proyek](#-struktur-proyek)
- [📖 Penggunaan](#-penggunaan)
- [📚 Dokumentasi](#-dokumentasi)
- [🧪 Pengujian](#-pengujian)
- [🆘 Masalah Umum](#-masalah-umum)
- [🤝 Kontribusi](#-kontribusi)
- [👤 Kontak](#-kontak)

---

## 🎯 Tentang Proyek

**SerunyaKampus** adalah *Campus Event Management System* berbasis web yang dibuat sesuai PRD versi 1.0. Penyelenggara dapat membuat event, menyusun panitia dan tugas, membuka pendaftaran, mencatat pembayaran, mengabsen peserta, hingga menerbitkan sertifikat. Peserta dapat menjelajahi event, mendaftar, mengunggah bukti bayar, mengambil tiket, dan mengunduh sertifikat.

Platform ini memiliki lima peran (guest, peserta, anggota panitia, admin event, super admin) dengan otorisasi yang selalu dicek di server, termasuk pembatasan data per event.

### 🎯 Tujuan
- 🎫 Mempermudah mahasiswa menemukan dan mendaftar event kampus
- 🧑‍🤝‍🧑 Merapikan kerja panitia lewat divisi, tugas, rapat, dan pengumuman
- 📋 Mengelola pendaftaran, pembayaran, dan absensi tanpa spreadsheet terpisah
- 🛡️ Menjaga akses tetap tepat sasaran lewat permission yang bisa diatur Super Admin

### ⭐ Nilai Inti
- ✅ **Otorisasi di Server** - Setiap aksi tulis divalidasi di `lib/actions/`, bukan hanya menyembunyikan tombol
- ✅ **Data-Level Authorization** - Admin Event hanya mengelola event yang ditugaskan kepadanya
- ✅ **Permission Dinamis** - Matriks permission tersimpan di database dan dapat diubah Super Admin
- ✅ **Banyak Peran per Pengguna** - Satu akun bisa menjadi peserta sekaligus panitia, lalu berpindah peran aktif
- ✅ **Aturan Bisnis Teruji** - Logika pendaftaran, pembayaran, dan sertifikat dipisah di `lib/rules.js` dan diuji otomatis
- ✅ **Tanpa Layanan Eksternal** - Cukup Node.js dan PostgreSQL; foto dummy dan ilustrasi tersedia lokal

---

## 🖼 Tampilan

> 📸 Tambahkan tangkapan layar aplikasi di bagian ini, misalnya dengan menaruh gambar di `docs/screenshots/` lalu menautkannya.

### Tiket
<img width="1434" height="791" alt="Screenshot 2026-12-06 at 22 35 15" src="https://github.com/user-attachments/assets/07902a48-bb83-4a13-b0c3-98c4edb58001" />

### Daftar event
<img width="1440" height="718" alt="Screenshot 2026-12-06 at 22 34 42" src="https://github.com/user-attachments/assets/9f018adc-e354-47ad-b595-76a4a4689524" />

### Pemateri
<img width="1440" height="807" alt="Screenshot 2026-12-06 at 22 36 22" src="https://github.com/user-attachments/assets/a4e4d890-e7d7-4679-ba2e-3ecb68ce5fc2" />

### Program Acara
<img width="1440" height="707" alt="Screenshot 2026-12-06 at 22 36 50" src="https://github.com/user-attachments/assets/666f7ed6-6b53-4526-bbf6-ddde39c088bc" />

---

## ✨ Fitur

### 🎫 Event dan Pendaftaran
- 🗓️ **Event publik** - Daftar event dengan pencarian dan kategori, serta halaman detail dengan jadwal sesi dan pemateri
- 📝 **Pendaftaran peserta** - Dengan kuota, batas waktu pendaftaran, dan catatan peserta
- 💳 **Pembayaran manual** - Peserta mengunggah bukti bayar, panitia menyetujui atau menolak
- 🎟️ **Tiket QR** - Kode tiket unik dengan tampilan tiket 3D
- ❌ **Pembatalan** - Peserta dapat membatalkan sesuai aturan event
- 📤 **Ekspor CSV** - Daftar peserta per event untuk laporan panitia

### 🎓 Privilege Mahasiswa Universitas Hasanuddin
- 💰 **Harga mahasiswa Unhas** - Diisi di form event (kosong = tanpa potongan, 0 = gratis)
- 🪪 **Verifikasi KTM** - Peserta mengisi NIM dan mengunggah foto KTM, panitia menyetujui di halaman **Verifikasi mahasiswa**
- 🔁 **Tagihan menyesuaikan** - Tagihan yang belum lunas ikut berubah; bila jadi gratis, tiket langsung terbit
- 🔒 **Satu NIM, satu akun aktif**

### 🧑‍🤝‍🧑 Kepanitiaan
- 🧩 **Divisi dan anggota** - Susun panitia per event
- ✅ **Tugas** - Penugasan, pembaruan progres, lalu persetujuan atau revisi oleh Admin Event
- 📅 **Rapat** dan 💬 **pesan** panitia
- 📢 **Pengumuman** untuk peserta dan panitia

### 🎤 Pemateri
- 🗂️ **Direktori pemateri** - Nama, foto, keahlian, asal instansi, dan kontak (termasuk dari luar kampus)
- ➕ **Tambah ke event** - Pilih dari direktori atau buat pemateri baru langsung dari tab Pemateri
- ℹ️ Pemateri **bukan role** dan tidak punya akun masuk

### 📍 Absensi dan Sertifikat
- 🙋 **Absensi** - Ditandai panitia atau mandiri lewat kode absensi
- 🏅 **Sertifikat** - Diterbitkan untuk peserta yang hadir, dapat dicabut, dan memiliki halaman verifikasi publik
- ⭐ **Ulasan** peserta setelah event selesai

### 🛡️ Administrasi
- 👥 **Manajemen pengguna** - Buat akun, aktif/nonaktif, atur role
- 🔐 **Role dan permission** - Buat role baru dan atur matriks akses
- 🏷️ **Kategori**, ⚙️ **konfigurasi situs**, 📊 **analitik**, 🧾 **audit aktivitas**, dan 🛠️ **laporan masalah**
- 🔑 **Keamanan akun** - Ganti password, lupa password, daftar sesi aktif yang bisa dicabut, dan penguncian 10 menit setelah 5 kali salah password

### 🎨 UI/UX
- 🔎 **Lompat cepat** - **Ctrl K** (atau `/`) membuka pencarian cepat
- 🧭 **Navigasi** - Tombol **Kembali** dan jejak halaman di dashboard, daftar event, dan detail event
- 🔔 **Notifikasi** dan preferensi pengguna
- 🎭 **Tombol demo** - Masuk sekali klik untuk setiap role

---

## 🧰 Teknologi yang Digunakan

### 🔧 Backend

![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&logo=nextdotjs&logoColor=white)  - Framework fullstack (App Router, Server Actions, Route Handlers)

![Node.js](https://img.shields.io/badge/Node.js-20.9+-339933?style=flat-square&logo=nodedotjs&logoColor=white)  - Runtime JavaScript

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-13+-4169E1?style=flat-square&logo=postgresql&logoColor=white)  - Sistem manajemen database

![node-postgres](https://img.shields.io/badge/pg-8.x-336791?style=flat-square&logo=postgresql&logoColor=white)  - Driver PostgreSQL

### 🎨 Frontend

![React](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB)  - Library antarmuka

![CSS](https://img.shields.io/badge/CSS-Custom-1572B6?style=flat-square&logo=css3&logoColor=white)  - Satu berkas `globals.css` untuk seluruh gaya

![Fontsource](https://img.shields.io/badge/Fontsource-Nunito_·_Titan_One-4285F4?style=flat-square&logo=googlefonts&logoColor=white)  - Tipografi yang dibundel lokal

![QRCode](https://img.shields.io/badge/qrcode-1.5-000000?style=flat-square&logo=qr&logoColor=white)  - Pembuat QR untuk tiket

### 🔐 Keamanan

![Sessions](https://img.shields.io/badge/Session-Cookie_httpOnly-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)  - Sesi tersimpan di database (token di-hash), berlaku 7 hari

![bcrypt](https://img.shields.io/badge/bcryptjs-3.x-003A70?style=flat-square&logo=letsencrypt&logoColor=white)  - Hash kata sandi

---

## 💻 Persyaratan Sistem

![Node.js](https://img.shields.io/badge/Node.js-%3E%3D%2020.9-339933?style=flat-square&logo=nodedotjs&logoColor=white)

![NPM](https://img.shields.io/badge/NPM-%3E%3D%2010-CB3837?style=flat-square&logo=npm&logoColor=white)

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-%3E%3D%2013-4169E1?style=flat-square&logo=postgresql&logoColor=white)

Cek versi dengan `node -v` dan `psql --version`. PostgreSQL harus sedang menyala.

---

## 🚀 Instalasi

### 1️⃣ Clone Repository

```bash
git clone https://github.com/USERNAME/campus-event.git
cd campus-event
```

> Ganti `USERNAME` dengan nama akun GitHub Anda, atau lewati langkah ini bila proyek sudah ada di komputer.

### 2️⃣ Install Dependencies

```bash
npm install
```

### 3️⃣ Setup Environment

```bash
# Mac / Linux
cp .env.example .env

# Windows (CMD)
copy .env.example .env
```

> Gunakan nama **`.env`**. File berawalan titik tersembunyi di Finder (Mac: **Cmd + Shift + .**) dan File Explorer (Windows: *View → Hidden items*).

### 4️⃣ Konfigurasi Database

Edit `.env` dan sesuaikan user serta password PostgreSQL Anda:

```env
DATABASE_URL=postgresql://postgres:PASSWORD@localhost:5432/campus_event
```

Jika kata sandi memuat karakter khusus, tulis dalam bentuk URL (`@` menjadi `%40`, `#` menjadi `%23`, `/` menjadi `%2F`).

> Database `campus_event` **dibuat otomatis** oleh `db:migrate` bila belum ada, jadi tidak perlu dibuat manual.

### 5️⃣ Siapkan Tabel dan Data

```bash
# Buat database + tabel + data dummy
npm run db:migrate

# Periksa koneksi, tabel, dan integritas dasar
npm run db:check
```

> ⚠️ `npm run db:reset` **menghapus seluruh isi database** lalu membangunnya ulang. Gunakan hanya untuk database lokal.

### 6️⃣ Jalankan Server

```bash
# Pengembangan
npm run dev

# Produksi
npm run build
npm start
```

🌐 Akses aplikasi di: `http://localhost:3000`

---

## 🔧 Konfigurasi

### 🔑 Kredensial Demo

Tersedia setelah menjalankan `db:migrate` (data dummy diisi bila tabel masih kosong). Password semua akun: `password123`.

|            Peran            |         Email         |
|-----------------------------|-----------------------|
| 👑 Super Admin              | `super@kampus.test`   |
| 🧑‍💼 Admin Event (+ Peserta)  | `admin@kampus.test`   |
| 🧑‍🔧 Anggota Panitia (+ Peserta) | `anggota@kampus.test` |
| 🎓 Peserta (KTM terverifikasi) | `peserta@kampus.test` |
| 🎓 Peserta (KTM menunggu tinjauan) | `peserta2@kampus.test` |

> 🔑 Kode absensi event **Pekan Raya Kampus**: `SERU24`. Tanggal event dummy dihitung dari hari saat data diisi.

> 🔒 Untuk produksi, ganti seluruh kata sandi demo dan pastikan tombol demo mati (lihat tabel di bawah).

### Environment Variables

|      Variabel     |                                         Fungsi                                          |
|-------------------|-----------------------------------------------------------------------------------------|
| `DATABASE_URL`    | Alamat koneksi PostgreSQL                                                               |
| `DEMO_LOGIN`      | `true` menyalakan tombol demo di production, `false` mematikannya di development       |
| `COOKIE_SECURE`   | Isi `true` bila situs dilayani lewat HTTPS agar cookie sesi hanya dikirim lewat HTTPS   |

### 🎭 Tombol Demo

Di halaman **Masuk** dan beranda (bagian *Coba jadi siapa saja*) ada tombol masuk sekali klik untuk tiap role.

- `npm run dev`: aktif otomatis. Matikan dengan `DEMO_LOGIN=false` di `.env`.
- `npm start` (production): mati. Nyalakan dengan `DEMO_LOGIN=true`.

> ⚠️ **Jangan nyalakan di website publik**, karena siapa pun bisa masuk sebagai Super Admin.

### Perintah npm

|          Perintah         |                                       Fungsi                                        |
|---------------------------|-------------------------------------------------------------------------------------|
| `npm run dev`             | Server pengembangan                                                                 |
| `npm run build` / `npm start` | Build dan jalankan produksi                                                     |
| `npm run db:migrate`      | Buat database bila belum ada, jalankan migrasi, isi data dummy bila kosong          |
| `npm run db:seed`         | Isi data dummy bila tabel masih kosong                                              |
| `npm run db:reset`        | **HAPUS** semua data lalu bangun ulang (hanya untuk database lokal)                 |
| `npm run db:foto`         | Perbarui nama dan foto akun dummy tanpa menghapus data lain                         |
| `npm run db:check`        | Periksa koneksi, tabel, jumlah baris, dan integritas dasar                          |
| `npm test`                | Jalankan uji aturan bisnis di `lib/rules.js`                                        |

---

## 📁 Struktur Proyek

### 📂 Direktori Utama

**`app/`** - Halaman publik dan dashboard (server component)

**`components/`** - Komponen antarmuka bersama, ilustrasi SVG, dan tiket 3D

**`lib/`** - Koneksi database, autentikasi, permission, aturan bisnis, dan aksi tulis

**`db/`** - Migrasi SQL, data dummy, dan foto dummy

**`scripts/`** - Perintah migrate, seed, reset, check, dan foto

```
campus-event/
├── app/
│   ├── page.js                    # Beranda publik
│   ├── events/                    # Daftar dan detail event publik
│   ├── login/ register/ forgot/ reset/
│   ├── certificate/[code]/        # Verifikasi sertifikat publik
│   ├── files/[id]/                # Unduh berkas (dijaga otorisasi)
│   ├── app/                       # Dashboard setelah login
│   │   ├── page.js                # Ringkasan sesuai role
│   │   ├── events/                # Kelola event (+ ekspor CSV)
│   │   ├── registrations/ tickets/
│   │   ├── tasks/ team/
│   │   ├── certificates/
│   │   ├── student/ students/     # Status & verifikasi mahasiswa
│   │   ├── notifications/ search/ help/
│   │   ├── profile/ preferences/ security/
│   │   └── admin/                 # users, roles, categories, speakers,
│   │                              # analytics, audit, settings
│   ├── globals.css                # Seluruh gaya
│   └── layout.js
├── components/
│   ├── art.jsx                    # Ilustrasi SVG
│   ├── tiket3d.jsx                # Tiket 3D
│   ├── sidenav.jsx  menu.js       # Navigasi dashboard
│   ├── eventform.jsx  taskform.jsx
│   └── ui.jsx  ux.jsx  ...
├── lib/
│   ├── actions/                   # Semua aksi tulis (divalidasi di server)
│   │   ├── account.js  admin.js  committee.js
│   │   └── events.js   student.js
│   ├── permissions.js             # Matriks permission + Data-Level Authorization
│   ├── rules.js                   # Aturan bisnis murni (diuji)
│   ├── auth.js  db.js  core.js  format.js  demo.js
├── db/
│   ├── migrations/                # 001_init.sql ... 005_mahasiswa_unhas.sql
│   ├── dummy-data.mjs             # File data dummy
│   └── foto/                      # Foto profil dummy (.webp)
├── scripts/
│   ├── db.mjs                     # migrate, seed, reset, check, foto
│   └── foto.mjs
├── test/rules.test.mjs
├── .env.example
├── package.json
└── README.md
```

### 📄 File Penting

![001_init.sql](https://img.shields.io/badge/db/migrations-Skema%20Database-4169E1?style=flat-square&logo=postgresql&logoColor=white)  - Definisi tabel dan migrasi berurutan

![dummy-data.mjs](https://img.shields.io/badge/db/dummy--data.mjs-Data%20Dummy-F7DF1E?style=flat-square&logo=javascript&logoColor=black)  - Ubah lalu jalankan `npm run db:reset`

![permissions.js](https://img.shields.io/badge/lib/permissions.js-Otorisasi-FF6B6B?style=flat-square&logo=javascript&logoColor=white)  - Matriks permission dan cakupan data per role

![rules.js](https://img.shields.io/badge/lib/rules.js-Aturan%20Bisnis-339933?style=flat-square&logo=javascript&logoColor=white)  - Logika yang bisa diuji tanpa database

![.env.example](https://img.shields.io/badge/.env.example-Konfigurasi-FF6B6B?style=flat-square&logo=dotenv&logoColor=white)  - Template environment

---

## 📖 Penggunaan

### 🌐 Untuk Guest
1. 🏠 Menjelajahi Beranda
2. 🗓️ Melihat daftar dan detail event
3. 🏅 Memverifikasi sertifikat lewat kodenya
4. 🔐 **Masuk** atau **Daftar** untuk mengikuti event

### 🎓 Untuk Peserta
1. 📝 Mendaftar event dan mengunggah bukti bayar
2. 🎟️ Mengambil tiket QR setelah pembayaran disetujui
3. 🙋 Absen mandiri dengan kode absensi saat event berlangsung
4. 🏅 Mengunduh sertifikat dan ⭐ memberi ulasan
5. 🪪 **Status mahasiswa** - Mengisi NIM dan mengunggah KTM untuk harga mahasiswa Unhas

### 🧑‍🔧 Untuk Anggota Panitia
1. ✅ Melihat dan mengerjakan tugas, memperbarui progres, mengirim hasil
2. 📅 Melihat rapat, 📢 pengumuman, dan anggota tim

### 🧑‍💼 Untuk Admin Event
1. 🗓️ **Kelola event** - Informasi, jadwal, pemateri, peserta, panitia, pengumuman, absensi, dan sertifikat
2. 💳 Menyetujui atau menolak pembayaran, serta memverifikasi mahasiswa
3. ✅ Membagi tugas ke divisi dan menyetujui hasilnya
4. Hanya untuk **event yang ditugaskan** kepadanya

### 👑 Untuk Super Admin
1. 👥 Mengelola pengguna dan role, serta mengubah matriks permission
2. 🎤 Mengisi direktori pemateri, kategori, dan konfigurasi sistem
3. 📊 Melihat analitik dan audit aktivitas
4. 🛠️ Menangani laporan masalah dari pengguna

### 🛡️ Ringkasan Otoritas

Matriks bawaan (`C` = buat, `R` = lihat, `U` = ubah, `D` = hapus, `A` = setujui, `*` = terbatas pada data miliknya atau event yang ditugaskan):

|     Modul     | Super Admin | Admin Event | Anggota | Peserta |
|---------------|-------------|-------------|---------|---------|
| Pengguna      | CRUD        | R*          | -       | -       |
| Role          | CRUD        | -           | -       | -       |
| Event         | CRUD        | CRUD        | R*      | R*      |
| Pendaftaran   | CRUD        | CRUD        | -       | CRU*    |
| Panitia       | CRUD        | CRUD        | R*      | -       |
| Tugas         | CRUD        | CRUDA*      | RU*     | -       |
| Absensi       | CRUD        | CRUD        | R*      | RU*     |
| Sertifikat    | CRUD        | CRUD        | -       | R*      |
| Pengumuman    | CRUD        | CRUD        | R*      | R*      |
| Konfigurasi   | CRUD        | -           | -       | -       |

> Matriks tersimpan di database dan dapat diubah Super Admin. Aturan kepemilikan (tugas sendiri, pendaftaran sendiri, event yang ditugaskan) tetap dikunci di kode.

---

## 📚 Dokumentasi

### 🗄️ Skema Database

|              Tabel              |                                  Isi                                  |
|---------------------------------|-----------------------------------------------------------------------|
| `users`, `user_roles`           | Akun dan role global (satu akun boleh punya banyak role)              |
| `roles`, `permissions`          | Daftar role dan matriks permission                                    |
| `sessions`, `password_resets`   | Sesi login dan token reset password                                   |
| `categories`                    | Kategori event                                                        |
| `events`, `event_admins`        | Event dan admin yang ditugaskan                                       |
| `sessions_program`              | Jadwal sesi dalam event                                               |
| `speakers`, `event_speakers`    | Direktori pemateri dan penempatannya di event                         |
| `divisions`, `event_members`    | Divisi dan keanggotaan panitia per event                              |
| `registrations`                 | Pendaftaran, tagihan, status pembayaran, tiket, dan kehadiran         |
| `student_verifications`         | Pengajuan verifikasi mahasiswa Unhas (NIM dan KTM)                    |
| `certificates`, `reviews`       | Sertifikat dan ulasan peserta                                         |
| `tasks`, `task_updates`         | Tugas panitia dan riwayat progresnya                                  |
| `meetings`, `messages`          | Rapat dan pesan panitia                                               |
| `announcements`, `notifications`| Pengumuman dan notifikasi                                             |
| `files`, `materials`            | Berkas unggahan (bukti bayar, KTM) dan materi event                   |
| `activity_logs`, `issues`       | Audit aktivitas dan laporan masalah                                   |
| `settings`                      | Konfigurasi situs                                                     |

Skema dibangun bertahap lewat `db/migrations/001_init.sql` sampai `005_mahasiswa_unhas.sql`.

### 🔄 Status Penting

|        Objek        |                                Nilai status                                |
|---------------------|----------------------------------------------------------------------------|
| Event               | `draft`, `published`, `finished`, `cancelled`                              |
| Pendaftaran         | `awaiting_payment`, `pending`, `confirmed`, `rejected`, `cancelled`        |
| Tugas               | `todo`, `in_progress`, `submitted`, `revision`, `approved`                 |

### 🖼️ Penyimpanan Berkas

Bukti bayar dan foto KTM disimpan di **database** (tabel `files`) dan hanya bisa dibuka oleh pemilik serta panitia yang berwenang lewat `/files/[id]`. Batas ukuran unggahan lewat Server Action adalah 3 MB.

### 🎤 Pemateri

Pemateri adalah **data event**, bukan akun. Super Admin mengelola direktori di menu *Pemateri*; Admin Event menambahkannya ke event di *Kelola event → pilih event → tab Pemateri*. Data dummy ada di `speakers` pada `db/dummy-data.mjs` dan foto di `db/foto/<kunci>.webp`.

### 🖼️ Foto Profil Dummy

- Ke-13 akun dummy memakai foto berlatar transparan di `db/foto/<kunci>.webp` (tidak perlu internet)
- Ganti foto: timpa file tersebut (kunci ada di `db/dummy-data.mjs`), lalu jalankan `npm run db:foto`
- Foto dan nama orang nyata hanya untuk demo lokal. Jangan dipublikasikan tanpa izin pemiliknya

### 🔄 Memperbarui dari Versi Sebelumnya

- `npm run db:reset` - data bersih (disarankan)
- `npm run db:migrate` - data lama dipertahankan; bekas Ketua Panitia menjadi Admin Event untuk event yang dipimpinnya, dan akun pemateri lama otomatis menjadi data pemateri

### 🧠 Keputusan Desain

- Berbeda dari PRD 1.0: role **Ketua Panitia dihapus**. Tugasnya (divisi, tugas, persetujuan, rapat, pengumuman) dipegang Admin Event untuk event yang ditugaskan, sehingga ada 5 role
- Satu pengguna **boleh punya beberapa role** dan ikut beberapa event. Role global di `user_roles`, keanggotaan panitia per event di `event_members`. Pengguna memilih role aktif, dan server memverifikasinya
- Verifikasi mahasiswa dilakukan **manual oleh panitia**; tidak ada pengecekan otomatis ke data Unhas

---

## 🧪 Pengujian

Aturan bisnis di `lib/rules.js` (pendaftaran, bukti bayar, pembatalan, keputusan pembayaran, absensi, sertifikat, jadwal sesi, harga mahasiswa, dan NIM) memiliki uji otomatis:

```bash
# Uji aturan bisnis
npm test

# Memeriksa koneksi, tabel, dan integritas dasar database
npm run db:check

# Memastikan seluruh halaman dapat dibangun tanpa error
npm run build
```

### ✅ Daftar Periksa Manual

- ✅ Masuk dan keluar untuk setiap role, termasuk berpindah role aktif
- ✅ Daftar event, unggah bukti bayar, persetujuan panitia, lalu tiket terbit
- ✅ Event berbayar dengan harga mahasiswa: ajukan KTM, setujui, lalu daftar
- ✅ Absensi mandiri dengan kode dan absensi oleh panitia
- ✅ Terbitkan, verifikasi, dan cabut sertifikat
- ✅ Tugas panitia: kerjakan, kirim, setujui atau minta revisi
- ✅ Admin Event tidak dapat membuka event yang tidak ditugaskan
- ✅ Ekspor CSV peserta
- ✅ Tampilan responsif di desktop, tablet, dan mobile

---

## 🆘 Masalah Umum

|                 Pesan                   |                                   Penyebab dan solusi                                           |
|-----------------------------------------|-------------------------------------------------------------------------------------------------|
| `password authentication failed`        | Kata sandi di `DATABASE_URL` salah                                                              |
| `ECONNREFUSED`                          | PostgreSQL belum berjalan, atau port berbeda                                                    |
| `database "..." does not exist`         | Jalankan `npm run db:migrate` (database dibuat otomatis), atau periksa file `.env` berada di    |
|                                         | folder yang sama dengan `package.json`                                                          |
| `Cannot find module 'pg'`               | Jalankan `npm install`                                                                          |
| `Internal Server Error` di satu halaman | Jalankan `npm run db:check`, lalu lihat pesan error di terminal tempat `npm run dev` berjalan   |
| Tombol demo tidak muncul di production  | Tombol mati secara bawaan di production. Isi `DEMO_LOGIN=true` (hanya untuk demo, bukan publik) |
| Unggah berkas ditolak                   | Ukuran melebihi 3 MB. Kecilkan berkas lalu coba lagi                                            |

> 💡 Jika nama database di pesan error sama dengan nama user komputer Anda, hampir pasti file `.env` belum terbaca.

---

## 🤝 Kontribusi

Kontribusi sangat diterima! Untuk berkontribusi:

1. 🍴 **Fork** repository
2. 🌿 **Buat** feature branch (`git checkout -b feature/FiturBaru`)
3. 💾 **Commit** perubahan Anda (`git commit -m 'Tambah FiturBaru'`)
4. 📤 **Push** ke branch (`git push origin feature/FiturBaru`)
5. 🔄 **Buka** Pull Request

> ⚠️ Jangan pernah meng-commit file `.env`. File itu sudah tercantum di `.gitignore`. Jalankan `npm test` sebelum membuka Pull Request.

---

## 👤 Kontak

![GitHub](https://img.shields.io/badge/GitHub-USERNAME-181717?style=for-the-badge&logo=github&logoColor=white) [@USERNAME](https://github.com/USERNAME)

![Project](https://img.shields.io/badge/Project-Link-FF6B6B?style=for-the-badge&logo=link&logoColor=white) : [https://github.com/USERNAME/campus-event](https://github.com/USERNAME/campus-event)

---

⭐⭐⭐⭐⭐ Jika anda menyukai repository ini berikan bintang yaaa!!!
