-- Pemateri bisa berasal dari mana saja (luar kampus): tambah asal instansi dan kontak.
ALTER TABLE speakers ADD COLUMN affiliation TEXT NOT NULL DEFAULT '';
ALTER TABLE speakers ADD COLUMN contact TEXT NOT NULL DEFAULT '';
