'use client';
import { useEffect, useRef } from 'react';
// Stiker mengikuti kursor; klik panggung untuk menyebar konfeti.
export default function Panggung({ children, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      el.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    };
    const burst = (e) => {
      if (e.target.closest('a,button')) return;
      const r = el.getBoundingClientRect();
      for (let i = 0; i < 22; i++) {
        const s = document.createElement('i'); s.className = 'confetti';
        s.style.left = `${e.clientX - r.left}px`; s.style.top = `${e.clientY - r.top}px`;
        s.style.background = ['#ff6fae', '#ffe27a', '#3db2ff', '#7ee0b8', '#fff'][i % 5];
        el.appendChild(s);
        const a = (i / 22) * 6.283, d = 60 + Math.random() * 110;
        s.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 60}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => s.remove();
      }
    };
    el.addEventListener('pointermove', move); el.addEventListener('click', burst);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('click', burst); };
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
