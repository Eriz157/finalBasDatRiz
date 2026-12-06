-- Privilege mahasiswa Universitas Hasanuddin: verifikasi KTM, lalu harga khusus di event berbayar.
ALTER TABLE events ADD COLUMN student_price INT CHECK (student_price IS NULL OR student_price >= 0);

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

-- harga yang benar-benar harus dibayar peserta saat mendaftar
ALTER TABLE registrations ADD COLUMN amount INT NOT NULL DEFAULT 0 CHECK (amount >= 0);
ALTER TABLE registrations ADD COLUMN price_type TEXT NOT NULL DEFAULT 'normal' CHECK (price_type IN ('normal','mahasiswa'));
UPDATE registrations r SET amount = e.price FROM events e WHERE e.id = r.event_id;
