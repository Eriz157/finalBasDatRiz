'use client';
export default function Err({ reset }) {
  return <main className="auth"><div className="authcard"><h1>Halaman gagal dimuat</h1><p>Pastikan PostgreSQL menyala, file .env benar, dan sudah menjalankan <code>npm run db:migrate</code>.</p><button className="btn" onClick={reset}>Muat ulang</button></div></main>;
}
