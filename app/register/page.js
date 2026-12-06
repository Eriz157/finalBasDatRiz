import Link from 'next/link';
import Shell from '@/components/authshell';
import { Form, Field } from '@/components/ui';
import { register } from '@/lib/actions/account';
export default async function Page({ searchParams }) {
  return <Shell title="Buat akun" sub="Akun baru otomatis menjadi Peserta." sp={await searchParams}>
    <Form action={register} back="/register"><Field label="Nama lengkap" name="name" required maxLength={80} /><Field label="Email" name="email" type="email" required /><Field label="Password (min. 8, huruf dan angka)" name="password" type="password" required minLength={8} /><button className="btn pink wide">Buat akun</button></Form>
    <p>Sudah punya akun? <Link href="/login">Masuk</Link></p>
  </Shell>;
}
