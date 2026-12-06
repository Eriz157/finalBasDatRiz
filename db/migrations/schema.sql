-- SerunyaKampus: skema database lengkap (gabungan dari migrasi 001 sampai 005).
-- Dipakai untuk database baru. Tidak ada ALTER: semua tabel dan kolom sudah dalam bentuk akhir.
--
-- Perubahan yang sudah tergabung:
--   * Role Ketua Panitia dilebur ke Admin Event (event_members.role_key hanya 'anggota')
--   * Pemateri menjadi data event (tabel speakers dan event_speakers), bukan akun login;
--     tabel invitations dan materials dihapus, sertifikat hanya untuk peserta
--   * Pemateri punya asal instansi dan kontak (speakers.affiliation, speakers.contact)
--   * Privilege mahasiswa Unhas: events.student_price, student_verifications,
--     registrations.amount dan registrations.price_type

-- ---------- Akun, role, dan sesi ----------
CREATE TABLE roles (
  key TEXT PRIMARY KEY CHECK (key ~ '^[a-z][a-z0-9_]{2,30}$'),
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  scope TEXT NOT NULL DEFAULT 'global' CHECK (scope IN ('global','event')),
  is_system BOOLEAN NOT NULL DEFAULT false
);
CREATE TABLE permissions (
  role_key TEXT NOT NULL REFERENCES roles(key) ON DELETE CASCADE,
  module TEXT NOT NULL,
  actions TEXT NOT NULL DEFAULT '' CHECK (actions ~ '^C?R?U?D?A?$'),
  limited BOOLEAN NOT NULL DEFAULT false,
  PRIMARY KEY (role_key, module)
);
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE CHECK (email = lower(email)),
  password_hash TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  expertise TEXT NOT NULL DEFAULT '',
  photo TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  theme TEXT NOT NULL DEFAULT 'light' CHECK (theme IN ('light','dark')),
  notify_event BOOLEAN NOT NULL DEFAULT true,
  notify_task BOOLEAN NOT NULL DEFAULT true,
  failed_logins INT NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE user_roles (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_key TEXT NOT NULL REFERENCES roles(key) ON DELETE CASCADE,
  PRIMARY KEY (user_id, role_key)
);
CREATE TABLE sessions (
  id SERIAL PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  active_role TEXT REFERENCES roles(key) ON DELETE SET NULL,
  user_agent TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);
CREATE TABLE password_resets (
  token_hash TEXT PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);

-- ---------- Event ----------
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  color TEXT NOT NULL DEFAULT '#3db2ff'
);
CREATE TABLE events (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  tagline TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  category_id INT REFERENCES categories(id) ON DELETE SET NULL,
  location TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  reg_deadline TIMESTAMPTZ NOT NULL,
  capacity INT NOT NULL CHECK (capacity > 0),
  price INT NOT NULL DEFAULT 0 CHECK (price >= 0),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','finished','cancelled')),
  attendance_open BOOLEAN NOT NULL DEFAULT false,
  attendance_code TEXT NOT NULL,
  featured BOOLEAN NOT NULL DEFAULT false,
  created_by INT REFERENCES users(id) ON DELETE SET NULL,
  -- harga mahasiswa Unhas: NULL = tanpa potongan, 0 = gratis
  student_price INT CHECK (student_price IS NULL OR student_price >= 0),
  CHECK (ends_at >= starts_at)
);
CREATE TABLE event_admins (
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (event_id, user_id)
);
CREATE TABLE sessions_program (
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  room TEXT NOT NULL DEFAULT '',
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  CHECK (ends_at > starts_at)
);

-- ---------- Pemateri (data event, bukan akun) ----------
CREATE TABLE speakers (
  id SERIAL PRIMARY KEY,
  key TEXT UNIQUE,
  name TEXT NOT NULL,
  expertise TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  photo TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  affiliation TEXT NOT NULL DEFAULT '',
  contact TEXT NOT NULL DEFAULT ''
);
CREATE TABLE event_speakers (
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  speaker_id INT NOT NULL REFERENCES speakers(id) ON DELETE CASCADE,
  session_id INT REFERENCES sessions_program(id) ON DELETE SET NULL,
  UNIQUE (event_id, speaker_id)
);

-- ---------- Kepanitiaan ----------
CREATE TABLE divisions (
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  UNIQUE (event_id, name)
);
CREATE TABLE event_members (
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_key TEXT NOT NULL DEFAULT 'anggota' CHECK (role_key = 'anggota'),
  division_id INT REFERENCES divisions(id) ON DELETE SET NULL,
  PRIMARY KEY (event_id, user_id)
);
CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  division_id INT,
  assignee_id INT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  deadline TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo','in_progress','submitted','revision','approved')),
  progress INT NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  FOREIGN KEY (event_id, assignee_id) REFERENCES event_members(event_id, user_id) ON DELETE CASCADE,
  FOREIGN KEY (division_id) REFERENCES divisions(id) ON DELETE SET NULL
);

-- ---------- Berkas ----------
CREATE TABLE files (
  id SERIAL PRIMARY KEY,
  owner_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  mime TEXT NOT NULL,
  data BYTEA NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE task_updates (
  id SERIAL PRIMARY KEY,
  task_id INT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('progress','submission','revision','approval')),
  body TEXT NOT NULL DEFAULT '',
  file_id INT REFERENCES files(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- Pendaftaran, sertifikat, ulasan ----------
CREATE TABLE registrations (
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('awaiting_payment','pending','confirmed','rejected','cancelled')),
  proof_file_id INT REFERENCES files(id) ON DELETE SET NULL,
  ticket_code TEXT UNIQUE,
  attended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- harga yang benar-benar harus dibayar peserta saat mendaftar
  amount INT NOT NULL DEFAULT 0 CHECK (amount >= 0),
  price_type TEXT NOT NULL DEFAULT 'normal' CHECK (price_type IN ('normal','mahasiswa')),
  UNIQUE (event_id, user_id)
);
CREATE TABLE certificates (
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind = 'peserta'),
  code TEXT NOT NULL UNIQUE,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (event_id, user_id, kind)
);
CREATE TABLE reviews (
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (event_id, user_id)
);

-- ---------- Verifikasi mahasiswa Universitas Hasanuddin ----------
CREATE TABLE student_verifications (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  nim TEXT NOT NULL,
  ktm_file_id INT REFERENCES files(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','revoked')),
  note TEXT NOT NULL DEFAULT '',
  reviewed_by INT REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- satu NIM hanya boleh dipakai satu akun yang sedang aktif/menunggu
CREATE UNIQUE INDEX one_nim ON student_verifications (upper(nim)) WHERE status IN ('pending','approved');

-- ---------- Komunikasi, log, dan konfigurasi ----------
CREATE TABLE meetings (
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  place TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL
);
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE announcements (
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  author_id INT REFERENCES users(id) ON DELETE SET NULL,
  audience TEXT NOT NULL CHECK (audience IN ('public','committee')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  link TEXT,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE activity_logs (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  type TEXT NOT NULL,
  detail TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'berhasil' CHECK (status IN ('berhasil','gagal','ditolak')),
  event_id INT REFERENCES events(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE issues (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'baru' CHECK (status IN ('baru','selesai')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

-- ---------- Indeks ----------
CREATE INDEX ON registrations (user_id);
CREATE INDEX ON notifications (user_id, read_at);
CREATE INDEX ON activity_logs (user_id, created_at DESC);
CREATE INDEX ON tasks (event_id, assignee_id);
