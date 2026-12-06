import Link from 'next/link';
import { Tiko, Spark, Balon, Portal, Roket, Kamera, Nada, Awan, Toa } from './art';
import { Flash } from './ui';
export default function Shell({ title, sub, sp, children }) {
  return <main className="auth">
    <div className="authart"><Portal className="portal" /><Link href="/" className="logo">SerunyaKampus</Link>
      <Spark className="d s1 twinkle" /><Roket className="d aroket float" /><Kamera className="d akam bob" /><Toa className="d atoa float" /><Nada className="d anada bob" /><Balon className="d bal float" color="#ff6fae" /><Awan className="d aawan" /><Tiko className="authtiko bob" /></div>
    <div className="authcard"><h1>{title}</h1><p>{sub}</p><Flash sp={sp} />{children}</div>
  </main>;
}
