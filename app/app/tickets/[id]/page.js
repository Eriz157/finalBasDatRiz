import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { one } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import Tiket3D from '@/components/tiket3d';
import Hitung from '@/components/hitung';
import { Tiko, Spark, Portal } from '@/components/art';
import PrintButton from '@/components/print';
import { range } from '@/lib/format';
export default async function P({ params }) {
  const u = await requireUser(), { id } = await params;
  const t = /^\d{1,9}$/.test(id) && await one("SELECT r.*,e.title,e.location,e.starts_at,e.ends_at,e.tagline FROM registrations r JOIN events e ON e.id=event_id WHERE r.id=$1 AND user_id=$2 AND r.status='confirmed' AND e.status<>'cancelled'", [id, u.id]);
  if (!t) notFound();
  const qr = await QRCode.toDataURL(t.ticket_code, { margin: 1, width: 360, color: { dark: '#17143a' } });
  const front = <div className="eticket"><div className="emain"><Spark className="d s1 twinkle" /><h1>{t.title}</h1><p>{t.tagline}</p><dl><dt>Nama</dt><dd>{u.name}</dd><dt>Waktu</dt><dd>{range(t.starts_at, t.ends_at)}</dd><dt>Tempat</dt><dd>{t.location}</dd></dl><Tiko className="etiko" /></div><div className="stub"><img src={qr} alt={`Kode QR tiket ${t.ticket_code}`} /><strong>{t.ticket_code}</strong><span>Tunjukkan saat masuk</span></div></div>;
  const back = <div className="tbalik"><Portal className="portal" /><div><h2>{u.name}</h2><p>{t.attended_at ? 'Sudah hadir. Terima kasih sudah datang!' : 'Sampai jumpa di lokasi.'}</p><Hitung to={t.starts_at} /></div></div>;
  return <><Tiket3D front={front} back={back} /><PrintButton label="Cetak tiket" /></>;
}
