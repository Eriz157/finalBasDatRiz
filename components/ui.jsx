import Link from 'next/link';
import { LABEL } from '@/lib/format';

export function Form({ action, back, children, hidden = {}, ...p }) {
  return (
    <form action={action} {...p}>
      <input type="hidden" name="_back" value={back} />
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {children}
    </form>
  );
}
export function Field({ label, name, type = 'text', as, children, ...p }) {
  return (
    <label className="field"><span>{label}</span>
      {as === 'textarea' ? <textarea name={name} rows={4} {...p} /> : as === 'select' ? <select name={name} {...p}>{children}</select> : <input type={type} name={name} {...p} />}
    </label>
  );
}
export const Check = ({ name, label, ...p }) => <label className="check"><input type="checkbox" name={name} {...p} /> {label}</label>;
// Pesan hasil aksi ditampilkan sebagai toast global (components/ux.jsx).
export const Flash = () => null;
export const Badge = ({ s }) => <span className={`badge b-${s}`}>{LABEL[s] ?? s}</span>;
export const Empty = ({ children }) => <p className="empty">{children}</p>;
export function Panel({ title, tone = '', children, aside }) {
  return <section className={`panel ${tone}`}>{(title || aside) && <header><h2>{title}</h2>{aside}</header>}{children}</section>;
}
export const PageHead = ({ title, sub, children }) => (
  <div className="pagehead"><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>{children}</div>
);
export function Table({ head, rows, empty = 'Belum ada data.' }) {
  if (!rows.length) return <Empty>{empty}</Empty>;
  return <div className="tablewrap"><table><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} data-label={head[j]}>{c}</td>)}</tr>)}</tbody></table></div>;
}
export function Stats({ items }) {
  return <div className="stats">{items.map(([label, value, href], i) => {
    const body = <><strong>{value}</strong><span>{label}</span></>;
    return href ? <Link key={label} href={href} className={`stat t${i % 4}`}>{body}</Link> : <div key={label} className={`stat t${i % 4}`}>{body}</div>;
  })}</div>;
}
export function Bars({ data }) {
  const max = Math.max(1, ...data.map((d) => d[1]));
  if (!data.length) return <Empty>Belum ada data untuk ditampilkan.</Empty>;
  return <ul className="bars">{data.map(([l, v]) => <li key={l}><span>{l}</span><i><b style={{ width: `${(v / max) * 100}%` }} /></i><em>{v}</em></li>)}</ul>;
}
export const Meter = ({ value, max = 100 }) => <span className="meter" role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}><b style={{ width: `${Math.min(100, (value / max) * 100)}%` }} /></span>;
