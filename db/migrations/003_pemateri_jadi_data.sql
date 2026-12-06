-- Pemateri bukan lagi role/akun aplikasi. Mereka menjadi data event (nama, foto, keahlian, sesi)
-- yang ditampilkan di beranda dan halaman event, dikelola oleh Admin Event.
CREATE TABLE speakers (
  id SERIAL PRIMARY KEY,
  key TEXT UNIQUE,
  name TEXT NOT NULL,
  expertise TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  photo TEXT,
  legacy_user_id INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE event_speakers (
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  speaker_id INT NOT NULL REFERENCES speakers(id) ON DELETE CASCADE,
  session_id INT REFERENCES sessions_program(id) ON DELETE SET NULL,
  UNIQUE (event_id, speaker_id)
);
INSERT INTO speakers(name, expertise, bio, photo, legacy_user_id)
  SELECT u.name, COALESCE(u.expertise,''), COALESCE(u.bio,''), u.photo, u.id
  FROM users u WHERE EXISTS (SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role_key='pemateri');
INSERT INTO event_speakers(event_id, speaker_id, session_id)
  SELECT i.event_id, s.id, i.session_id FROM invitations i JOIN speakers s ON s.legacy_user_id=i.user_id WHERE i.status <> 'declined';
ALTER TABLE speakers DROP COLUMN legacy_user_id;

DELETE FROM certificates WHERE kind='pemateri';
ALTER TABLE certificates DROP CONSTRAINT IF EXISTS certificates_kind_check;
ALTER TABLE certificates ADD CONSTRAINT certificates_kind_check CHECK (kind = 'peserta');
DROP TABLE materials;
DROP TABLE invitations;

-- akun yang hanya berperan pemateri dihapus; akun lain hanya dicabut role pemateri-nya
DELETE FROM users u WHERE EXISTS (SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role_key='pemateri')
  AND NOT EXISTS (SELECT 1 FROM user_roles r WHERE r.user_id=u.id AND r.role_key<>'pemateri');
DELETE FROM user_roles WHERE role_key='pemateri';
DELETE FROM permissions WHERE role_key='pemateri';
DELETE FROM roles WHERE key='pemateri';
