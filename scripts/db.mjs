import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import * as d from '../db/dummy-data.mjs';
import { loadPhoto } from './foto.mjs';


for (const f of ['.env.local', '.env']) {
  const p = path.resolve(process.cwd(), f);
  if (!fs.existsSync(p)) continue;
  for (const line of fs.readFileSync(p, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const url = process.env.DATABASE_URL;
if (!url) fail('DATABASE_URL belum diisi. Salin .env.example menjadi .env lalu isi password PostgreSQL Anda.');
const dbName = decodeURIComponent(new URL(url).pathname.slice(1));
const isLocal = ['localhost', '127.0.0.1', '[::1]', ''].includes(new URL(url).hostname);
const migDir = path.resolve(process.cwd(), 'db/migrations');

function fail(msg) { console.error('\n✖ ' + msg + '\n'); process.exit(1); }

async function connect() {
  let c = new pg.Client({ connectionString: url });
  try { await c.connect(); return c; }
  catch (e) {
    if (e.code !== '3D000') throw e;
    const adminUrl = new URL(url); adminUrl.pathname = '/postgres';
    const a = new pg.Client({ connectionString: adminUrl.toString() });
    await a.connect();
    await a.query(`CREATE DATABASE "${dbName.replace(/"/g, '""')}"`);
    await a.end();
    console.log(`✔ Database "${dbName}" dibuat`);
    c = new pg.Client({ connectionString: url }); await c.connect(); return c;
  }
}

async function migrate(db) {
  await db.query('CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ DEFAULT now())');
  const done = new Set((await db.query('SELECT name FROM _migrations')).rows.map(r => r.name));
  for (const f of fs.readdirSync(migDir).filter(f => f.endsWith('.sql')).sort()) {
    if (done.has(f)) { console.log(`• ${f} sudah diterapkan`); continue; }
    await db.query('BEGIN');
    try {
      await db.query(fs.readFileSync(path.join(migDir, f), 'utf8'));
      await db.query('INSERT INTO _migrations(name) VALUES ($1)', [f]);
      await db.query('COMMIT');
      console.log(`✔ ${f} diterapkan`);
    } catch (e) { await db.query('ROLLBACK'); throw e; }
  }
}

const code = (n = 4) => crypto.randomBytes(n).toString('hex').toUpperCase();

async function seed(db) {
  if (Number((await db.query('SELECT count(*) FROM users')).rows[0].count) > 0) {
    console.log('• Data sudah ada, seed dilewati (pakai db:reset untuk mengulang)'); return;
  }
  const q = async (s, p) => (await db.query(s, p)).rows[0];
  await db.query('BEGIN');
  try {
    for (const r of d.roles) await q('INSERT INTO roles(key,name,description,scope,is_system) VALUES($1,$2,$3,$4,true)', r);
    for (const p of d.permissions) await q('INSERT INTO permissions VALUES($1,$2,$3,$4)', p);
    const hash = await bcrypt.hash(d.PASSWORD, 10);
    const U = {}, C = {}, E = {}, D = {};
    for (const [key, name, email, roles, exp, bio] of d.users) {
      U[key] = (await q('INSERT INTO users(name,email,password_hash,expertise,bio) VALUES($1,$2,$3,$4,$5) RETURNING id', [name, email, hash, exp, bio])).id;
      for (const r of roles) await q('INSERT INTO user_roles VALUES($1,$2)', [U[key], r]);
    }
    for (const [n, col] of d.categories) C[n] = (await q('INSERT INTO categories(name,color) VALUES($1,$2) RETURNING id', [n, col])).id;
    // tanggal dihitung dalam zona WITA (UTC+8)
    const at = (day, time) => `${new Date(Date.now() + 8 * 36e5 + day * 864e5).toISOString().slice(0, 10)}T${time}:00+08:00`;
    for (const e of d.events) {
      E[e.slug] = { ...e, id: (await q(`INSERT INTO events(slug,title,tagline,description,category_id,location,starts_at,ends_at,reg_deadline,capacity,price,status,attendance_code,attendance_open,featured,created_by,student_price)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) RETURNING id`,
        [e.slug, e.title, e.tagline, e.description, C[e.category], e.location, at(e.day, '09:00'), at(e.day + e.days - 1, '21:30'), at(e.day - 1, '23:59'), e.capacity, e.price, e.status,
          e.featured ? 'SERU24' : code(3), !!e.featured, !!e.featured, U.admin, e.studentPrice ?? null])).id };
    }
    for (const [s, u] of d.eventAdmins) await q('INSERT INTO event_admins VALUES($1,$2)', [E[s].id, U[u]]);
    for (const [s, u, role, div] of d.members) {
      for (const n of d.divisions) {
        D[s + n] ??= (await q('INSERT INTO divisions(event_id,name) VALUES($1,$2) RETURNING id', [E[s].id, n])).id;
      }
      await q('INSERT INTO event_members VALUES($1,$2,$3,$4)', [E[s].id, U[u], role, D[s + div]]);
    }
    const S = {};
    for (const [key, name, exp, bio] of d.speakers) S[key] = (await q('INSERT INTO speakers(key,name,expertise,bio) VALUES($1,$2,$3,$4) RETURNING id', [key, name, exp, bio])).id;
    for (const [s, off, a, b, title, room, speaker] of d.program) {
      const sid = (await q('INSERT INTO sessions_program(event_id,title,room,starts_at,ends_at) VALUES($1,$2,$3,$4,$5) RETURNING id', [E[s].id, title, room, at(E[s].day + off, a), at(E[s].day + off, b)])).id;
      if (!speaker) continue;
      await q('INSERT INTO event_speakers(event_id,speaker_id,session_id) VALUES($1,$2,$3) ON CONFLICT DO NOTHING', [E[s].id, S[speaker], sid]);
    }
    const ktm = (seed) => { // PNG placeholder KTM (bukan data nyata), dibuat tanpa dependensi
      const W = 340, H = 214, raw = Buffer.alloc((W * 3 + 1) * H);
      for (let y = 0; y < H; y++) { raw[y * (W * 3 + 1)] = 0; for (let x = 0; x < W; x++) {
        const o = y * (W * 3 + 1) + 1 + x * 3, band = y < 48, line = y > 90 && y < 98 && x > 110 && x < 300 || y > 120 && y < 126 && x > 110 && x < 250, ph = x > 24 && x < 94 && y > 70 && y < 170;
        const c = band ? [200, 40, 50] : ph ? [190, 200, 215] : line ? [60, 60, 70] : [250, 246, 235]; c.forEach((v, i) => (raw[o + i] = (v + seed) & 255)); } }
      const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
      const crc = (b) => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
      const chunk = (t, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(t), data]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
      const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 2;
      return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
    };
    const OK = new Set();
    for (const [u, nim, status, note] of d.students ?? []) {
      const f = (await q('INSERT INTO files(owner_id,name,mime,data) VALUES($1,$2,$3,$4) RETURNING id', [U[u], `ktm-${nim}.png`, 'image/png', ktm(nim.length * 7)])).id;
      await q('INSERT INTO student_verifications(user_id,nim,ktm_file_id,status,note,reviewed_by,reviewed_at) VALUES($1,$2,$3,$4,$5,$6,$7)', [U[u], nim, f, status, note, status === 'pending' ? null : U.admin, status === 'pending' ? null : new Date()]);
      if (status === 'approved') OK.add(u);
    }
    for (const [s, u, status, attended] of d.registrations) {
      const ev = E[s], disc = OK.has(u) && ev.studentPrice !== undefined && ev.studentPrice < ev.price;
      await q('INSERT INTO registrations(event_id,user_id,status,ticket_code,attended_at,amount,price_type) VALUES($1,$2,$3,$4,$5,$6,$7)',
        [E[s].id, U[u], status, status === 'confirmed' ? 'TKT-' + code() : null, attended ? at(E[s].day, '18:05') : null, disc ? ev.studentPrice : ev.price, disc ? 'mahasiswa' : 'normal']);
      if (attended) await q("INSERT INTO certificates(event_id,user_id,kind,code) VALUES($1,$2,'peserta',$3)", [E[s].id, U[u], 'CERT-' + code()]);
    }
    await q('INSERT INTO reviews(event_id,user_id,rating,comment) VALUES($1,$2,5,$3)', [E['malam-apresiasi-seni'].id, U.peserta2, 'Panggungnya hangat, ingin ada lagi!']);
    for (const [s, u, div, title, status, progress, due] of d.tasks) {
      const id = (await q('INSERT INTO tasks(event_id,division_id,assignee_id,title,description,deadline,status,progress) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id',
        [E[s].id, D[s + div], U[u], title, `Kerjakan "${title}" dan kirim hasilnya lewat halaman ini.`, at(due, '17:00'), status, progress])).id;
      if (status === 'submitted') await q("INSERT INTO task_updates(task_id,user_id,kind,body) VALUES($1,$2,'submission','Versi pertama sudah jadi, mohon dicek.')", [id, U[u]]);
      if (status === 'revision') await q("INSERT INTO task_updates(task_id,user_id,kind,body) VALUES($1,$2,'revision','Tambahkan jeda antar sesi ya.')", [id, U.admin]);
    }
    const main = E['pekan-raya-kampus'].id;
    await q('INSERT INTO meetings(event_id,title,place,starts_at) VALUES($1,$2,$3,$4)', [main, 'Rapat koordinasi mingguan', 'Sekretariat BEM', at(2, '16:00')]);
    await q('INSERT INTO messages(event_id,user_id,body) VALUES($1,$2,$3)', [main, U.admin, 'Halo tim! Jangan lupa update progres sebelum rapat.']);
    await q('INSERT INTO messages(event_id,user_id,body) VALUES($1,$2,$3)', [main, U.anggota, 'Siap, poster sudah saya kirim.']);
    await q("INSERT INTO announcements(event_id,author_id,audience,title,body) VALUES($1,$2,'public','Pendaftaran dibuka','Kuota 500 kursi. Ajak teman sekelas!')", [main, U.admin]);
    await q("INSERT INTO announcements(event_id,author_id,audience,title,body) VALUES($1,$2,'committee','Kaus panitia','Isi ukuran kaus paling lambat Jumat.')", [main, U.admin]);
    for (const k of Object.keys(U)) {
      await q('INSERT INTO notifications(user_id,title,body,link) VALUES($1,$2,$3,$4)', [U[k], 'Selamat datang!', 'Akun Anda siap dipakai. Mulai dari dashboard.', '/app']);
      await q("INSERT INTO activity_logs(user_id,type,detail) VALUES($1,'akun','Akun dibuat dari data dummy')", [U[k]]);
    }
    for (const s of [['site_name', 'SerunyaKampus'], ['contact_email', 'admin@kampus.test'], ['contact_phone', '0800-0000-0000'], ['registration_enabled', 'true']])
      await q('INSERT INTO settings VALUES($1,$2)', s);
    await db.query('COMMIT');
    console.log('✔ Data dummy dimasukkan');
    console.log(`\n  Akun demo (password: ${d.PASSWORD})`);
    for (const k of ['super', 'admin', 'anggota', 'peserta']) console.log('   ', d.users.find(u => u[0] === k)[2]);
  } catch (e) { await db.query('ROLLBACK'); throw e; }
}

// Pasang foto (dan nama terbaru) pada akun dummy tanpa menghapus data lain
async function foto(db, onlyMissing = false) {
  let ok = 0; const missing = [];
  for (const [key, name, email] of d.users) {
    if (onlyMissing && !(await db.query('SELECT 1 FROM users WHERE email=$1 AND photo IS NULL', [email])).rowCount) continue;
    const photo = await loadPhoto(key);
    const r = await db.query('UPDATE users SET name=CASE WHEN $4 THEN name ELSE $1 END, photo=COALESCE($2, photo) WHERE email=$3', [name, photo, email, onlyMissing]);
    if (!r.rowCount) continue;
    if (photo) ok++; else missing.push(key);
  }
  for (const [key, name] of d.speakers) {
    const photo = await loadPhoto(key);
    if (onlyMissing && !(await db.query('SELECT 1 FROM speakers WHERE key=$1 AND photo IS NULL', [key])).rowCount) continue;
    const r = await db.query('UPDATE speakers SET name=CASE WHEN $3 THEN name ELSE $1 END, photo=COALESCE($2, photo) WHERE key=$4', [name, photo, onlyMissing, key]);
    if (r.rowCount && photo) ok++; else if (r.rowCount) missing.push(key);
  }
  console.log(`✔ Foto terpasang pada ${ok} akun/pemateri dummy`);
  if (missing.length) console.log(`! Belum ada foto: ${missing.join(', ')}. Periksa internet lalu jalankan: npm run db:foto\n  atau taruh file sendiri di db/foto/<kunci>.jpg`);
}

async function check(db) {
  const tables = ['roles','permissions','users','user_roles','categories','events','event_admins','divisions','event_members','sessions_program','speakers','event_speakers','registrations','certificates','tasks','meetings','announcements','notifications','activity_logs','sessions','settings','student_verifications'];
  const ver = (await db.query('SHOW server_version')).rows[0].server_version;
  console.log(`✔ Terhubung ke "${dbName}" (PostgreSQL ${ver})\n`);
  let bad = 0; const rows = {};
  for (const t of tables) {
    const ok = (await db.query('SELECT to_regclass($1) r', ['public.' + t])).rows[0].r;
    if (!ok) { bad++; rows[t] = { status: 'TIDAK ADA', baris: '-' }; continue; }
    rows[t] = { status: 'ok', baris: Number((await db.query(`SELECT count(*) FROM ${t}`)).rows[0].count) };
  }
  console.table(rows);
  if (bad) fail(`${bad} tabel belum ada. Jalankan: npm run db:migrate`);
  const tests = [
    ['Ada Super Admin aktif', "SELECT 1 FROM user_roles r JOIN users u ON u.id=r.user_id WHERE role_key='super_admin' AND is_active"],
    ['Role Ketua Panitia sudah dilebur', "SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM roles WHERE key='ketua')"],
    ['Password tersimpan sebagai hash', "SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM users WHERE password_hash NOT LIKE '$2%')"],
    ['Tidak ada event melebihi kapasitas', "SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM events e WHERE capacity < (SELECT count(*) FROM registrations r WHERE r.event_id=e.id AND status IN ('confirmed','pending','awaiting_payment')))"],
    ['Role Pemateri sudah menjadi data event', "SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM roles WHERE key='pemateri') AND to_regclass('public.invitations') IS NULL"],
    ['Harga mahasiswa tidak melebihi harga normal', 'SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM events WHERE student_price > price)'],
    ['Tagihan pendaftaran tercatat (kolom amount)', "SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM registrations WHERE price_type='mahasiswa' AND amount > (SELECT price FROM events e WHERE e.id=event_id))"],
    ['Matriks permission lengkap (40 sel)', 'SELECT 1 FROM permissions HAVING count(*) >= 40'],
  ];
  for (const [name, sql] of tests) {
    const ok = (await db.query(sql)).rowCount > 0; if (!ok) bad++;
    console.log(`${ok ? '✔' : '✖'} ${name}`);
  }
  if (bad) fail('Pemeriksaan gagal. Coba: npm run db:reset');
  console.log('\n✔ Database sehat. Jalankan: npm run dev\n');
}

const cmd = process.argv[2];
let db;
try {
  db = await connect();
  if (cmd === 'reset') {
    if (!isLocal && !process.argv.includes('--force')) fail('db:reset hanya untuk database lokal.');
    await db.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
    console.log('✔ Skema lama dihapus');
    await migrate(db); await seed(db); await foto(db);
  } else if (cmd === 'migrate') { await migrate(db); const fresh = !(await db.query('SELECT 1 FROM users LIMIT 1')).rowCount; await seed(db); await foto(db, !fresh); }
  else if (cmd === 'seed') { await seed(db); await foto(db); }
  else if (cmd === 'foto') await foto(db);
  else if (cmd === 'check') await check(db);
  else fail('Perintah: migrate | seed | reset | foto | check');
} catch (e) {
  if (e.code === 'ECONNREFUSED') fail('PostgreSQL tidak menyala di alamat pada DATABASE_URL.');
  if (e.code === '28P01') fail('Password PostgreSQL salah. Periksa file .env');
  fail(e.message || String(e));
} finally { await db?.end(); }
