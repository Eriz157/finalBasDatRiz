'use client';
export default function PrintButton({ label }) { return <button className="btn yellow noprint" onClick={() => window.print()}>{label}</button>; }
