import Link from 'next/link';
import Shell from '@/components/authshell';
import { Form, Field } from '@/components/ui';
import { forgot } from '@/lib/actions/account';
export default async function Page({ searchParams }) {
  return <Shell title="Pulihkan password" sub="Kami buatkan tautan yang berlaku 30 menit." sp={await searchParams}>
    <Form action={forgot} back="/forgot"><Field label="Email" name="email" type="email" required /><button className="btn pink wide">Buat tautan pemulihan</button></Form><p><Link href="/login">Kembali masuk</Link></p>
  </Shell>;
}
