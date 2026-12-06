'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
export default function SideNav({ main, universal, unread }) {
  const path = usePathname(), [open, setOpen] = useState(false);
  const list = (items) => <ul>{items.map(([href, label]) => {
    const on = href === '/app' ? path === href : path.startsWith(href);
    return <li key={href}><Link href={href} aria-current={on ? 'page' : undefined} onClick={() => setOpen(false)}>{label}{href === '/app/notifications' && unread > 0 && <em>{unread}</em>}</Link></li>;
  })}</ul>;
  return <>
    <button className="menubtn btn yellow small" onClick={() => setOpen(!open)} aria-expanded={open}>Menu{unread > 0 ? ` (${unread})` : ''}</button>
    <nav className={open ? 'open' : ''}>{list(main)}<hr />{list(universal)}</nav>
  </>;
}
