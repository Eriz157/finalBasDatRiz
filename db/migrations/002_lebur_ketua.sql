-- Role Ketua Panitia dilebur ke Admin Event.
-- Database lama: setiap ketua menjadi admin untuk event yang dipimpinnya (tugas & keanggotaan tetap ada).
INSERT INTO user_roles (user_id, role_key)
  SELECT DISTINCT user_id, 'admin_event' FROM event_members WHERE role_key='ketua' ON CONFLICT DO NOTHING;
INSERT INTO event_admins (event_id, user_id)
  SELECT event_id, user_id FROM event_members WHERE role_key='ketua' ON CONFLICT DO NOTHING;
UPDATE event_members SET role_key='anggota' WHERE role_key='ketua';
ALTER TABLE event_members DROP CONSTRAINT event_members_role_key_check;
ALTER TABLE event_members ADD CONSTRAINT event_members_role_key_check CHECK (role_key = 'anggota');
ALTER TABLE event_members ALTER COLUMN role_key SET DEFAULT 'anggota';
UPDATE permissions SET actions='CRUDA', limited=true WHERE role_key='admin_event' AND module='tasks';
DELETE FROM roles WHERE key='ketua';
