/** Dibujos SVG del reel de las bombas murciélago (Nuevo México, 1943). Todo en un lienzo de 1080x1920. */
import React, { useId } from "react";
import { random } from "remotion";
import { MAGENTA, ORO, lerp } from "./comun";

const uid = () => useId().replace(/:/g, "");
export const OLIVA = "#55603a";
const OLIVA_OSC = "#3c4428";
const PIEL = "#e8c09a";

// ---------------------------------------------------------------- murciélago
/** Cápsula incendiaria con relojito, colgada de un hilo. (0, 0) es el punto de enganche. */
export const Bombita: React.FC<{ k?: number; f?: number; luz?: number }> = ({ k = 1, f = 0, luz = 1 }) => (
  <g transform={`scale(${k})`}>
    <path d="M 0 0 L 0 26" stroke="#e8e0c8" strokeWidth={3} />
    <rect x={-13} y={24} width={26} height={62} rx={12} fill="#b9bfc6" stroke="#4a4f56" strokeWidth={3} />
    <rect x={-13} y={40} width={26} height={10} fill={MAGENTA} />
    <circle cx={0} cy={66} r={9} fill="#fff" stroke="#333" strokeWidth={2} />
    <path d="M 0 66 L 0 60 M 0 66 L 5 66" stroke="#111" strokeWidth={2} />
    <circle cx={0} cy={31} r={4} fill={Math.floor(f / 8) % 2 ? "#ff3048" : "#701020"} opacity={luz} />
  </g>
);

/** Murciélago cola de ratón. "vuela" aletea de frente; "duerme" cuelga cabeza abajo con las alas plegadas. */
export const Murcielago: React.FC<{
  x: number; y: number; k?: number; f?: number; modo?: "vuela" | "duerme"; bomba?: boolean; ojos?: number; rot?: number; silueta?: string; feliz?: boolean;
}> = ({ x, y, k = 1, f = 0, modo = "vuela", bomba, ojos = 1, rot = 0, silueta, feliz }) => {
  const pelo = silueta ?? "#7a5238";
  const ala = silueta ?? "#4e3428";
  const ala2 = silueta ?? "#63453a";
  const cara = (
    <g>
      <path d="M -30 -14 L -40 -58 Q -14 -52 -8 -26 Z M 30 -14 L 40 -58 Q 14 -52 8 -26 Z" fill={pelo} />
      {!silueta && <path d="M -28 -22 L -34 -48 Q -18 -44 -14 -28 Z M 28 -22 L 34 -48 Q 18 -44 14 -28 Z" fill="#c98f7a" />}
      <circle r={32} fill={pelo} />
      {!silueta && (
        <g>
          <ellipse cx={0} cy={10} rx={18} ry={13} fill="#9a6d50" />
          <ellipse cx={0} cy={4} rx={6} ry={4} fill="#2a1712" />
          {ojos > 0.15 ? (
            [-13, 13].map((cx) => (
              <g key={cx}>
                <ellipse cx={cx} cy={-7} rx={8} ry={8 * ojos} fill="#fff" />
                <circle cx={cx} cy={-7} r={5 * Math.min(1, ojos)} fill="#111" />
              </g>
            ))
          ) : (
            <path d="M -20 -7 Q -13 -2 -6 -7 M 6 -7 Q 13 -2 20 -7" stroke="#2a1712" strokeWidth={3.5} fill="none" strokeLinecap="round" />
          )}
          <path d={feliz ? "M -9 13 Q 0 21 9 13" : "M -7 15 L 7 15"} stroke="#2a1712" strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d="M -5 15 L -3 21 L -1 15 M 1 15 L 3 21 L 5 15" fill="#fff" />
        </g>
      )}
    </g>
  );
  if (modo === "duerme") {
    const r = 1 + 0.02 * Math.sin(f / 14);
    return (
      <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
        <path d="M -12 0 L -12 26 M 12 0 L 12 26" stroke={ala} strokeWidth={7} strokeLinecap="round" />
        <ellipse cx={0} cy={78} rx={34} ry={60} fill={pelo} />
        <g transform="translate(0, 146) scale(1, -1)">{cara}</g>
        <g transform={`scale(${r}, 1)`}>
          <path d="M 0 14 Q -54 30 -46 96 Q -40 132 -12 138 Q -6 80 0 40 Z" fill={ala} />
          <path d="M 0 14 Q 54 30 46 96 Q 40 132 12 138 Q 6 80 0 40 Z" fill={ala2} />
        </g>
        {bomba && <g transform="translate(42, 58)"><Bombita f={f} k={0.95} /></g>}
      </g>
    );
  }
  const a = Math.sin(f / 2.6) * 26;
  const alaD = (
    <g>
      <path d="M 14 -14 L 96 -72 L 196 -40 Q 168 -14 164 24 Q 134 2 112 34 Q 86 8 62 36 Q 42 18 16 34 Z" fill={ala} />
      <path d="M 96 -72 L 164 24 M 96 -72 L 112 34 M 96 -72 L 62 36 M 14 -14 L 96 -72 L 196 -40" stroke={ala2} strokeWidth={5} fill="none" />
    </g>
  );
  return (
    <g transform={`translate(${x}, ${y + Math.sin(f / 2.6 + 1.6) * 6 * k}) rotate(${rot}) scale(${k})`}>
      <g transform={`rotate(${-a})`}>{alaD}</g>
      <g transform={`scale(-1, 1) rotate(${-a})`}>{alaD}</g>
      <path d="M -8 60 L 0 96 L 8 60 Z" fill={ala} />
      <ellipse cx={0} cy={26} rx={28} ry={46} fill={pelo} />
      <g transform="translate(0, -32)">{cara}</g>
      {bomba && <g transform={`translate(0, 40) rotate(${Math.sin(f / 7) * 10})`}><Bombita f={f} /></g>}
    </g>
  );
};

/** Bandada lejana: siluetas que aletean dentro de un rectángulo y derivan hacia un lado. */
export const Bandada: React.FC<{ n: number; f: number; x0: number; y0: number; an: number; al: number; k?: number; dx?: number; dy?: number; semilla?: string; color?: string }> = ({ n, f, x0, y0, an, al, k = 0.14, dx = 2, dy = 0, semilla = "b", color = "#1a1210" }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const mod = (v: number, m: number) => ((v % m) + m) % m;
      const px = x0 + mod(random(`${semilla}x${i}`) * an + f * dx * (0.7 + random(`${semilla}v${i}`) * 0.6), an);
      const py = y0 + mod(random(`${semilla}y${i}`) * al + f * dy, al) + Math.sin(f / 9 + i) * 10;
      const q = k * (0.6 + random(`${semilla}k${i}`) * 0.8);
      const al2 = Math.sin(f / 2.2 + i * 1.7) * 60;
      return <path key={i} transform={`translate(${px}, ${py}) scale(${q})`} d={`M 0 40 Q 60 ${20 - al2} 190 ${-20 - al2} Q 110 ${-50 - al2 * 0.4} 26 -20 L 14 -60 L 0 -40 L -14 -60 L -26 -20 Q -110 ${-50 - al2 * 0.4} -190 ${-20 - al2} Q -60 ${20 - al2} 0 40 Z`} fill={color} />;
    })}
  </g>
);

// ---------------------------------------------------------------- fuego y humo
/** Llama con base en (x, y) y alto ~200*k. p 0..1 la hace crecer. */
export const Fuego: React.FC<{ x: number; y: number; k?: number; p?: number; f: number; semilla?: number }> = ({ x, y, k = 1, p = 1, f, semilla = 0 }) => {
  if (p <= 0) return null;
  const m = (i: number) => Math.sin(f / 4 + i * 2.1 + semilla) * 14;
  const alto = 1 + 0.12 * Math.sin(f / 3 + semilla);
  const llama = (w: number, h: number, i: number) =>
    `M ${-w} 0 Q ${-w * 1.1} ${-h * 0.45} ${-w * 0.35 + m(i)} ${-h * 0.62} Q ${-w * 0.2} ${-h * 0.8} ${m(i + 1)} ${-h} Q ${w * 0.25} ${-h * 0.72} ${w * 0.5 + m(i + 2) * 0.5} ${-h * 0.5} Q ${w * 1.1} ${-h * 0.35} ${w} 0 Q 0 ${h * 0.12} ${-w} 0 Z`;
  return (
    <g transform={`translate(${x}, ${y}) scale(${k * p}, ${k * p * alto})`}>
      <path d={llama(76, 220, 0)} fill="#e2401c" />
      <path d={llama(54, 165, 1)} fill="#ff8a1f" />
      <path d={llama(30, 105, 2)} fill="#ffd84a" />
      <path d={llama(13, 55, 3)} fill="#fff6d0" />
    </g>
  );
};

/** Columna de humo que sube desde (x, y). */
export const Humo: React.FC<{ x: number; y: number; k?: number; p?: number; f: number; color?: string }> = ({ x, y, k = 1, p = 1, f, color = "#2a2626" }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x}, ${y}) scale(${k})`} opacity={p}>
      {Array.from({ length: 9 }, (_, i) => {
        const q = (f / 110 + i / 9) % 1;
        return <circle key={i} cx={Math.sin(q * 5 + i) * 26 + q * 90} cy={-q * 620} r={34 + q * 95} fill={color} opacity={0.55 * (1 - q) * Math.min(1, q * 8)} />;
      })}
    </g>
  );

// ---------------------------------------------------------------- desierto y base
/** Desierto de Nuevo México con mesetas y cactus. calor 0..1 agranda el sol. */
export const Desierto: React.FC<{ y0?: number; hora?: "dia" | "tarde" | "noche"; calor?: number; f?: number; solX?: number; solY?: number }> = ({ y0 = 1300, hora = "dia", calor = 0, f = 0, solX = 830, solY = 860 }) => {
  const id = uid();
  const [a, b] = { dia: ["#4fa3d9", "#f6e2b8"], tarde: ["#4a2440", "#f08a4a"], noche: ["#05070f", "#1b2240"] }[hora];
  const [m1, m2, suelo, planta] = { dia: ["#c9805a", "#b0663f", "#e0b77c", "#4f7a3e"], tarde: ["#7a3a3a", "#5f2a2e", "#a8683e", "#33402a"], noche: ["#1a1c30", "#12142a", "#232238", "#10161a"] }[hora];
  return (
    <g>
      <defs>
        <linearGradient id={`d${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
      </defs>
      <rect x={-600} y={-400} width={2280} height={y0 + 400} fill={`url(#d${id})`} />
      {hora === "noche" && Array.from({ length: 70 }, (_, i) => <circle key={i} cx={-200 + random(`es${i}`) * 1480} cy={200 + random(`et${i}`) * y0 * 0.75} r={1 + random(`eu${i}`) * 2.4} fill="#fff" opacity={0.7} />)}
      {hora !== "noche" && (
        <g transform={`translate(${solX}, ${solY})`}>
          <circle r={(150 + 160 * calor) * (1 + 0.03 * Math.sin(f / 10))} fill="url(#faro)" />
          {calor > 0 && Array.from({ length: 12 }, (_, i) => <rect key={i} x={-7} y={-150 - 50 * calor} width={14} height={50 * calor} rx={7} fill="#ffe28a" transform={`rotate(${i * 30 + f * 0.5})`} />)}
          <circle r={74 + 26 * calor} fill="#ffe28a" />
        </g>
      )}
      <path d={`M -600 ${y0} L -600 ${y0 - 120} L -80 ${y0 - 120} L -40 ${y0 - 210} L 190 ${y0 - 210} L 240 ${y0 - 90} L 640 ${y0 - 70} L 690 ${y0 - 170} L 930 ${y0 - 170} L 980 ${y0 - 60} L 1700 ${y0 - 80} L 1700 ${y0} Z`} fill={m1} />
      <path d={`M -600 ${y0} L -600 ${y0 - 50} L 300 ${y0 - 30} L 340 ${y0 - 110} L 520 ${y0 - 110} L 570 ${y0 - 30} L 1700 ${y0 - 40} L 1700 ${y0} Z`} fill={m2} />
      <rect x={-600} y={y0 - 2} width={2280} height={2400 - y0} fill={suelo} />
      {Array.from({ length: 26 }, (_, i) => <ellipse key={i} cx={-300 + random(`p${i}`) * 1700} cy={y0 + 30 + random(`q${i}`) * 620} rx={8 + random(`r${i}`) * 16} ry={5} fill="#000" opacity={0.12} />)}
      {[[60, 40, 0.7], [1010, 60, 0.85], [-160, 90, 1]].map(([x, dy, k], i) => (
        <g key={i} transform={`translate(${x}, ${y0 + dy}) scale(${k})`} stroke={planta} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M 0 0 L 0 -170 M 0 -60 L -48 -60 L -48 -112 M 0 -84 L 46 -84 L 46 -140" />
        </g>
      ))}
    </g>
  );
};

export type Quemado = { barraca?: number; torre?: number; oficina?: number; hangar?: number };
/** La base auxiliar de Carlsbad: dormitorio, oficina, torre de control y hangar. Cada edificio tiene su fuego 0..1. */
export const Base: React.FC<{ y0?: number; fuego?: Quemado; ceniza?: number; f: number; carteles?: boolean }> = ({ y0 = 1330, fuego = {}, ceniza = 0, f, carteles }) => {
  const { barraca = 0, torre = 0, oficina = 0, hangar = 0 } = fuego;
  const pared = (p: number, claro: string) => (p > 0.6 || ceniza > 0 ? "#3a2e28" : claro);
  const alto = 1 - 0.62 * ceniza;
  const cartel = (x: number, y: number, t: string) => carteles && ceniza === 0 && (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={-t.length * 11 - 12} y={-32} width={t.length * 22 + 24} height={44} rx={8} fill="rgba(0,0,0,.75)" />
      <text textAnchor="middle" y={2} fontFamily="'Reel Anton'" fontSize={34} letterSpacing={1} fill="#fff">{t}</text>
    </g>
  );
  return (
    <g>
      <Humo x={160} y={y0 - 160} p={barraca} f={f} /><Humo x={390} y={y0 - 120} k={0.8} p={oficina} f={f + 40} />
      <Humo x={590} y={y0 - 330} k={0.8} p={torre} f={f + 70} /><Humo x={870} y={y0 - 220} k={1.2} p={hangar} f={f + 20} />
      <g transform={`translate(0, ${y0}) scale(1, ${alto})`}>
        {/* hangar */}
        <path d="M 700 0 L 700 -130 Q 870 -290 1040 -130 L 1040 0 Z" fill={pared(hangar, "#8f9a86")} />
        <path d="M 740 0 L 740 -110 L 1000 -110 L 1000 0 Z" fill="#2c332c" />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${752 + i * 80} -128 Q ${770 + i * 60} -180 ${790 + i * 54} -200`} stroke="#000" strokeWidth={4} opacity={0.18} fill="none" />)}
        {/* torre de control */}
        <path d="M 540 0 L 556 -270 L 624 -270 L 640 0 Z" fill={pared(torre, "#c9b48a")} />
        <path d="M 548 -80 L 634 -150 M 552 -150 L 630 -220 M 636 -80 L 552 -150" stroke="#6a5638" strokeWidth={7} />
        <rect x={520} y={-350} width={140} height={86} fill={pared(torre, "#d9c79c")} />
        <rect x={532} y={-334} width={116} height={44} fill="#8fc4dc" />
        <path d="M 510 -350 L 590 -392 L 670 -350 Z" fill="#6b3a2a" />
        {/* oficina */}
        <rect x={320} y={-110} width={150} height={110} fill={pared(oficina, "#d8c8a4")} />
        <path d="M 304 -108 L 395 -170 L 486 -108 Z" fill="#7a4632" />
        <rect x={342} y={-82} width={34} height={36} fill="#8fc4dc" /><rect x={408} y={-76} width={36} height={76} fill="#5a3a26" />
        {/* dormitorio */}
        <rect x={30} y={-130} width={260} height={130} fill={pared(barraca, "#cdb98e")} />
        <path d="M 10 -128 L 60 -206 L 260 -206 L 310 -128 Z" fill="#7a4632" />
        {[56, 116, 206].map((x) => <rect key={x} x={x} y={-98} width={36} height={40} fill="#8fc4dc" />)}
        <rect x={160} y={-88} width={36} height={88} fill="#5a3a26" />
      </g>
      {/* llamas */}
      <Fuego x={90} y={y0 - 120 * alto} k={0.75} p={barraca} f={f} /><Fuego x={170} y={y0 - 180 * alto} k={1.0} p={barraca} f={f} semilla={2} /><Fuego x={250} y={y0 - 110 * alto} k={0.7} p={barraca} f={f} semilla={4} />
      <Fuego x={395} y={y0 - 130 * alto} k={0.85} p={oficina} f={f} semilla={1} />
      <Fuego x={590} y={y0 - 330 * alto} k={0.95} p={torre} f={f} semilla={3} /><Fuego x={575} y={y0 - 120 * alto} k={0.55} p={torre} f={f} semilla={6} />
      <Fuego x={790} y={y0 - 160 * alto} k={0.9} p={hangar} f={f} semilla={5} /><Fuego x={880} y={y0 - 190 * alto} k={1.15} p={hangar} f={f} semilla={7} /><Fuego x={970} y={y0 - 140 * alto} k={0.8} p={hangar} f={f} semilla={8} />
      {barraca === 0 && cartel(160, y0 - 150, "DORMITORIO")}{oficina === 0 && cartel(395, y0 - 122, "OFICINAS")}{torre === 0 && cartel(590, y0 - 190, "TORRE")}{hangar === 0 && cartel(870, y0 - 44, "HANGAR")}
    </g>
  );
};

/** Camión de bomberos de los años 40, de perfil. */
export const CamionBomberos: React.FC<{ x: number; y: number; k?: number; f?: number }> = ({ x, y, k = 1, f = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <ellipse cy={6} rx={260} ry={16} fill="#000" opacity={0.3} />
    <path d="M -240 -40 L -240 -130 L 40 -130 L 40 -200 L 140 -200 L 160 -130 L 236 -120 L 244 -40 Z" fill="#c8202c" />
    <path d="M 56 -186 L 132 -186 L 146 -134 L 56 -134 Z" fill="#a9d4e6" />
    <path d="M -236 -150 L 30 -170 M -236 -174 L 30 -194" stroke="#e8dcc0" strokeWidth={8} />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${-220 + i * 33} -${151 + i * 2.4} l 0 -24`} stroke="#e8dcc0" strokeWidth={6} />)}
    <rect x={-240} y={-84} width={480} height={10} fill={ORO} />
    <circle cx={90} cy={-212} r={16} fill={Math.floor(f / 5) % 2 ? "#ff5060" : "#ffd0d0"} />
    {Math.floor(f / 5) % 2 === 1 && <circle cx={90} cy={-212} r={80} fill="url(#brilloRojo)" />}
    {[-150, 170].map((cx) => <g key={cx}><circle cx={cx} cy={-38} r={42} fill="#1a1a1a" /><circle cx={cx} cy={-38} r={18} fill="#d8d0c0" /></g>)}
  </g>
);

/** Portón de alambre con candado y cartel. */
export const Porton: React.FC<{ y: number }> = ({ y }) => (
  <g transform={`translate(0, ${y})`}>
    {Array.from({ length: 34 }, (_, i) => <path key={i} d={`M ${-120 + i * 40} -330 L ${40 + i * 40} 0 M ${40 + i * 40} -330 L ${-120 + i * 40} 0`} stroke="#c9ced2" strokeWidth={3} opacity={0.5} />)}
    {[-60, 250, 540, 830, 1140].map((x) => <rect key={x} x={x - 9} y={-360} width={18} height={360} fill="#7a8086" />)}
    <path d="M -200 -330 L 1280 -330 M -200 -20 L 1280 -20" stroke="#7a8086" strokeWidth={12} />
    <path d="M -200 -362 L 1280 -362" stroke="#5a6066" strokeWidth={5} strokeDasharray="22 8" />
    <g transform="translate(540, -160)">
      <path d="M -24 -14 L -24 -44 Q 0 -78 24 -44 L 24 -14" stroke="#8a8f94" strokeWidth={11} fill="none" />
      <rect x={-40} y={-16} width={80} height={62} rx={8} fill={ORO} stroke="#7a5a10" strokeWidth={5} />
      <circle cy={10} r={8} fill="#3a2a08" /><rect x={-4} y={10} width={8} height={20} fill="#3a2a08" />
    </g>
  </g>
);

/** Auto de los años 40 con banderita. */
export const Auto: React.FC<{ x: number; y: number; k?: number; color?: string; bandera?: boolean }> = ({ x, y, k = 1, color = "#3f4a34", bandera }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <ellipse cy={6} rx={240} ry={16} fill="#000" opacity={0.3} />
    <path d="M -230 -40 Q -236 -120 -150 -126 Q -110 -214 -20 -214 L 40 -214 Q 90 -210 116 -130 Q 230 -124 234 -40 Z" fill={color} />
    <path d="M -118 -130 Q -90 -194 -30 -194 L -30 -130 Z M -12 -194 L 36 -194 Q 70 -190 92 -130 L -12 -130 Z" fill="#a9c4d4" />
    <path d="M -230 -70 L 234 -70" stroke="#d8d0c0" strokeWidth={7} />
    <circle cx={222} cy={-92} r={14} fill="#ffeeb0" />
    {bandera && <g><path d="M 190 -124 L 190 -200" stroke="#ccc" strokeWidth={5} /><rect x={190} y={-200} width={62} height={38} fill="#b81e2c" /><text x={221} y={-170} textAnchor="middle" fontSize={34} fill="#fff">★</text></g>}
    {[-140, 150].map((cx) => <g key={cx}><circle cx={cx} cy={-36} r={42} fill="#161616" /><circle cx={cx} cy={-36} r={19} fill="#d8d0c0" /></g>)}
  </g>
);

// ---------------------------------------------------------------- el plan
/** Boca de cueva vista desde adentro, con cielo de atardecer. */
export const Cueva: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill="#f0995a" />
    <circle cx={560} cy={1130} r={130} fill="#ffe0a0" />
    <Bandada n={46} f={f} x0={60} y0={760} an={960} al={560} dy={-1.2} dx={1.4} k={0.2} />
    <path d="M -600 -400 L 1680 -400 L 1680 2320 L -600 2320 Z M 130 1420 Q 40 1130 210 900 Q 330 740 560 760 Q 830 740 930 960 Q 1040 1200 920 1440 Q 700 1500 540 1470 Q 300 1500 130 1420 Z" fill="#2b1f22" fillRule="evenodd" />
    {[[250, 850, 90], [380, 770, 130], [640, 760, 110], [790, 800, 80]].map(([x, y, h], i) => <path key={i} d={`M ${x - 26} ${y - 20} L ${x} ${y + h} L ${x + 26} ${y - 20} Z`} fill="#2b1f22" />)}
    <path d="M 130 1420 Q 40 1130 210 900 Q 330 740 560 760 Q 830 740 930 960 Q 1040 1200 920 1440" stroke="#7a4a3a" strokeWidth={10} fill="none" />
  </g>
);

/** Casa japonesa de madera y papel. fuego 0..1 en el techo. */
export const CasaJaponesa: React.FC<{ x: number; y: number; k?: number; f?: number; fuego?: number; luz?: boolean }> = ({ x, y, k = 1, f = 0, fuego = 0, luz = true }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <rect x={-130} y={-140} width={260} height={140} fill="#6b4630" />
    {[-116, -36, 44].map((px) => (
      <g key={px}>
        <rect x={px} y={-122} width={72} height={116} fill={luz ? "#ffe9b0" : "#e9e1cc"} />
        <path d={`M ${px + 24} -122 l 0 116 M ${px + 48} -122 l 0 116 M ${px} -84 l 72 0 M ${px} -46 l 72 0`} stroke="#6b4630" strokeWidth={4} />
      </g>
    ))}
    <path d="M -190 -132 Q -120 -160 -84 -236 L 84 -236 Q 120 -160 190 -132 Z" fill="#39404e" />
    <path d="M -96 -240 L 96 -240" stroke="#232833" strokeWidth={16} strokeLinecap="round" />
    <path d="M -120 -160 L 120 -160 M -100 -194 L 100 -194" stroke="#232833" strokeWidth={4} />
    <Fuego x={-40} y={-200} k={0.9} p={fuego} f={f} semilla={x} /><Fuego x={60} y={-190} k={0.7} p={fuego} f={f} semilla={x + 2} />
  </g>
);

/** Heladera abierta de los años 40 con murciélagos dormidos en cubeteras. */
export const Heladera: React.FC<{ x: number; y: number; f: number; abre?: number; ojos?: number }> = ({ x, y, f, abre = 1, ojos = 0 }) => (
  <g transform={`translate(${x}, ${y})`}>
    <rect x={-270} y={-640} width={540} height={700} rx={50} fill="#e9eef0" stroke="#9aa6ac" strokeWidth={8} />
    <rect x={-226} y={-596} width={452} height={600} rx={20} fill="#bfe3f2" />
    {[0, 1, 2].map((fila) => (
      <g key={fila} transform={`translate(0, ${-400 + fila * 196})`}>
        {[-150, -50, 50, 150].map((cx, i) => (
          <g key={cx}>
            <Murcielago x={cx} y={-168} k={0.82} modo="duerme" ojos={ojos} f={f + i * 9 + fila * 17} />
          </g>
        ))}
        <path d="M -214 -20 L 214 -20 L 206 8 L -206 8 Z" fill="#8fb6c8" />
        {[-100, 0, 100].map((cx) => <rect key={cx} x={cx - 3} y={-20} width={6} height={28} fill="#5f8a9e" />)}
      </g>
    ))}
    {Array.from({ length: 14 }, (_, i) => {
      const q = (f / 120 + random(`fr${i}`)) % 1;
      return <circle key={i} cx={-220 + random(`fx${i}`) * 440} cy={-590 + q * 640} r={4 + random(`fk${i}`) * 5} fill="#fff" opacity={0.8 * (1 - q)} />;
    })}
    <g transform={`translate(270, 0) scale(${lerp(-1, 0.32, abre)}, 1)`}><rect x={0} y={-640} width={540} height={700} rx={50} fill="#f6fafb" stroke="#9aa6ac" strokeWidth={8} /><rect x={440} y={-360} width={22} height={150} rx={10} fill="#8a959a" /></g>
  </g>
);

/** Tubo con bandejas de murciélagos; abre 0..1 separa las bandejas, paracaidas 0..1 lo despliega. */
export const Tubo: React.FC<{ x: number; y: number; k?: number; rot?: number; paracaidas?: number; abre?: number }> = ({ x, y, k = 1, rot = 0, paracaidas = 0, abre = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
    {paracaidas > 0 && (
      <g transform={`translate(0, -150) scale(${paracaidas})`}>
        <path d="M -170 -190 L 0 0 L 170 -190 M -60 -190 L 0 0 L 60 -190" stroke="#eee" strokeWidth={4} fill="none" />
        <path d="M -190 -180 Q -180 -350 0 -356 Q 180 -350 190 -180 Q 126 -214 62 -180 Q 0 -214 -62 -180 Q -126 -214 -190 -180 Z" fill="#f2ead2" />
        <path d="M -62 -180 Q -60 -300 0 -356 Q 60 -300 62 -180 Q 0 -214 -62 -180 Z" fill={MAGENTA} />
      </g>
    )}
    {Array.from({ length: 7 }, (_, i) => (
      <g key={i} transform={`translate(0, ${-110 + i * (36 + abre * 34)})`}>
        <rect x={-62} y={0} width={124} height={34 - abre * 14} rx={5} fill={i % 2 ? "#6f7a5a" : "#7d8866"} stroke="#3c4430" strokeWidth={4} />
      </g>
    ))}
    {abre > 0.05 && <path d={`M -56 -110 L -56 ${110 + abre * 200} M 56 -110 L 56 ${110 + abre * 200}`} stroke="#d8d0b0" strokeWidth={3} />}
    <path d="M -62 -112 Q 0 -172 62 -112 Z" fill="#5a6448" stroke="#3c4430" strokeWidth={4} />
    {abre < 0.05 && <path d="M -62 142 Q 0 178 62 142 Z" fill="#5a6448" />}
  </g>
);

/** Bombardero bimotor de perfil. */
export const Bombardero: React.FC<{ x: number; y: number; k?: number; f: number }> = ({ x, y, k = 1, f }) => (
  <g transform={`translate(${x}, ${y + Math.sin(f / 14) * 8}) scale(${k})`}>
    <path d="M -330 -30 L -370 -160 L -300 -160 L -240 -50 Z" fill="#4a5538" />
    <path d="M -350 -20 Q -200 -70 60 -70 Q 250 -66 310 -10 Q 250 46 60 50 Q -200 40 -350 -20 Z" fill="#66724c" />
    <path d="M 190 -58 Q 270 -46 300 -14 L 210 -14 Z M 60 -68 L 130 -68 L 150 -34 L 60 -34 Z" fill="#a9d4e6" />
    <path d="M -110 0 L 90 0 L 40 60 L -150 60 Z" fill="#4a5538" />
    <ellipse cx={50} cy={34} rx={92} ry={30} fill="#55603f" />
    <ellipse cx={146} cy={34} rx={6} ry={78 * Math.abs(Math.cos(f * 1.3)) + 8} fill="#222" opacity={0.6} />
    <g transform="translate(-150, -8)"><circle r={28} fill="#26437a" /><text y={16} textAnchor="middle" fontSize={44} fill="#fff">★</text></g>
  </g>
);

/** Reloj de cuenta regresiva: p 0..1 vacía el círculo. */
export const Cuenta: React.FC<{ x: number; y: number; r: number; p: number; texto: string }> = ({ x, y, r, p, texto }) => {
  const c = 2 * Math.PI * r;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle r={r + 22} fill="rgba(0,0,0,.75)" />
      <circle r={r} fill="none" stroke="rgba(255,255,255,.2)" strokeWidth={20} />
      <circle r={r} fill="none" stroke={p > 0.75 ? "#ff3048" : ORO} strokeWidth={20} strokeDasharray={c} strokeDashoffset={c * p} transform="rotate(-90)" />
      <text y={r * 0.2} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={r * 0.62} fill="#fff">{texto}</text>
    </g>
  );
};

/** Desván oscuro con vigas, donde se esconden los murciélagos. */
export const Desvan: React.FC<{ rendija?: number }> = ({ rendija = 1 }) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill="#1d1412" />
    <path d="M -300 1500 L 540 640 L 1380 1500 Z" fill="#33231c" />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${540 - i * 150} ${640 + i * 154} L ${540 + i * 150} ${640 + i * 154}`} stroke="#241813" strokeWidth={8} />)}
    <path d="M -300 1500 L 540 640 L 1380 1500" stroke="#5a3c2a" strokeWidth={40} fill="none" />
    <rect x={-600} y={930} width={2280} height={44} fill="#5a3c2a" />
    <rect x={-600} y={930} width={2280} height={8} fill="#7a5640" />
    <path d="M 800 906 L 1300 1900 L 700 1900 Z" fill="#ffe7a8" opacity={0.12 * rendija} />
  </g>
);

/** Carta de Adams con la nota del presidente. */
export const Carta: React.FC<{ x: number; y: number; nota: number; loco: number }> = ({ x, y, nota, loco }) => (
  <g transform={`translate(${x}, ${y}) rotate(-3)`}>
    <rect x={-330} y={-330} width={660} height={700} fill="#f3ead2" stroke="#b9a878" strokeWidth={4} />
    <text x={-290} y={-262} fontFamily="'Reel Elite'" fontSize={34} fill="#2a2118">Sr. Presidente:</text>
    {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-290} y={-226 + i * 42} width={i === 4 ? 320 : 580} height={12} fill="#b3a787" />)}
    <g transform="translate(190, -10) scale(0.5)"><Murcielago x={0} y={0} f={0} bomba /></g>
    {nota > 0 && (
      <g opacity={nota} transform={`translate(0, ${(1 - nota) * 60}) rotate(5)`}>
        <rect x={-300} y={60} width={600} height={270} fill="#ffe680" stroke="#c9a83a" strokeWidth={4} />
        <text textAnchor="middle" y={150} fontFamily="'Reel Caveat'" fontSize={66} fill="#1a2a5a">“Este hombre</text>
        <text textAnchor="middle" y={222} fontFamily="'Reel Caveat'" fontSize={74} fill="#1a2a5a">NO está loco”</text>
        <path d="M -150 244 Q 0 258 170 240" stroke={MAGENTA} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray={330} strokeDashoffset={330 * (1 - loco)} />
        <text textAnchor="middle" y={304} fontFamily="'Reel Caveat'" fontSize={44} fill="#1a2a5a">— F. D. Roosevelt</text>
      </g>
    )}
  </g>
);

/** Civil: el Soldado con pelo, anteojos y traje (o guardapolvo). */
export const Civil: React.FC<React.ComponentProps<typeof Soldado> & { pelo?: string; anteojos?: boolean }> = ({ pelo = "#8a8078", anteojos = true, ...p }) => (
  <g>
    <Soldado casco={false} {...p} />
    <g transform={`translate(${p.x}, ${p.y}) scale(${p.k ?? 1})`}>
      <path d="M -46 -502 Q -52 -560 0 -562 Q 52 -560 46 -502 Q 40 -532 16 -536 Q -20 -530 -46 -502 Z" fill={pelo} />
      {anteojos && [-16, 16].map((cx) => <circle key={cx} cx={cx} cy={-500} r={14} fill="none" stroke="#222" strokeWidth={4} />)}
      {anteojos && <path d="M -3 -500 L 3 -500" stroke="#222" strokeWidth={4} />}
      <path d="M -18 -478 Q 0 -490 18 -478" stroke={pelo} strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  </g>
);

// ---------------------------------------------------------------- personas
export type GestoSoldado = "nada" | "levanta" | "saluda" | "señala" | "telegrafo" | "pinta" | "brinda" | "infla";
/** Soldado norteamericano con casco y uniforme verde oliva. */
export const Soldado: React.FC<{
  x: number; y: number; k?: number; gesto?: GestoSoldado; camina?: number; mira?: number; boca?: "sonrisa" | "seria" | "o" | "picara"; cejas?: "normal" | "feliz" | "sospecha";
  parche?: string; casco?: boolean; gorra?: boolean; auriculares?: boolean; piel?: string; uniforme?: string;
}> = ({ x, y, k = 1, gesto = "nada", camina, mira = 0, boca = "seria", cejas = "normal", parche, casco = true, gorra = false, auriculares = false, piel = PIEL, uniforme = OLIVA }) => {
  const pierna = camina !== undefined ? Math.sin(camina * Math.PI * 2) * 14 : 0;
  const brazos = (): [number, number, number, number, number, number, number, number] => {
    switch (gesto) {
      case "levanta": return [-110, -520, -70, -620, 110, -520, 70, -620];
      case "saluda": return [-78, -330, -76, -240, 110, -500, 40, -540];
      case "señala": return [-78, -330, -76, -240, 130, -440, 210, -470];
      case "telegrafo": return [-90, -330, -40, -280, 100, -320, 60, -270];
      case "pinta": return [-78, -330, -76, -240, 120, -380, 190, -420];
      case "brinda": return [-78, -330, -76, -240, 110, -400, 90, -470];
      case "infla": return [-100, -300, -30, -250, 100, -300, 30, -250];
      default: return [-78, -330, -76, -240, 78, -330, 76, -240];
    }
  };
  const [ax, ay, ahx, ahy, bx, by, bhx, bhy] = brazos();
  const o = mira * 4;
  return (
    <g transform={`translate(${x}, ${y}) scale(${k})`}>
      <ellipse cx={0} cy={4} rx={80} ry={14} fill="#000" opacity={0.28} />
      <g transform={`rotate(${pierna}, -20, -240)`}>
        <rect x={-42} y={-250} width={36} height={220} fill={uniforme} />
        <rect x={-46} y={-40} width={44} height={40} rx={8} fill="#4a3220" />
      </g>
      <g transform={`rotate(${-pierna}, 20, -240)`}>
        <rect x={6} y={-250} width={36} height={220} fill={uniforme} />
        <rect x={2} y={-40} width={44} height={40} rx={8} fill="#4a3220" />
      </g>
      <path d="M -56 -440 C -74 -380 -72 -300 -60 -230 L 60 -230 C 72 -300 74 -380 56 -440 Z" fill={uniforme} />
      <rect x={-62} y={-262} width={124} height={18} fill="#4a3a26" />
      <rect x={-12} y={-264} width={24} height={22} fill="#b89a4a" />
      <path d="M -30 -440 L 0 -405 L 30 -440 Z" fill="#6a7448" />
      <rect x={-46} y={-400} width={30} height={24} rx={4} fill="#000" opacity={0.18} />
      <rect x={16} y={-400} width={30} height={24} rx={4} fill="#000" opacity={0.18} />
      {/* brazos */}
      <path d={`M -54 -425 Q ${ax} ${ay} ${ahx} ${ahy}`} stroke={uniforme} strokeWidth={28} fill="none" strokeLinecap="round" />
      <path d={`M 54 -425 Q ${bx} ${by} ${bhx} ${bhy}`} stroke={uniforme} strokeWidth={28} fill="none" strokeLinecap="round" />
      {parche && (
        <g transform="translate(-74, -390)">
          <path d="M -20 -22 L 20 -22 L 20 12 L 0 26 L -20 12 Z" fill={parche} stroke="#111" strokeWidth={3} />
          <circle cx={0} cy={0} r={7} fill="#f2efe6" />
        </g>
      )}
      {gesto === "pinta" && <path d={`M ${bhx} ${bhy} L ${bhx + 50} ${bhy - 50}`} stroke="#7a5a30" strokeWidth={10} strokeLinecap="round" />}
      {gesto === "pinta" && <rect x={bhx + 40} y={bhy - 66} width={22} height={24} rx={4} fill="#f2efe6" transform={`rotate(45, ${bhx + 50}, ${bhy - 54})`} />}
      {gesto === "brinda" && (
        <g transform={`translate(${bhx}, ${bhy - 30})`}>
          <path d="M -16 -30 L 16 -30 L 10 20 L -10 20 Z" fill="#f2efe6" opacity={0.7} />
          <path d="M -14 -14 L 14 -14 L 10 20 L -10 20 Z" fill="#c9862a" opacity={0.9} />
        </g>
      )}
      <circle cx={ahx} cy={ahy} r={15} fill={piel} />
      <circle cx={bhx} cy={bhy} r={15} fill={piel} />
      {/* cabeza */}
      <rect x={-15} y={-462} width={30} height={26} fill={piel} />
      <ellipse cx={-44} cy={-494} rx={10} ry={15} fill={piel} />
      <ellipse cx={44} cy={-494} rx={10} ry={15} fill={piel} />
      <ellipse cx={0} cy={-496} rx={42} ry={48} fill={piel} />
      <circle cx={-16 + o} cy={-500} r={6} fill="#1a1a1a" />
      <circle cx={16 + o} cy={-500} r={6} fill="#1a1a1a" />
      {cejas === "feliz" && <path d="M -28 -520 Q -16 -530 -4 -520 M 4 -520 Q 16 -530 28 -520" stroke="#3a2a1a" strokeWidth={5} fill="none" />}
      {cejas === "sospecha" && <path d="M -28 -518 L -4 -512 M 4 -512 L 28 -518" stroke="#3a2a1a" strokeWidth={6} fill="none" />}
      {cejas === "normal" && <path d="M -28 -516 L -6 -518 M 6 -518 L 28 -516" stroke="#3a2a1a" strokeWidth={5} fill="none" />}
      {boca === "sonrisa" && <path d="M -18 -470 Q 0 -452 18 -470" stroke="#7a2a2a" strokeWidth={5} fill="none" strokeLinecap="round" />}
      {boca === "seria" && <path d="M -14 -466 L 14 -466" stroke="#7a2a2a" strokeWidth={5} strokeLinecap="round" />}
      {boca === "o" && <ellipse cx={0} cy={-466} rx={8} ry={11} fill="#5a1a1a" />}
      {boca === "picara" && <path d="M -16 -468 Q 4 -456 18 -474" stroke="#7a2a2a" strokeWidth={5} fill="none" strokeLinecap="round" />}
      {casco && !gorra && (
        <g>
          <path d="M -58 -510 Q -56 -578 0 -582 Q 56 -578 58 -510 Z" fill={OLIVA_OSC} />
          <path d="M -66 -510 L 66 -510" stroke={OLIVA_OSC} strokeWidth={12} strokeLinecap="round" />
          <path d="M -30 -560 Q 0 -572 30 -560" stroke="#fff" strokeWidth={4} opacity={0.18} fill="none" />
        </g>
      )}
      {gorra && (
        <g>
          <path d="M -46 -522 Q -40 -560 0 -562 Q 40 -560 46 -522 Z" fill={uniforme} />
          <path d="M -48 -522 L 48 -522" stroke={OLIVA_OSC} strokeWidth={8} />
        </g>
      )}
      {auriculares && (
        <g>
          <path d="M -50 -500 Q -50 -570 0 -572 Q 50 -570 50 -500" stroke="#222" strokeWidth={8} fill="none" />
          <rect x={-62} y={-512} width={22} height={34} rx={8} fill="#222" />
          <rect x={40} y={-512} width={22} height={34} rx={8} fill="#222" />
        </g>
      )}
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
