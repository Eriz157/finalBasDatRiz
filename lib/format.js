export const TZ = 'Asia/Makassar';
export const OFFSET = '+08:00';
const f = (o) => (d) => (d ? new Intl.DateTimeFormat('id-ID', { timeZone: TZ, ...o }).format(new Date(d)) : '-');
export const fdate = f({ day: 'numeric', month: 'long', year: 'numeric' });
export const fshort = f({ day: 'numeric', month: 'short' });
export const ftime = f({ hour: '2-digit', minute: '2-digit' });
export const fdt = f({ day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const dayKey = (d) => new Date(new Date(d).getTime() + 8 * 36e5).toISOString().slice(0, 10);
export const inputDT = (d) => (d ? new Date(new Date(d).getTime() + 8 * 36e5).toISOString().slice(0, 16) : '');
export const rupiah = (n) => (n > 0 ? 'Rp' + Number(n).toLocaleString('id-ID') : 'Gratis');
export const range = (a, b) => (dayKey(a) === dayKey(b) ? fdate(a) : `${fshort(a)} sampai ${fdate(b)}`);
export const LABEL = {
  draft: 'Draf', published: 'Dipublikasikan', finished: 'Selesai', cancelled: 'Dibatalkan',
  awaiting_payment: 'Menunggu pembayaran', pending: 'Menunggu persetujuan', confirmed: 'Terdaftar', rejected: 'Ditolak', accepted: 'Diterima', declined: 'Menolak',
  todo: 'Belum mulai', in_progress: 'Dikerjakan', submitted: 'Menunggu review', revision: 'Perlu revisi', approved: 'Disetujui', revoked: 'Dicabut',
  baru: 'Baru', selesai: 'Selesai', berhasil: 'Berhasil', gagal: 'Gagal', ditolak: 'Ditolak', progress: 'Progres', submission: 'Kiriman', approval: 'Persetujuan',
  public: 'Publik', committee: 'Panitia',
};
export const MODULES = {
  users: 'User Management', roles: 'Role Management', events: 'Event Management', registration: 'Registration', committee: 'Committee',
  tasks: 'Task Management', attendance: 'Attendance', certificate: 'Certificate', announcement: 'Announcement', settings: 'System Settings',
};
