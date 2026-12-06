// Seluruh ilustrasi dibuat sendiri dengan SVG.
const INK = '#17143a';
const S = { stroke: INK, strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round' };
const Eyes = ({ x, y, gap = 30, r = 11 }) => (
  <g className="blink" style={{ transformOrigin: `${x + gap / 2}px ${y}px` }}>
    {[0, gap].map((d) => (<g key={d}><ellipse cx={x + d} cy={y} rx={r} ry={r * 1.35} fill="#fff" {...S} /><circle cx={x + d + 3} cy={y + 3} r={r * 0.55} fill={INK} /><circle cx={x + d + 5} cy={y} r={2} fill="#fff" /></g>))}
  </g>
);
export function Tiko({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 220 240" role="img" aria-label="Tiko, maskot tiket">
      <path d="M70 178q-8 22-22 30M146 178q4 22 20 28" fill="none" {...S} strokeWidth="9" />
      <path d="M24 210q2-18 26-12l12 12q4 12-10 12H30q-10 0-6-12zM152 206q6-16 28-8l14 8q8 12-6 14h-30q-10-2-6-14z" fill="#3db2ff" {...S} />
      <g transform="rotate(-7 110 110)">
        <path d="M50 28h120q10 0 10 10v48a18 18 0 000 36v50q0 10-10 10H50q-10 0-10-10v-50a18 18 0 000-36V38q0-10 10-10z" fill="#ff6fae" {...S} />
        <path d="M54 44h112" {...S} stroke="#fff" strokeDasharray="2 12" />
        <Eyes x={90} y={82} gap={40} r={13} />
        <path d="M88 114q22 30 46 0z" fill={INK} {...S} /><path d="M100 126q10-8 22 0q-11 9-22 0z" fill="#ffb3d1" />
        <circle cx="68" cy="108" r="8" fill="#ffe27a" /><circle cx="156" cy="108" r="8" fill="#ffe27a" />
        <rect x="68" y="142" width="84" height="18" rx="9" fill="#fff" {...S} />
      </g>
      <path d="M40 120q-26-6-26-40" fill="none" {...S} strokeWidth="8" />
      <path d="M14 82V20" {...S} /><path d="M14 20h46l-12 15 12 15H14z" fill="#ffe27a" {...S} />
      <path d="M178 112q24 6 30-18" fill="none" {...S} strokeWidth="8" /><circle cx="208" cy="90" r="11" fill="#ff6fae" {...S} />
    </svg>
  );
}
export function Toa({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 180 140" aria-hidden="true">
      <path d="M44 86l10 40q3 9 14 6t8-12l-8-32" fill="#c9a7ff" {...S} />
      <path d="M28 46h34l70-34q8-3 8 6v98q0 9-8 6L62 90H28q-14 0-14-22t14-22z" fill="#3db2ff" {...S} />
      <ellipse cx="139" cy="67" rx="13" ry="53" fill="#ffe27a" {...S} />
      <Eyes x={58} y={64} gap={28} r={9} />
      <path d="M160 40l16-10M163 68h14M160 96l16 10" {...S} />
    </svg>
  );
}
export function Balon({ className = '', color = '#7ee0b8' }) {
  return (
    <svg className={className} viewBox="0 0 100 150" aria-hidden="true">
      <path d="M50 104q-16 18 2 28t-6 16" fill="none" {...S} strokeWidth="3" />
      <ellipse cx="50" cy="52" rx="42" ry="48" fill={color} {...S} /><path d="M42 99h16l4 10H38z" fill={color} {...S} />
      <path d="M24 38q4-18 20-22" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <path d="M32 52q6-8 12 0M58 52q6-8 12 0M40 68q11 12 22 0" fill="none" {...S} />
    </svg>
  );
}
export const Spark = ({ className = '', color = '#ffe27a' }) => (
  <svg className={className} viewBox="0 0 60 60" aria-hidden="true"><path d="M30 3q5 22 27 27-22 5-27 27-5-22-27-27 22-5 27-27z" fill={color} {...S} /></svg>
);
export const Squiggle = ({ className = '', color = '#fff' }) => (
  <svg className={className} viewBox="0 0 140 40" aria-hidden="true"><path d="M5 25q17-28 33 0t33 0 33 0 31-5" fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" /><path d="M5 25q17-28 33 0t33 0 33 0 31-5" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" /></svg>
);
export function Avatar({ id = 1, photo, name = '', size = 48 }) {
  if (photo) return <img className="avatar" src={photo} alt={name} width={size} height={size} />;
  const bg = ['#3db2ff', '#ff6fae', '#ffe27a', '#c9a7ff', '#7ee0b8'][id % 5];
  const skin = ['#ffd7b8', '#f2b48c', '#d9956b', '#ffe0c7'][id % 4];
  const hair = ['#17143a', '#6f3bd1', '#e8517f', '#2c5fd6'][(id * 3) % 4];
  const style = id % 3;
  return (
    <svg className="avatar" viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={name}>
      <rect width="100" height="100" fill={bg} />
      <path d="M12 104q4-30 38-30t38 30z" fill={['#fff', '#6f79f2', '#ff9ec7'][(id + 1) % 3]} {...S} />
      {style === 1 && <path d="M20 70q-8-62 30-60t30 60z" fill={hair} {...S} />}
      <ellipse cx="50" cy="48" rx="25" ry="28" fill={skin} {...S} />
      {style === 0 && <path d="M24 44q-4-30 28-30t25 28q-18 0-28-14-8 14-25 16z" fill={hair} {...S} />}
      {style === 1 && <path d="M25 40q10-24 50 0-4-26-25-24t-25 24z" fill={hair} {...S} />}
      {style === 2 && <g fill={hair} {...S}><circle cx="34" cy="26" r="12" /><circle cx="52" cy="19" r="13" /><circle cx="69" cy="29" r="11" /></g>}
      <circle cx="40" cy="48" r="3.8" fill={INK} /><circle cx="60" cy="48" r="3.8" fill={INK} />
      {id % 4 === 1 && <g fill="none" stroke={INK} strokeWidth="3"><circle cx="40" cy="48" r="9" /><circle cx="60" cy="48" r="9" /><path d="M49 47h2" /></g>}
      <path d="M41 61q9 9 18 0" fill="none" {...S} strokeWidth="3" />
      <circle cx="33" cy="57" r="4" fill="#ff6fae" opacity=".6" /><circle cx="67" cy="57" r="4" fill="#ff6fae" opacity=".6" />
    </svg>
  );
}

const Svg = ({ className, box, children }) => <svg className={className} viewBox={box} aria-hidden="true">{children}</svg>;
export const Roket = ({ className }) => <Svg className={className} box="0 0 170 190"><g transform="rotate(32 85 90)">
  <path d="M68 138q-6 28 17 48 23-20 17-48z" fill="#ffe27a" {...S} /><path d="M77 140q-2 15 8 27 10-12 8-27z" fill="#ff6fae" />
  <path d="M56 92q-32 14-30 54l34-18zM114 92q32 14 30 54l-34-18z" fill="#ff6fae" {...S} />
  <path d="M85 6q48 38 34 134H51Q37 44 85 6z" fill="#fffaff" {...S} /><path d="M62 36q23 14 46 0Q98 17 85 6 72 17 62 36z" fill="#3db2ff" {...S} />
  <circle cx="85" cy="76" r="23" fill="#3db2ff" {...S} /><path d="M74 74q4-8 9 0M89 74q4-8 9 0M76 84q9 10 19 0" fill="none" {...S} strokeWidth="3.5" />
  <path d="M58 122h54" {...S} /></g></Svg>;
export const Kamera = ({ className }) => <Svg className={className} box="0 0 190 160">
  <path d="M60 122l-8 26M128 122l10 26" {...S} strokeWidth="9" /><path d="M38 150h26M126 150h28" {...S} strokeWidth="9" />
  <path d="M52 38l10-20h50l10 20z" fill="#ffe27a" {...S} /><rect x="18" y="36" width="150" height="92" rx="22" fill="#c9a7ff" {...S} />
  <path d="M18 62h150" {...S} /><circle cx="92" cy="84" r="38" fill="#fffaff" {...S} /><circle cx="92" cy="84" r="27" fill="#2c5fd6" {...S} /><circle cx="96" cy="88" r="13" fill={INK} /><circle cx="103" cy="79" r="6" fill="#fff" />
  <circle cx="146" cy="49" r="6" fill="#ff6fae" {...S} strokeWidth="3" /><rect x="30" y="76" width="18" height="12" rx="6" fill="#ff6fae" />
  <path d="M172 24l14-16M176 44h12M158 18l2-14" {...S} /></Svg>;
export const Bulbi = ({ className }) => <Svg className={className} box="0 0 150 180">
  <path d="M75 8V0M20 30l-10-9M130 30l10-9M10 80H0M140 80h10" {...S} />
  <path d="M52 128q-2-18-18-34C10 66 24 18 75 18s65 48 41 76q-16 16-18 34z" fill="#ffe27a" {...S} />
  <path d="M45 48q8-14 22-16" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
  <Eyes x={60} y={70} gap={30} r={9} /><path d="M62 97q13 17 27 0z" fill="#ff6fae" {...S} />
  <rect x="49" y="128" width="52" height="32" rx="9" fill="#9fb0ff" {...S} /><path d="M49 139h52M49 149h52M66 160q9 14 18 0" fill="#9fb0ff" {...S} /></Svg>;
export const Buku = ({ className }) => <Svg className={className} box="0 0 180 150">
  <path d="M14 34q40-20 76 4 36-24 76-4v90q-40-16-76 8-36-24-76-8z" fill="#3db2ff" {...S} />
  <path d="M26 30q34-14 64 8v82q-30-18-64-8zM154 30q-34-14-64 8v82q30-18 64-8z" fill="#fffaff" {...S} />
  <path d="M104 52q18-9 36-7M104 68q18-9 36-7M104 84q18-9 36-7" fill="none" stroke="#8f8ac4" strokeWidth="4" strokeLinecap="round" />
  <Eyes x={44} y={62} gap={24} r={8} /><path d="M46 88q10 12 22 0" fill="none" {...S} /><path d="M118 20v38l9-9 9 7V18" fill="#ff6fae" {...S} /></Svg>;
export const Gim = ({ className }) => <Svg className={className} box="0 0 180 120">
  <path d="M52 18h76q34 0 44 48t-14 48q-16 0-34-26H56q-18 26-34 26Q-2 114 8 66t44-48z" fill="#ff6fae" {...S} />
  <path d="M44 44h14v12h12v14H58v12H44V70H32V56h12z" fill="#fffaff" {...S} strokeWidth="3.5" />
  <circle cx="128" cy="47" r="9" fill="#ffe27a" {...S} strokeWidth="3.5" /><circle cx="146" cy="66" r="9" fill="#7ee0b8" {...S} strokeWidth="3.5" /><circle cx="111" cy="66" r="9" fill="#3db2ff" {...S} strokeWidth="3.5" />
  <path d="M80 42h20" {...S} /></Svg>;
export const Mik = ({ className }) => <Svg className={className} box="0 0 120 180"><g transform="rotate(-24 60 90)">
  <path d="M44 82h32l-8 78q-8 8-16 0z" fill="#6f79f2" {...S} /><circle cx="60" cy="52" r="40" fill="#d9c2f5" {...S} />
  <path d="M28 34l56 52M44 18l52 50M92 34L36 86M76 18L24 66" stroke={INK} strokeWidth="2.5" opacity=".55" /><rect x="22" y="74" width="76" height="18" rx="9" fill="#ffe27a" {...S} /></g></Svg>;
export const Pesawat = ({ className }) => <Svg className={className} box="0 0 220 120">
  <path d="M2 102q34-34 58-6t42-14" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="3 11" strokeLinecap="round" />
  <path d="M96 52L214 8l-48 100-26-32z" fill="#fffaff" {...S} /><path d="M140 76L214 8l-92 55 1 38z" fill="#9fd8ff" {...S} /></Svg>;
export const Nada = ({ className, color = '#fffaff' }) => <Svg className={className} box="0 0 80 90"><path d="M27 68V18l42-12v52M27 34l42-12" fill="none" stroke={INK} strokeWidth="14" strokeLinejoin="round" strokeLinecap="round" /><path d="M27 68V18l42-12v52M27 34l42-12" fill="none" stroke={color} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" /><ellipse cx="17" cy="70" rx="14" ry="11" fill={color} {...S} /><ellipse cx="59" cy="60" rx="14" ry="11" fill={color} {...S} /></Svg>;
export const Awan = ({ className, color = '#fffaff' }) => <Svg className={className} box="0 0 160 90"><path d="M34 80C2 80 0 40 32 40 32 8 80 0 92 28c20-16 50 0 40 22 30 0 30 30 0 30z" fill={color} {...S} /></Svg>;
export const Gelembung = ({ className }) => <Svg className={className} box="0 0 60 60"><circle cx="30" cy="30" r="26" fill="#fff3" stroke="#fff" strokeWidth="3" /><path d="M16 24q4-10 15-11" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></Svg>;

// Lingkaran bergelombang berlapis: latar "portal"
const blob = (r, amp, lobes, phase) => 'M' + Array.from({ length: 120 }, (_, i) => {
  const a = (i / 120) * Math.PI * 2, k = r + Math.sin(a * lobes + phase) * amp + Math.sin(a * 2 + phase * 2) * amp * 0.7;
  return `${(500 + Math.cos(a) * k * 1.12).toFixed(1)} ${(400 + Math.sin(a) * k * 0.9).toFixed(1)}`;
}).join('L') + 'Z';
const RINGS = [[640, 22, 5, 1, '#8f96f7'], [540, 26, 4, 2.4, '#e3c9f7'], [470, 20, 6, 0.6, '#b6a9f4'], [400, 22, 5, 3.6, '#9fb0ff'], [330, 14, 4, 5, '#e3c9f7']];
const STARS = [[330, 300], [372, 505], [645, 268], [690, 470], [420, 235], [585, 540], [300, 410], [708, 360], [510, 215], [455, 560]];
export function Portal({ className }) {
  return <svg className={className} viewBox="0 0 1000 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="1000" height="800" fill="#6f79f2" />
    {RINGS.map(([r, a, l, p, c]) => <path key={r} d={blob(r, a, l, p)} fill={c} stroke={INK} strokeWidth="3" />)}
    <path d={blob(262, 9, 6, 1.7)} fill="#27318a" stroke={INK} strokeWidth="5" />
    {STARS.map(([x, y], i) => <g key={x} transform={`translate(${x} ${y}) scale(${i % 3 ? 0.7 : 1.2})`}><path className="twinkle" style={{ animationDelay: `${i * 0.37}s`, transformBox: 'fill-box', transformOrigin: 'center' }} d="M0-13Q2-2 11 0 2 2 0 13-2 2-11 0-2-2 0-13z" fill={i % 2 ? '#fff' : '#ffe27a'} /></g>)}
  </svg>;
}
// Tepi kertas sobek
export function Torn({ color = '#ffe27a', flip = false }) {
  const pts = Array.from({ length: 81 }, (_, i) => `${i * 15},${(16 + Math.sin(i * 2.31) * 7 + Math.sin(i * 0.57) * 8 + ((i * 37) % 11) - 5).toFixed(1)}`);
  return <svg className={`tear ${flip ? 'flip' : ''}`} viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true"><path d={`M0 41L${pts.join(' L')} L1200 41Z`} fill={color} /></svg>;
}

// Potret karakter satu kartu penuh, tiap id punya latar dan aksesori berbeda
export function Potret({ id = 1, photo, name = '', wide = false }) {
  const bg = ['#3db2ff', '#6f79f2', '#ff6fae', '#c9a7ff', '#35c9a0'][id % 5];
  const skin = ['#ffd7b8', '#f2b48c', '#d9956b', '#ffe0c7'][id % 4];
  const hair = ['#17143a', '#6f3bd1', '#e8517f', '#2c3f9e'][(id * 3) % 4];
  const shirt = ['#ffe27a', '#fffaff', '#ff9ec7', '#9fd8ff'][(id + 1) % 4];
  const h = id % 4, w = wide ? 440 : 240, cx = wide ? 300 : 120;
  const art = <svg className="potret" viewBox={`0 0 ${w} 300`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={name}>
    <rect width={w} height="300" fill={bg} />
    <g opacity=".4" stroke="#fff" fill="none">
      {id % 3 === 0 && [50, 90, 130, 170, 210].map((r) => <circle key={r} cx={cx} cy="150" r={r} strokeWidth="18" />)}
      {id % 3 === 1 && Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.283; return <path key={i} d={`M${cx} 150L${cx + Math.cos(a) * 400} ${150 + Math.sin(a) * 400}`} strokeWidth="16" />; })}
      {id % 3 === 2 && Array.from({ length: 70 }, (_, i) => <circle key={i} cx={(i % 10) * (w / 9)} cy={Math.floor(i / 10) * 46 + (i % 2) * 14} r="5" fill="#fff" />)}
    </g>
    {!photo && <g transform={`translate(${cx - 120} 0)`}>
      {h === 1 && <path d="M52 220Q30 50 120 58t68 162z" fill={hair} {...S} />}
      <path d="M24 306q4-92 96-92t96 92z" fill={shirt} {...S} /><path d="M96 214q24 30 48 0" fill={skin} {...S} />
      <ellipse cx="120" cy="150" rx="58" ry="66" fill={skin} {...S} />
      <circle cx="62" cy="156" r="12" fill={skin} {...S} /><circle cx="178" cy="156" r="12" fill={skin} {...S} />
      {h === 0 && <path d="M60 142q-12-70 62-68t58 68q-40 0-64-34-18 34-56 34z" fill={hair} {...S} />}
      {h === 1 && <path d="M63 132q24-56 114 0-10-60-57-58t-57 58z" fill={hair} {...S} />}
      {h === 2 && <g fill={hair} {...S}>{[[72, 108, 25], [105, 86, 30], [145, 90, 28], [172, 116, 22]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>}
      {h === 3 && <><circle cx="120" cy="66" r="23" fill={hair} {...S} /><path d="M61 140q-4-62 59-62t59 62q-30-34-59-32t-59 32z" fill={hair} {...S} /></>}
      <Eyes x={98} y={148} gap={44} r={9} />
      {id % 5 === 4 && <g fill="none" {...S}><circle cx="98" cy="148" r="21" /><circle cx="142" cy="148" r="21" /><path d="M119 146h2" /></g>}
      <path d="M102 180q18 22 36 0z" fill="#fff" {...S} /><circle cx="82" cy="177" r="9" fill="#ff6fae" opacity=".65" /><circle cx="158" cy="177" r="9" fill="#ff6fae" opacity=".65" />
      {id % 5 === 1 && <g fill="none"><path d="M60 150q-4-88 60-88t60 88" stroke={INK} strokeWidth="14" /><rect x="44" y="138" width="22" height="42" rx="10" fill="#ff6fae" {...S} /><rect x="174" y="138" width="22" height="42" rx="10" fill="#ff6fae" {...S} /></g>}
      {id % 5 === 2 && <g><path d="M184 306l-18-78" {...S} strokeWidth="12" /><circle cx="163" cy="217" r="19" fill="#6f79f2" {...S} /><circle cx="176" cy="262" r="17" fill={skin} {...S} /></g>}
    </g>}
  </svg>;
  if (!photo) return art;
  // foto persegi biasa (JPG/tautan) memenuhi kartu; hanya potongan transparan yang ditumpuk di latar
  if (!/^data:image\/(webp|png)/.test(photo)) return <img className="potret potretpenuh" src={photo} alt={name} />;
  // foto asli ditaruh di atas latar bermotif; PNG/WEBP transparan menyatu dengan kartu
  return <>{art}<img className={`potretfoto ${wide ? 'wide' : ''}`} src={photo} alt={name} /></>;
}
