import { Umpan } from '@/components/ux';
import '@fontsource/titan-one';
import '@fontsource-variable/nunito';
import './globals.css';
import { getUser } from '@/lib/auth';
export const metadata = { title: 'SerunyaKampus: manajemen event kampus', description: 'Buat, kelola, dan ikuti event kampus di satu tempat.' };
export const dynamic = 'force-dynamic';
export default async function Root({ children }) {
  const u = await getUser().catch(() => null);
  return <html lang="id" data-scroll-behavior="smooth" data-theme={u?.theme ?? 'light'}><body>{children}<Umpan /></body></html>;
}
