import Link from 'next/link';
import { redirect } from 'next/navigation';
import DemoButtons from '@/components/demo';
import { demoEnabled } from '@/lib/demo';
import Shell from '@/components/authshell';
import { Form, Field } from '@/components/ui';
import { login } from '@/lib/actions/account';
import { getUser } from '@/lib/auth';
export default async function Page({ searchParams }) {
  if (await getUser()) redirect('/app');
  return <Shell title="Masuk" sub="Lanjutkan keseruan kampusmu." sp={await searchParams}>
    {demoEnabled() && <section className="demobox"><h2>Coba demo, sekali klik</h2><DemoButtons back="/login" /><p className="or">atau masuk dengan akunmu</p></section>}
    <Form action={login} back="/login"><Field label="Email" name="email" type="email" required autoComplete="email" /><Field label="Password" name="password" type="password" required autoComplete="current-password" /><button className="btn pink wide">Masuk</button></Form>
    <p><Link href="/forgot">Lupa password?</Link><br />Belum punya akun? <Link href="/register">Buat akun</Link></p>
  </Shell>;
}
