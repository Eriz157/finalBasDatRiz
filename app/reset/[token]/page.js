import Shell from '@/components/authshell';
import { Form, Field } from '@/components/ui';
import { resetPassword } from '@/lib/actions/account';
export default async function Page({ params, searchParams }) {
  const { token } = await params;
  return <Shell title="Password baru" sp={await searchParams}>
    <Form action={resetPassword} back={`/reset/${token}`} hidden={{ token }}><Field label="Password baru" name="password" type="password" required minLength={8} /><button className="btn pink wide">Simpan password</button></Form>
  </Shell>;
}
