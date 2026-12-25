/** Dibujos SVG del reel de Fordlandia (Amazonas, 1928-1945). Todo en un lienzo de 1080x1920. */
import React, { useId } from "react";
import { random } from "remotion";
import { MAGENTA, ORO, lerp } from "./comun";

const uid = () => useId().replace(/:/g, "");
const PIEL = "#e8b98f";
const TINTA = "#2a1d16";
const L6 = { stroke: TINTA, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ---------------------------------------------------------------- la selva
export type Hora = "dia" | "tarde" | "noche" | "gris";
const CIELO: Record<Hora, [string, string]> = { dia: ["#3fa9dc", "#d6f3e6"], tarde: ["#e8743f", "#ffe09a"], noche: ["#060c1c", "#173a48"], gris: ["#5b7280", "#c4d0c8"] };
const VERDES: Record<Hora, [string, string, string, string]> = {
  dia: ["#6fb58a", "#3f8f5a", "#23683c", "#6fae4a"], tarde: ["#a8694e", "#6a5a3c", "#2f4a30", "#8f9444"], noche: ["#16384a", "#0f2c34", "#081c20", "#17382c"], gris: ["#7f9a8e", "#567a62", "#33553f", "#6d8a58"],
};
/** Hilera de copas de árboles, de borde a borde. */
const Copas: React.FC<{ y: number; r: number; color: string; semilla: string; f: number; palmeras?: boolean }> = ({ y, r, color, semilla, f, palmeras }) => (
  <g fill={color}>
    <rect x={-600} y={y} width={2280} height={900} />
    {Array.from({ length: Math.ceil(2280 / (r * 1.15)) }, (_, i) => {
      const px = -600 + i * r * 1.15, k = 0.75 + random(`${semilla}${i}`) * 0.6;
      return <circle key={i} cx={px + Math.sin(f / 50 + i) * 3} cy={y + 14} r={r * k} />;
    })}
    {palmeras && Array.from({ length: 6 }, (_, i) => {
      const px = -260 + i * 300 + random(`${semilla}p${i}`) * 120, h = 210 + random(`${semilla}h${i}`) * 130;
      return (
        <g key={i} transform={`translate(${px}, ${y}) rotate(${Math.sin(f / 40 + i) * 1.4})`}>
          <rect x={-6} y={-h} width={12} height={h} />
          {[-160, -125, -90, -55, -20, 15, 195].map((a) => <path key={a} d="M 0 0 Q 50 -30 104 14 Q 50 0 0 9 Z" transform={`translate(0, ${-h}) rotate(${a})`} />)}
        </g>
      );
    })}
  </g>
);

export const Selva: React.FC<{ y0?: number; hora?: Hora; f?: number; rio?: boolean; piso?: string }> = ({ y0 = 1330, hora = "dia", f = 0, rio, piso }) => {
  const id = uid();
  const [a, b] = CIELO[hora];
  const [v1, v2, v3, v4] = VERDES[hora];
  return (
    <g>
      <defs><linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect x={-600} y={-400} width={2280} height={y0 + 420} fill={`url(#s${id})`} />
      {hora === "noche" && Array.from({ length: 70 }, (_, i) => <circle key={i} cx={-200 + random(`ex${i}`) * 1480} cy={300 + random(`ey${i}`) * (y0 - 560)} r={1 + random(`er${i}`) * 2.6} fill="#fff" opacity={0.5 + 0.4 * Math.sin(f / 12 + i)} />)}
      {hora !== "gris" && <g transform={`translate(${hora === "tarde" ? 560 : 860}, ${hora === "tarde" ? y0 - 330 : 850})`}><circle r={hora === "noche" ? 150 : 300} fill="url(#faro)" opacity={hora === "noche" ? 0.45 : 1} /><circle r={hora === "tarde" ? 110 : 62} fill={hora === "noche" ? "#f4efd8" : "#fff0a8"} /></g>}
      {hora !== "noche" && [0, 1, 2].map((i) => <g key={i} fill="#fff" opacity={0.5} transform={`translate(${((i * 520 + f * 0.5) % 1700) - 300}, ${780 + i * 90})`}><ellipse rx={110} ry={24} /><ellipse cx={-20} cy={-20} rx={56} ry={30} /></g>)}
      <Copas y={y0 - 175} r={74} color={v1} semilla="a" f={f} palmeras />
      <Copas y={y0 - 100} r={62} color={v2} semilla="b" f={f + 40} />
      <Copas y={y0 - 34} r={48} color={v3} semilla="c" f={f + 80} />
      <rect x={-600} y={y0} width={2280} height={2400 - y0} fill={rio ? (hora === "noche" ? "#123844" : hora === "tarde" ? "#a8693c" : "#8a7a4a") : piso ?? v4} />
      {rio
        ? Array.from({ length: 34 }, (_, i) => <rect key={i} x={((random(`rx${i}`) * 1700 + f * (1 + (i % 3))) % 1800) - 400} y={y0 + 20 + random(`ry${i}`) * 520} width={70 + random(`rw${i}`) * 130} height={7} rx={4} fill="#fff" opacity={0.22} />)
        : Array.from({ length: 40 }, (_, i) => {
            const px = -300 + random(`px${i}`) * 1700, py = y0 + 50 + random(`py${i}`) * 560;
            return <path key={i} d={`M ${px} ${py} l -8 -22 M ${px} ${py} l 2 -28 M ${px} ${py} l 11 -19`} stroke="#000" strokeWidth={5} opacity={0.17} strokeLinecap="round" />;
          })}
    </g>
  );
};

/** Hojas gigantes en primer plano, como si espiaras desde la selva. cierra 0..1 las mete en el cuadro. */
export const Follaje: React.FC<{ f: number; cierra?: number; color?: string }> = ({ f, cierra = 0, color = "#0f3a22" }) => (
  <g stroke="#061c10" strokeWidth={5}>
    {[[-1, 900, 20], [-1, 1120, -8], [-1, 1340, -30], [1, 860, 20], [1, 1090, -6], [1, 1320, -28]].map(([l, y, r], i) => (
      <g key={i} transform={`translate(${540 + l * (640 - cierra * 190)}, ${y}) scale(${-l}, 1) rotate(${r + Math.sin(f / 26 + i) * 3})`}>
        <path d="M 0 0 Q 130 -120 330 0 Q 130 120 0 0 Z" fill={i % 2 ? color : "#175232"} /><path d="M 0 0 L 310 0 M 80 0 L 120 -50 M 80 0 L 120 50 M 160 0 L 200 -46 M 160 0 L 200 46" fill="none" opacity={0.7} />
      </g>
    ))}
  </g>
);

// ---------------------------------------------------------------- la ciudad
/** Casita yanqui de madera blanca con techo de metal. calor 0..1 pone el techo al rojo. */
export const Casita: React.FC<{ x: number; y: number; k?: number; calor?: number; vieja?: boolean; f?: number; color?: string; children?: React.ReactNode }> = ({ x, y, k = 1, calor = 0, vieja, f = 0, color, children }) => {
  const pared = color ?? (vieja ? "#cfc7ae" : "#fbf8ee");
  return (
    <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}>
      <ellipse cy={4} rx={230} ry={16} fill="#000" stroke="none" opacity={0.25} />
      <rect x={-190} y={-190} width={380} height={190} fill={pared} />
      {[1, 2, 3, 4, 5].map((i) => <path key={i} d={`M -188 ${-190 + i * 32} L 188 ${-190 + i * 32}`} strokeWidth={3} opacity={0.22} />)}
      <path d="M -224 -184 L -120 -310 L 120 -310 L 224 -184 Z" fill={vieja ? "#8a5a40" : "#aeb9c0"} />
      {calor > 0 && <path d="M -224 -184 L -120 -310 L 120 -310 L 224 -184 Z" fill="#ff4a1c" opacity={calor * (0.8 + 0.15 * Math.sin(f / 5))} />}
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => <path key={i} d={`M ${i * 36} -308 L ${i * 62} -186`} strokeWidth={4} opacity={0.45} />)}
      <rect x={-36} y={-130} width={72} height={130} fill={vieja ? "#5a6a58" : "#3f7a5a"} /><circle cx={22} cy={-62} r={5} fill={ORO} strokeWidth={3} />
      {[-120, 120].map((cx) => <g key={cx}><rect x={cx - 38} y={-140} width={76} height={74} fill={vieja ? "#2f3a38" : "#bfe6f5"} /><path d={`M ${cx} -140 L ${cx} -66 M ${cx - 38} -103 L ${cx + 38} -103`} strokeWidth={4} /></g>)}
      {vieja && <path d="M -190 -10 Q -160 -90 -196 -180 M -170 0 Q -130 -60 -160 -120 M 190 -4 Q 150 -70 186 -150" stroke="#3f7a3a" strokeWidth={12} fill="none" />}
      <g stroke="none">{children}</g>
    </g>
  );
};

/** Ondas de calor que suben. */
export const Calor: React.FC<{ x: number; y: number; f: number; n?: number; o?: number; k?: number }> = ({ x, y, f, n = 5, o = 1, k = 1 }) => (
  <g fill="none" stroke="#ffb04a" strokeWidth={11} strokeLinecap="round">
    {Array.from({ length: n }, (_, i) => {
      const q = (f / 45 + i / n) % 1;
      return <path key={i} d="M 0 0 q 18 -22 0 -44 q -18 -22 0 -44" transform={`translate(${x + (i - (n - 1) / 2) * 76 * k}, ${y - q * 90}) scale(${k})`} opacity={o * Math.sin(q * Math.PI)} />;
    })}
  </g>
);

/** Torre de agua. vieja: oxidada y con enredaderas. */
export const Torre: React.FC<{ x: number; y: number; k?: number; vieja?: boolean }> = ({ x, y, k = 1, vieja }) => {
  const c = vieja ? "#8a5438" : "#8f9ba3";
  return (
    <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}>
      <ellipse cy={4} rx={150} ry={14} fill="#000" stroke="none" opacity={0.25} />
      <g stroke={c} strokeWidth={15} fill="none"><path d="M -120 0 L -78 -430 M 120 0 L 78 -430 M -40 0 L -28 -430 M 40 0 L 28 -430" /><path d="M -112 -90 L 100 -210 M 112 -90 L -100 -210 M -98 -230 L 88 -340 M 98 -230 L -88 -340" strokeWidth={7} /><path d="M -108 -100 L 108 -100 M -98 -220 L 98 -220 M -88 -340 L 88 -340" strokeWidth={9} /></g>
      <path d="M -120 -430 L -120 -590 L 120 -590 L 120 -430 Q 0 -376 -120 -430 Z" fill={vieja ? "#a8765a" : "#e6ecef"} /><path d="M -136 -588 L 0 -668 L 136 -588 Z" fill={vieja ? "#7a4430" : "#b8433a"} />
      <text textAnchor="middle" y={-492} fontFamily="'Reel Anton'" fontSize={48} fill={vieja ? "#6a3c28" : "#1f4fa8"} stroke="none" letterSpacing={1}>FORDLANDIA</text>
      {vieja && <g fill="none"><path d="M -110 0 Q -70 -130 -110 -230 Q -60 -330 -84 -450 M 110 0 Q 70 -90 100 -190" stroke="#3f7a3a" strokeWidth={13} />{[[-90, -100], [-100, -230], [-74, -340], [-86, -450], [88, -100], [98, -190]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={20} fill="#4f8f44" stroke="#2f5a2c" strokeWidth={4} />)}<path d="M -60 -590 L -56 -520 M 40 -586 L 44 -540 M 90 -590 L 92 -480" stroke="#5a2c1c" strokeWidth={6} opacity={0.7} /></g>}
    </g>
  );
};

/** Edificio con cartel. ruina: sin techo, con agujeros y plantas. */
export const Edificio: React.FC<{ x: number; y: number; k?: number; cartel: string; icono?: string; color?: string; ruina?: boolean }> = ({ x, y, k = 1, cartel, icono, color = "#f4ead2", ruina }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}>
    <ellipse cy={4} rx={230} ry={15} fill="#000" stroke="none" opacity={0.25} />
    <path d={ruina ? "M -200 0 L -200 -250 L -150 -220 L -110 -262 L -40 -210 L 20 -250 L 80 -190 L 140 -240 L 200 -170 L 200 0 Z" : "M -200 0 L -200 -250 L 200 -250 L 200 0 Z"} fill={ruina ? "#b5ab90" : color} />
    {!ruina && <path d="M -222 -246 L -170 -306 L 170 -306 L 222 -246 Z" fill="#b8433a" />}
    {[-140, -70, 70, 140].map((cx, i) => <rect key={cx} x={cx - 24} y={-120} width={48} height={64} fill={ruina ? "#1f2a26" : "#bfe6f5"} transform={ruina ? `rotate(${(i - 1.5) * 3}, ${cx}, -90)` : undefined} />)}
    <rect x={-28} y={-96} width={56} height={96} fill={ruina ? "#1f2a26" : "#7a4a2c"} />
    <g transform={ruina ? "rotate(-11, -120, -170)" : undefined}><rect x={-150} y={-212} width={300} height={66} rx={8} fill={ruina ? "#8a8468" : "#fff"} strokeWidth={5} /><text textAnchor="middle" y={-160} fontFamily="'Reel Anton'" fontSize={50} letterSpacing={2} fill={ruina ? "#4a4434" : "#1f2f4a"} stroke="none">{icono ? `${icono} ` : ""}{cartel}</text></g>
    {ruina && <g><path d="M -200 0 Q -150 -90 -190 -190 M 190 0 Q 140 -80 186 -150 M -60 0 Q -90 -60 -50 -110" stroke="#3f7a3a" strokeWidth={13} fill="none" />{[[-176, -80], [-186, -180], [172, -70], [180, -150], [-70, -66], [30, -240]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={24} fill={i % 2 ? "#4f8f44" : "#3f7a3a"} strokeWidth={4} />)}</g>}
  </g>
);

/** Hoyo de golf con bandera. */
export const Golf: React.FC<{ x: number; y: number; k?: number; f: number }> = ({ x, y, k = 1, f }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}><ellipse rx={150} ry={32} fill="#8fd05a" strokeWidth={4} /><ellipse cx={20} rx={18} ry={6} fill="#111" stroke="none" /><path d="M 20 0 L 20 -190" stroke="#f4f0e6" strokeWidth={9} /><path d={`M 22 -190 Q 70 ${-196 + Math.sin(f / 6) * 8} 112 -160 L 22 -128 Z`} fill={MAGENTA} strokeWidth={4} /><circle cx={-60} cy={-8} r={11} fill="#fff" strokeWidth={4} /></g>
);

// ---------------------------------------------------------------- transporte
export const Rueda: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`} stroke={TINTA} strokeWidth={6}>
    <circle r={100} fill="#1c1c20" />{Array.from({ length: 18 }, (_, i) => <rect key={i} x={-7} y={-106} width={14} height={18} rx={3} fill="#33343a" stroke="none" transform={`rotate(${i * 20})`} />)}
    <circle r={68} fill="#d8c9a0" /><circle r={56} fill="#2a2f36" />{Array.from({ length: 6 }, (_, i) => <rect key={i} x={-6} y={-60} width={12} height={120} fill="#d8c9a0" strokeWidth={3} transform={`rotate(${i * 30})`} />)}<circle r={18} fill={ORO} />
  </g>
);

export const Auto: React.FC<{ x: number; y: number; k?: number; f?: number; color?: string }> = ({ x, y, k = 1, f = 0, color = "#23262e" }) => (
  <g transform={`translate(${x}, ${y + Math.sin(f / 2.4) * 2}) scale(${k})`} {...L6}>
    <ellipse cy={5} rx={220} ry={14} fill="#000" stroke="none" opacity={0.3} />
    <path d="M -170 -60 L -170 -150 L -140 -262 L 50 -262 L 66 -156 L 186 -146 L 192 -60 Z" fill={color} /><path d="M -160 -262 L 66 -262 L 56 -284 L -146 -284 Z" fill="#0f1116" />
    <path d="M -146 -160 L -122 -244 L -52 -244 L -52 -160 Z M -36 -160 L -36 -244 L 34 -244 L 48 -160 Z" fill="#d6eef4" />
    <path d="M -200 -52 Q -150 -128 -84 -52 L 70 -52 Q 140 -128 206 -52" fill="none" stroke="#0f1116" strokeWidth={15} /><circle cx={196} cy={-126} r={18} fill="#fff3b8" />
    <Rueda x={-140} y={-46} k={0.48} rot={f * 11} /><Rueda x={136} y={-46} k={0.48} rot={f * 11} />
  </g>
);

/** Vapor de carga con cajones y una casita a bordo. */
export const Barco: React.FC<{ x: number; y: number; k?: number; f: number }> = ({ x, y, k = 1, f }) => (
  <g transform={`translate(${x}, ${y + Math.sin(f / 14) * 6}) rotate(${Math.sin(f / 20) * 1.2}) scale(${k})`} {...L6}>
    {Array.from({ length: 7 }, (_, i) => { const q = (f / 60 + i / 7) % 1; return <circle key={i} cx={-150 - q * 210} cy={-440 - q * 130} r={22 + q * 54} fill="#5a5a60" stroke="none" opacity={0.6 * (1 - q)} />; })}
    <rect x={-182} y={-420} width={66} height={190} fill="#b8433a" /><rect x={-182} y={-390} width={66} height={26} fill="#fff" /><rect x={-250} y={-250} width={230} height={120} fill="#fbf8ee" />
    {[-210, -150, -90].map((c) => <circle key={c} cx={c + 15} cy={-190} r={18} fill="#bfe6f5" />)}
    <Casita x={150} y={-126} k={0.55} />
    <rect x={10} y={-196} width={70} height={68} fill="#c08a4e" strokeWidth={5} /><rect x={260} y={-186} width={62} height={58} fill="#cd9a5c" strokeWidth={5} />
    <path d="M -330 -130 L 380 -130 Q 350 -20 290 10 L -270 10 Q -320 -40 -330 -130 Z" fill="#2f4358" /><path d="M -322 -92 L 368 -92" stroke="#fff" strokeWidth={9} />
    <path d="M -330 16 q 40 -22 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0" stroke="#fff" strokeWidth={9} fill="none" opacity={0.7} />
  </g>
);

export const Lancha: React.FC<{ x: number; y: number; k?: number; f: number; children?: React.ReactNode }> = ({ x, y, k = 1, f, children }) => (
  <g transform={`translate(${x}, ${y + Math.sin(f / 12) * 7}) rotate(${Math.sin(f / 16) * 2}) scale(${k})`} {...L6}>
    <defs><clipPath id="lanchaAdentro"><rect x={-500} y={-1200} width={1000} height={1130} /></clipPath></defs>
    <g stroke="none" clipPath="url(#lanchaAdentro)">{children}</g>
    <path d="M -300 -120 L 310 -120 Q 280 -10 210 0 L -220 0 Q -280 -30 -300 -120 Z" fill="#8a5a34" /><path d="M -290 -82 L 298 -82" stroke="#f1ead8" strokeWidth={9} />
    <path d="M -290 6 q 36 -20 72 0 t 72 0 t 72 0 t 72 0 t 72 0 t 72 0 t 72 0 t 72 0" stroke="#fff" strokeWidth={8} fill="none" opacity={0.7} />
  </g>
);

// ---------------------------------------------------------------- la goma
/** Árbol de goma. enfermo 0..1 mancha las hojas; hojas 1..0 las deja caer. */
export const Arbol: React.FC<{ x: number; y: number; k?: number; f?: number; enfermo?: number; hojas?: number; i?: number }> = ({ x, y, k = 1, f = 0, enfermo = 0, hojas = 1, i = 0 }) => {
  const mez = (a: number[], b: number[]) => `rgb(${a.map((v, j) => Math.round(lerp(v, b[j], enfermo))).join(",")})`;
  const c1 = mez([58, 140, 70], [168, 142, 58]), c2 = mez([86, 170, 84], [196, 164, 74]);
  return (
    <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}>
      <ellipse cy={3} rx={70} ry={11} fill="#000" stroke="none" opacity={0.25} />
      <path d="M -22 0 Q -12 -150 -14 -290 L 14 -290 Q 12 -150 24 0 Z" fill="#b9a58a" /><path d="M 0 -250 L -74 -350 M 0 -260 L 74 -360 M 0 -280 L 0 -400" stroke={TINTA} strokeWidth={17} /><path d="M 0 -250 L -74 -350 M 0 -260 L 74 -360 M 0 -280 L 0 -400" stroke="#b9a58a" strokeWidth={8} />
      <g transform={`rotate(${Math.sin(f / 30 + i) * 1.4}, 0, -290)`}>
        {[[-84, -350, 62], [84, -356, 62], [-40, -412, 66], [46, -418, 64], [0, -350, 66]].map(([cx, cy, r], j) => hojas > j * 0.17 + 0.03 && <circle key={j} cx={cx} cy={cy} r={r * Math.min(1, 0.45 + hojas * 0.6)} fill={j % 2 ? c2 : c1} opacity={Math.min(1, (hojas - j * 0.17) * 5)} />)}
        {enfermo > 0.2 && hojas > 0.3 && [[-96, -360], [-60, -400], [-20, -440], [30, -400], [70, -340], [100, -380], [4, -350], [-50, -330]].map(([cx, cy], j) => <circle key={j} cx={cx} cy={cy} r={10 + (j % 3) * 4} fill="#5a3a1c" stroke="none" opacity={enfermo * hojas} />)}
      </g>
      {hojas < 1 && hojas > 0.02 && Array.from({ length: 6 }, (_, j) => { const q = (f / 40 + j / 6 + i * 0.13) % 1; return <ellipse key={j} cx={-90 + j * 36 + Math.sin(q * 9 + j) * 20} cy={-320 + q * 310} rx={15} ry={8} fill="#a88e3a" strokeWidth={3} transform={`rotate(${q * 300}, ${-90 + j * 36}, ${-320 + q * 310})`} />; })}
    </g>
  );
};

/** Primer plano del tronco: tajo en diagonal, látex y tacita. p 0..1 abre el tajo, l 0..1 llena la taza. */
export const Tajo: React.FC<{ f: number; p: number; l: number }> = ({ f, p, l }) => (
  <g {...L6}>
    <path d="M 250 -400 Q 290 900 230 2300 L 850 2300 Q 790 900 830 -400 Z" fill="#b9a58a" strokeWidth={10} />
    {Array.from({ length: 26 }, (_, i) => <path key={i} d={`M ${300 + random(`tx${i}`) * 460} ${560 + i * 48} q 10 26 -4 52`} stroke="#8a765c" strokeWidth={7} fill="none" />)}
    {[[330, 760, 40], [740, 830, 30], [700, 1420, 44]].map(([a, b, r], i) => <ellipse key={i} cx={a} cy={b} rx={r} ry={r * 0.6} fill="#d6cbb2" stroke="none" opacity={0.7} />)}
    <path d="M 300 900 L 760 1150" stroke="#6a3c22" strokeWidth={44} strokeDasharray={540} strokeDashoffset={540 * (1 - p)} /><path d="M 300 900 L 760 1150" stroke="#e09a68" strokeWidth={26} strokeDasharray={540} strokeDashoffset={540 * (1 - p)} />
    {l > 0 && <g stroke="#fff"><path d="M 310 908 L 750 1148" strokeWidth={15} strokeDasharray={520} strokeDashoffset={520 * (1 - Math.min(1, l * 2))} />{l > 0.3 && <path d={`M 756 1150 Q ${752 + Math.sin(f / 6) * 3} 1210 754 1300`} strokeWidth={14} fill="none" />}</g>}
    <path d="M 640 1280 L 868 1280 Q 860 1420 754 1424 Q 648 1420 640 1280 Z" fill="#c8693f" /><ellipse cx={754} cy={1280} rx={114} ry={24} fill="#7a3a22" />{l > 0.4 && <ellipse cx={754} cy={1284} rx={104 * Math.min(1, l)} ry={19 * Math.min(1, l)} fill="#fff" stroke="none" />}
  </g>
);

/** El hongo, visto con cara de atorrante (en la realidad no se ve a simple vista). */
export const Hongo: React.FC<{ x: number; y: number; k?: number; f: number; serio?: boolean }> = ({ x, y, k = 1, f, serio }) => (
  <g transform={`translate(${x}, ${y + Math.sin(f / 8) * 5}) rotate(${Math.sin(f / 10) * 5}) scale(${k})`} {...L6}>
    {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`rotate(${i * 30 + Math.sin(f / 7 + i) * 4})`}><path d="M 0 -80 L 0 -122" stroke="#5a7a1e" strokeWidth={12} /><circle cy={-126} r={13} fill="#c6e04a" strokeWidth={4} /></g>)}
    <circle r={90} fill="#9cc22e" /><circle cx={-34} cy={-40} r={18} fill="#c6e04a" stroke="none" opacity={0.8} />
    {[-30, 30].map((c) => <g key={c}><circle cx={c} cy={-8} r={22} fill="#fff" strokeWidth={4} /><circle cx={c + Math.sin(f / 14) * 6} cy={-4} r={9} fill="#111" stroke="none" /></g>)}
    <path d="M -56 -42 L -14 -28 M 56 -42 L 14 -28" strokeWidth={9} /><path d={serio ? "M -24 44 L 24 44" : "M -40 32 Q 0 74 40 32 Z"} fill={serio ? "none" : "#5a1a1a"} />
  </g>
);

/** Lupa grande: lo que va adentro se recorta al círculo. */
export const Lupa: React.FC<{ x: number; y: number; r?: number; k?: number; children: React.ReactNode }> = ({ x, y, r = 250, k = 1, children }) => {
  const id = uid();
  return (
    <g transform={`translate(${x}, ${y}) scale(${k})`}>
      <defs><clipPath id={`l${id}`}><circle r={r} /></clipPath></defs>
      <path d={`M ${r * 0.72} ${r * 0.72} L ${r * 1.45} ${r * 1.45}`} stroke={TINTA} strokeWidth={62} strokeLinecap="round" /><path d={`M ${r * 0.72} ${r * 0.72} L ${r * 1.45} ${r * 1.45}`} stroke="#8a5a34" strokeWidth={46} strokeLinecap="round" />
      <circle r={r} fill="#2f6a34" /><g clipPath={`url(#l${id})`}>{children}<path d={`M ${-r * 0.7} ${-r * 0.3} Q ${-r * 0.5} ${-r * 0.75} ${-r * 0.05} ${-r * 0.8}`} stroke="#fff" strokeWidth={22} fill="none" opacity={0.45} strokeLinecap="round" /></g>
      <circle r={r} fill="none" stroke={TINTA} strokeWidth={36} /><circle r={r} fill="none" stroke={ORO} strokeWidth={22} />
    </g>
  );
};

/** Hoja con manchas del hongo (p 0..1). */
export const Hoja: React.FC<{ x: number; y: number; k?: number; rot?: number; p?: number }> = ({ x, y, k = 1, rot = 0, p = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`} {...L6}>
    <path d="M 0 0 Q 170 -190 460 0 Q 170 190 0 0 Z" fill="#4f9f4a" /><path d="M 0 0 L 440 0 M 100 0 L 160 -76 M 100 0 L 160 76 M 200 0 L 262 -72 M 200 0 L 262 72 M 300 0 L 350 -46 M 300 0 L 350 46" fill="none" stroke="#2f6a34" />
    {[[120, -44, 26], [200, 50, 34], [270, -40, 30], [340, 20, 24], [150, 20, 20], [230, -84, 22], [80, 14, 18]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r * Math.max(0, Math.min(1, p * 2 - i * 0.14))} fill="#6a4a1c" stroke="#d8b84a" strokeWidth={5} opacity={p > 0 ? 1 : 0} />)}
  </g>
);

// ---------------------------------------------------------------- las reglas
/** Reloj fichador de madera. roto 0..1 lo raja. */
export const Reloj: React.FC<{ x: number; y: number; k?: number; f: number; roto?: number; ficha?: number }> = ({ x, y, k = 1, f, roto = 0, ficha = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${roto * -13}) scale(${k})`} {...L6}>
    <rect x={-190} y={-290} width={380} height={620} rx={26} fill="#7a4a2a" /><rect x={-164} y={-264} width={328} height={568} rx={16} fill="#96603a" />
    <circle cy={-96} r={148} fill="#f7f0da" strokeWidth={12} />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-5} y={-136} width={10} height={i % 3 ? 16 : 30} fill="#2a1d16" stroke="none" transform={`translate(0, -96) rotate(${i * 30})`} />)}
    <g transform="translate(0, -96)"><path d="M 0 0 L 0 -76" strokeWidth={15} transform={`rotate(${roto > 0 ? 200 : 210})`} /><path d="M 0 0 L 0 -112" strokeWidth={9} transform={`rotate(${roto > 0 ? 124 : Math.floor(f / 15) * 6})`} /><circle r={12} fill={ORO} /></g>
    <rect x={-118} y={96} width={236} height={34} rx={8} fill="#1a120c" />
    <g transform={`translate(0, ${lerp(150, 0, ficha)})`}><rect x={-72} y={112} width={144} height={164} rx={6} fill="#fbf4dc" strokeWidth={5} /><text textAnchor="middle" y={176} fontFamily="'Reel Anton'" fontSize={40} fill="#8b1a1a" stroke="none">FICHA</text><path d="M -48 200 L 48 200 M -48 226 L 48 226 M -48 252 L 20 252" strokeWidth={4} opacity={0.5} /></g>
    {roto > 0.3 && <g fill="none" stroke="#111" strokeWidth={8}><path d="M -20 -240 L 14 -160 L -40 -100 L 30 -40 L -10 40 M 14 -160 L 110 -190 M -40 -100 L -136 -120 M 30 -40 L 120 -10" /><path d="M -190 180 L -80 150 L -20 220 L 60 180 L 190 240" /></g>}
    {roto > 0.3 && [[-260, 300, 30], [240, 330, -20], [150, 390, 60], [-130, 400, 100]].map(([a, b, r], i) => <path key={i} d="M -24 -14 L 28 -4 L 4 24 Z" fill={i % 2 ? "#f7f0da" : "#96603a"} transform={`translate(${a}, ${b}) rotate(${r})`} />)}
    {roto > 0.3 && <path d="M 110 -240 q 30 -40 60 -10 q 20 40 -20 50 q -30 0 -20 -30" fill="none" stroke="#cfd4d8" strokeWidth={8} />}
  </g>
);

export const Plato: React.FC<{ x: number; y: number; k?: number; rot?: number; tipo?: "avena" | "arroz" | "lata" | "vacio" }> = ({ x, y, k = 1, rot = 0, tipo = "vacio" }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`} {...L6}>
    {tipo === "lata" ? (
      <g><path d="M -84 -190 L -84 0 Q 0 34 84 0 L 84 -190 Z" fill="#e0a03a" /><ellipse cy={-190} rx={84} ry={24} fill="#dfe5e8" /><rect x={-84} y={-140} width={168} height={92} fill="#fff" strokeWidth={4} /><text textAnchor="middle" y={-76} fontFamily="'Reel Anton'" fontSize={46} fill="#c8452f" stroke="none">DURAZNO</text></g>
    ) : (
      <g><ellipse rx={140} ry={42} fill="#fff" /><ellipse rx={98} ry={26} fill="#e6ecef" strokeWidth={4} />
        {tipo === "avena" && <g><path d="M -92 -8 Q -80 -76 0 -74 Q 84 -76 92 -8 Q 0 30 -92 -8 Z" fill="#d9c49a" />{[[-40, -40], [0, -52], [40, -36], [-10, -22], [56, -20], [-60, -18]].map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx={13} ry={7} fill="#f1e2be" strokeWidth={3} />)}</g>}
        {tipo === "arroz" && <g><path d="M -90 -6 Q -60 -96 0 -94 Q 64 -96 90 -6 Q 0 28 -90 -6 Z" fill="#9a6a3c" />{Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={-60 + random(`ax${i}`) * 120} cy={-66 + random(`ay${i}`) * 60} rx={10} ry={4} fill="#c8945a" stroke="none" transform={`rotate(${i * 37}, ${-60 + random(`ax${i}`) * 120}, ${-66 + random(`ay${i}`) * 60})`} />)}</g>}
      </g>
    )}
  </g>
);

export const Olla: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`} {...L6}><path d="M -90 -60 L -80 70 Q 0 96 80 70 L 90 -60 Z" fill="#8a97a0" /><ellipse cy={-60} rx={90} ry={22} fill="#3a4248" /><path d="M -90 -36 q -44 8 -4 40 M 90 -36 q 44 8 4 40" fill="none" strokeWidth={13} /><path d="M -56 -20 L -50 50" stroke="#dfe7ec" strokeWidth={12} /></g>
);

/** Comedor de madera con ventanas a la selva. */
export const Comedor: React.FC<{ y0?: number; f: number }> = ({ y0 = 1400, f }) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill="#d8b888" />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M -600 ${600 + i * 70} L 1700 ${600 + i * 70}`} stroke="#a8875a" strokeWidth={5} opacity={0.6} />)}
    {[60, 420, 780].map((px, i) => <g key={px} {...L6}><rect x={px} y={850} width={250} height={210} fill="#7cc8e0" /><circle cx={px + 60 + Math.sin(f / 40 + i) * 4} cy={1030} r={56} fill="#3f8f5a" stroke="none" /><circle cx={px + 170} cy={1016} r={66} fill="#23683c" stroke="none" /><rect x={px} y={850} width={250} height={210} fill="none" strokeWidth={12} stroke="#fbf8ee" /><path d={`M ${px + 125} 850 L ${px + 125} 1060`} stroke="#fbf8ee" strokeWidth={9} /></g>)}
    <rect x={-600} y={y0} width={2280} height={1200} fill="#8a5f3a" /><path d={`M -600 ${y0} L 1700 ${y0}`} stroke={TINTA} strokeWidth={7} />
  </g>
);

export const Mesa: React.FC<{ x: number; y: number; ancho?: number; rot?: number }> = ({ x, y, ancho = 700, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot})`} {...L6}><rect x={-ancho / 2 + 30} y={0} width={28} height={150} fill="#7a4a28" /><rect x={ancho / 2 - 58} y={0} width={28} height={150} fill="#7a4a28" /><rect x={-ancho / 2} y={-24} width={ancho} height={32} rx={6} fill="#a8703c" /></g>
);

/** Chico de un aula, sentado. mal 0..1 lo resfría. */
export const Alumno: React.FC<{ x: number; y: number; k?: number; mal: number; f: number; i: number }> = ({ x, y, k = 1, mal, f, i }) => {
  const piel = ["#e8b98f", "#b97a50", "#8a5636", "#f0c8a0"][i % 4], pelo = ["#3a2218", "#1a1210", "#a86a2c", "#6a3a1c"][(i * 3) % 4], m = mal > 0.5;
  return (
    <g transform={`translate(${x + (m ? Math.sin(f / 2 + i) * 3 : 0)}, ${y}) scale(${k})`} {...L6}>
      <path d="M -58 10 Q -54 -64 0 -66 Q 54 -64 58 10 Z" fill="#fff" /><circle cy={-112} r={54} fill={m ? "#b9cf7a" : piel} /><path d="M -56 -116 Q -62 -178 0 -178 Q 62 -178 56 -116 Q 30 -146 0 -144 Q -30 -146 -56 -116 Z" fill={pelo} />
      {m ? <path d="M -30 -112 l 18 8 l -18 8 M 30 -112 l -18 8 l 18 8" fill="none" /> : [-20, 20].map((c) => <circle key={c} cx={c} cy={-106} r={6} fill="#111" stroke="none" />)}
      {m ? <circle cy={-90} r={13} fill="#ff5a5a" strokeWidth={4} /> : <path d="M -16 -84 Q 0 -70 16 -84" fill="none" />}
      <rect x={-86} y={0} width={172} height={24} rx={5} fill="#c08a4e" /><rect x={-74} y={24} width={16} height={74} fill="#8a5a34" /><rect x={58} y={24} width={16} height={74} fill="#8a5a34" />
    </g>
  );
};

// ---------------------------------------------------------------- mapas y papeles
/** Sudamérica simplificada, con el Amazonas y un punto en el Tapajós. */
export const Sudamerica: React.FC<{ x: number; y: number; k?: number; p?: number; f?: number }> = ({ x, y, k = 1, p = 1, f = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}>
    <path d="M -190 -330 Q -120 -380 -50 -340 Q 40 -340 90 -280 Q 130 -230 200 -210 Q 300 -170 310 -120 Q 300 -60 250 -10 Q 240 70 190 110 Q 130 130 110 190 Q 70 250 30 260 Q 20 310 -30 320 Q -50 380 -70 420 Q -50 480 -90 490 Q -140 450 -140 330 Q -150 180 -150 60 Q -220 0 -260 -90 Q -290 -150 -250 -200 Q -240 -280 -190 -330 Z" fill="#6fae5a" />
    <path d="M 118 -236 Q 50 -210 0 -190 Q -80 -180 -130 -160 Q -180 -150 -220 -170" stroke="#2f7fc1" strokeWidth={15} fill="none" /><path d="M 40 -204 Q 30 -150 10 -110" stroke="#2f7fc1" strokeWidth={10} fill="none" />
    {p > 0 && <g transform={`translate(30, -150) scale(${p})`}><circle r={30 + (f % 40) * 1.5} fill="none" stroke={MAGENTA} strokeWidth={8} opacity={1 - (f % 40) / 40} /><path d="M 0 0 Q -46 -60 -46 -92 A 46 46 0 1 1 46 -92 Q 46 -60 0 0 Z" fill={MAGENTA} /><circle cy={-92} r={18} fill="#fff" strokeWidth={4} /></g>}
  </g>
);

export const Foto: React.FC<{ x: number; y: number; k?: number; rot?: number; pie: string; children: React.ReactNode }> = ({ x, y, k = 1, rot = 0, pie, children }) => {
  const id = uid();
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
      <defs><clipPath id={`f${id}`}><rect x={-200} y={-230} width={400} height={380} /></clipPath></defs>
      <rect x={-220} y={-250} width={440} height={510} fill="#000" opacity={0.35} transform="translate(12, 16)" /><rect x={-220} y={-250} width={440} height={510} fill="#f4f0e6" stroke="#c9c2b0" strokeWidth={4} />
      <rect x={-200} y={-230} width={400} height={380} fill="#a39d92" /><g clipPath={`url(#f${id})`} style={{ filter: "grayscale(1)" }}>{children}</g>
      <text textAnchor="middle" y={222} fontFamily="'Reel Caveat'" fontSize={56} fill="#2a2a3a">{pie}</text>
    </g>
  );
};

export const Billete: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`} stroke="#1f4a2c" strokeWidth={5}><rect x={-90} y={-44} width={180} height={88} rx={6} fill="#8fc48a" /><circle r={30} fill="#d6ecc8" /><text textAnchor="middle" y={18} fontFamily="'Reel Anton'" fontSize={50} fill="#1f4a2c" stroke="none">$</text></g>
);

/** Martillo de juez; rot en grados, golpea la base. */
export const Martillo: React.FC<{ x: number; y: number; k?: number; rot: number }> = ({ x, y, k = 1, rot }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}>
    <ellipse cx={-150} cy={20} rx={170} ry={34} fill="#6a3c22" /><ellipse cx={-150} cy={0} rx={150} ry={28} fill="#96603a" />
    <g transform={`rotate(${rot}, 230, -20)`}><rect x={-130} y={-74} width={370} height={32} rx={14} fill="#a8703c" /><rect x={-210} y={-148} width={124} height={176} rx={18} fill="#8a4f2c" /><path d="M -212 -112 L -84 -112 M -212 -8 L -84 -8" stroke={ORO} strokeWidth={12} /></g>
  </g>
);

export const Farolitos: React.FC<{ y: number; f?: number }> = ({ y, f = 0 }) => (
  <g>
    <path d={`M -40 ${y} Q 540 ${y + 130} 1120 ${y}`} stroke="#fff" strokeWidth={5} fill="none" />
    {Array.from({ length: 9 }, (_, i) => {
      const u = (i + 0.5) / 9, px = -40 + u * 1160, py = y + 4 * 65 * u * (1 - u);
      return <g key={i} transform={`translate(${px}, ${py + 34})`}><circle r={70} fill="url(#farol)" opacity={0.7 + 0.2 * Math.sin(f / 8 + i)} /><ellipse rx={24} ry={30} fill={["#ffd98a", "#ff8a6a", "#8fd6f5"][i % 3]} stroke={TINTA} strokeWidth={4} /></g>;
    })}
  </g>
);

// ---------------------------------------------------------------- personas
export type Gesto = "nada" | "levanta" | "señala" | "cabeza" | "sostiene" | "corre" | "saluda";
/** Persona de frente, pies en (x, y), unos 560*k de alto. */
export const Persona: React.FC<{
  x: number; y: number; k?: number; gesto?: Gesto; mira?: number; boca?: "sonrisa" | "seria" | "o" | "enojada" | "triste"; cejas?: "normal" | "feliz" | "enojo" | "pena"; f?: number;
  ropa?: "jardinero" | "traje" | "pijama" | "remera" | "vestido"; color?: string; pelo?: string; sombrero?: "paja" | "bombin"; bigote?: boolean; cerrados?: boolean; piel?: string; espejo?: boolean; children?: React.ReactNode;
}> = ({ x, y, k = 1, gesto = "nada", mira = 0, boca = "seria", cejas = "normal", f = 0, ropa = "remera", color = "#4a7ab0", pelo = "#5a3a22", sombrero, bigote, cerrados, piel = PIEL, espejo, children }) => {
  const [ax, ay, ahx, ahy, bx, by, bhx, bhy] = {
    nada: [-84, -340, -80, -250, 84, -340, 80, -250], levanta: [-120, -500, -90, -610, 120, -500, 90, -610], señala: [-84, -340, -80, -250, 130, -420, 210, -450], 
    cabeza: [-130, -430, -56, -510, 130, -430, 56, -510], sostiene: [-100, -330, -34, -310, 100, -330, 34, -310], corre: [-110, -350, -50, -390, 110, -350, 100, -270], saluda: [-84, -340, -80, -250, 120, -470, 130, -570],
  }[gesto];
  const pant = { jardinero: "#3f5f94", traje: color, pijama: color, remera: "#3a4458", vestido: "#c89a70" }[ropa];
  const torso = ropa === "jardinero" ? color : color;
  const pierna = gesto === "corre" ? Math.sin(f / 2.6) * 26 : 0;
  const o = mira * 5;
  const L = { stroke: TINTA, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const brazo = (d: string) => <g fill="none" strokeLinecap="round"><path d={d} stroke={TINTA} strokeWidth={40} /><path d={d} stroke={torso} strokeWidth={31} /></g>;
  return (
    <g transform={`translate(${x}, ${y - Math.abs(pierna) * 0.5}) scale(${espejo ? -k : k}, ${k})`}>
      <ellipse cy={4} rx={86} ry={14} fill="#000" opacity={0.28} />
      {[-1, 1].map((l) => (
        <g key={l} transform={`rotate(${l * pierna}, ${l * 24}, -240)`} {...L}><rect x={l * 25 - 21} y={-250} width={42} height={222} fill={pant} /><path d={`M ${l * 25 - 24} 0 L ${l * 25 - 24} -30 L ${l * 25 + 24} -30 L ${l * 25 + 24} 0 Z`} fill="#3a2a20" /></g>
      ))}
      <path d={ropa === "vestido" ? "M -54 -440 Q -64 -330 -110 -130 L 110 -130 Q 64 -330 54 -440 Z" : "M -58 -440 Q -76 -340 -62 -226 L 62 -226 Q 76 -340 58 -440 Z"} fill={torso} {...L} />
      {ropa === "jardinero" && <g {...L}><path d="M -40 -360 L 40 -360 L 62 -280 L 62 -226 L -62 -226 L -62 -280 Z" fill={pant} /><path d="M -36 -358 L -44 -438 M 36 -358 L 44 -438" stroke={pant} strokeWidth={15} /><rect x={-20} y={-334} width={40} height={34} fill="#35507e" strokeWidth={4} /></g>}
      {ropa === "traje" && <g><path d="M -26 -440 L 0 -340 L 26 -440 Z" fill="#fff" /><path d="M -8 -430 L 8 -430 L 11 -360 L 0 -344 L -11 -360 Z" fill={MAGENTA} /></g>}
      {ropa === "pijama" && Array.from({ length: 5 }, (_, i) => <path key={i} d={`M ${-44 + i * 22} -430 L ${-48 + i * 24} -232`} stroke="#fff" strokeWidth={5} opacity={0.6} />)}
      {brazo(`M -54 -420 Q ${ax} ${ay} ${ahx} ${ahy}`)}
      {brazo(`M 54 -420 Q ${bx} ${by} ${bhx} ${bhy}`)}
      <rect x={-16} y={-464} width={32} height={30} fill={piel} />
      <circle cx={-48} cy={-496} r={12} fill={piel} {...L} /><circle cx={48} cy={-496} r={12} fill={piel} {...L} />
      <ellipse cy={-502} rx={49} ry={55} fill={piel} {...L} />
      {ropa === "vestido" && <path d="M -48 -470 Q -76 -570 0 -574 Q 76 -570 48 -470 Q 56 -530 0 -536 Q -56 -530 -48 -470 Z" fill={pelo} {...L} />}
      {ropa !== "vestido" && <path d="M -50 -506 Q -58 -566 0 -568 Q 58 -566 50 -506 Q 38 -540 0 -538 Q -38 -540 -50 -506 Z" fill={pelo} {...L} />}
      {cerrados ? <path d="M -28 -502 q 9 8 18 0 M 10 -502 q 9 8 18 0" {...L} fill="none" /> : [-18, 18].map((cx) => <g key={cx}><circle cx={cx} cy={-502} r={boca === "o" ? 13 : 10} fill="#fff" /><circle cx={cx + o} cy={-502} r={6} fill="#1a1a1a" /></g>)}
      <path d={{ feliz: "M -30 -522 Q -18 -532 -6 -522 M 6 -522 Q 18 -532 30 -522", enojo: "M -32 -528 L -6 -518 M 6 -518 L 32 -528", pena: "M -32 -518 L -8 -528 M 8 -528 L 32 -518", normal: "M -30 -522 L -8 -523 M 8 -523 L 30 -522" }[cejas]} stroke="#3a2a1a" strokeWidth={6} fill="none" strokeLinecap="round" />
      {boca === "o" ? <ellipse cy={-466} rx={10} ry={13} fill="#5a1a1a" /> : <path d={{ sonrisa: "M -20 -472 Q 0 -450 20 -472", seria: "M -14 -466 L 14 -466", enojada: "M -18 -460 Q 0 -476 18 -460", triste: "M -16 -460 Q 0 -474 16 -460" }[boca]} stroke="#7a2a2a" strokeWidth={6} fill="none" strokeLinecap="round" />}
      {bigote && <path d="M -26 -478 Q -12 -492 0 -482 Q 12 -492 26 -478 Q 10 -474 0 -478 Q -10 -474 -26 -478 Z" fill={pelo} />}
      {sombrero === "paja" && <g {...L}><path d="M -46 -536 Q -44 -596 0 -596 Q 44 -596 46 -536 Z" fill="#e2bd6a" /><path d="M -46 -546 L 46 -546" stroke="#8a4a2a" strokeWidth={13} /><ellipse cy={-534} rx={92} ry={15} fill="#efcf80" /></g>}
      {sombrero === "bombin" && <g {...L}><path d="M -46 -536 Q -52 -606 0 -608 Q 52 -606 46 -536 Z" fill="#2a2430" /><path d="M -68 -536 Q 0 -520 68 -536" strokeWidth={14} fill="none" stroke="#2a2430" /></g>}
      <circle cx={ahx} cy={ahy} r={18} fill={piel} {...L} />
      <circle cx={bhx} cy={bhy} r={18} fill={piel} {...L} />
      {children}
    </g>
  );
};

/** Globo de diálogo con texto, en coordenadas del lienzo. */
export const Globo: React.FC<{ x: number; y: number; p: number; texto: string[]; desdeX: number; desdeY: number; ancho?: number; tam?: number }> = ({ x, y, p, texto, desdeX, desdeY, ancho = 400, tam = 62 }) => {
  if (p <= 0) return null;
  return (
    <g opacity={Math.min(1, p * 1.5)}>
      <path d={`M ${x - 40} ${y + 100} L ${desdeX} ${desdeY} L ${x + 40} ${y + 100} Z`} fill="#fff" stroke="#111" strokeWidth={6} />
      <g transform={`translate(${x}, ${y}) scale(${0.6 + 0.4 * Math.min(1, p)})`}>
        <ellipse cx={0} cy={0} rx={ancho} ry={150} fill="#fff" stroke="#111" strokeWidth={6} />
        {texto.map((l, i) => (
          <text key={i} x={0} y={20 + i * tam * 1.1 - (texto.length - 1) * tam * 0.55} textAnchor="middle" fontFamily="'Reel Caveat'" fontSize={tam} fill="#111">{l}</text>
        ))}
      </g>
      <path d={`M ${x - 36} ${y + 96} L ${x + 36} ${y + 96}`} stroke="#fff" strokeWidth={10} />
    </g>
  );
};
