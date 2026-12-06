import { DEMO, demoEnabled } from '@/lib/demo';
import { demoLogin } from '@/lib/actions/account';
import { Form } from './ui';
import { Avatar } from './art';
import { q } from '@/lib/db';
export default async function DemoButtons({ back }) {
  if (!demoEnabled()) return null;
  const rows = await q('SELECT email,photo FROM users WHERE email = ANY($1)', [DEMO.map((d) => d.email)]);
  const photo = Object.fromEntries(rows.map((r) => [r.email, r.photo]));
  return <div className="demogrid">{DEMO.map((d) => <Form key={d.role} action={demoLogin} back={back} hidden={{ role: d.role }}>
    <button className="demobtn" style={{ background: d.color }}><Avatar id={d.face} photo={photo[d.email]} name="" size={52} /><span><b>{d.label}</b><small>{d.desc}</small></span></button>
  </Form>)}</div>;
}
