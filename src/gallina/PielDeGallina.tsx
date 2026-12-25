// Reel de 90 s: la piel de gallina, un reflejo heredado de cuando teníamos pelaje.
// Estilo cuaderno (libreta de naturalista), bilingüe (español + inglés).
import React from "react";
import { interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Emoji, Escribe, Fibron, K, MANUSCRITA, Nota, Pagina, ReelCuaderno, Texto, clamp, suave } from "../salud/cuaderno";
import { Personaje } from "../salud/personajes";

const FPS = 30;
const INGLES = "#1f7a74";
const PIEL = "#f6d2b4";
const PIEL_BORDE = "#a9694a";
const PELO = "#5a3a26";
const NERVIO = "#e0a100";
const MUSCULO = "#e2574c";

const avance = (frame: number, desde: number, dur: number) => interpolate(frame, [desde, desde + dur], [0, 1], { ...clamp, easing: suave });
/** Variación fija por índice (sin Math.random) */
const azar = (i: number) => {
  const s = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
const rad = (g: number) => (g * Math.PI) / 180;

/** Aparición con rebote que reserva su lugar: la página no se corre cuando entra algo nuevo */
const Pop: React.FC<{ desde: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ desde, children, style }) => {
  const frame = useCurrentFrame();
  const p = spring({ frame: frame - desde, fps: FPS, config: { damping: 11, stiffness: 150, mass: 0.7 } });
  return <div style={{ transform: `scale(${p})`, visibility: frame < desde ? "hidden" : "visible", ...style }}>{children}</div>;
};

// ─── Texto bilingüe ─────────────────────────────────────────────────────────
const En: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 46 }) => (
  <div style={{ fontFamily: MANUSCRITA, fontWeight: 700, fontSize: size, lineHeight: 1.05, color: INGLES, textAlign: "center", textWrap: "balance" }}>{children}</div>
);

const Titulo: React.FC<{ desde: number; es: React.ReactNode; en: string; size?: number; color?: string }> = ({ desde, es, en, size = 92, color }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
    <Escribe desde={desde} size={size} color={color}>
      {/* aire para que el recorte no corte colas ni bordes de las letras */}
      <div style={{ padding: "6px 24px 26px", margin: "0 -14px -22px" }}>{es}</div>
    </Escribe>
    <Pop desde={desde + 12}><En size={Math.round(size * 0.58)}>{en}</En></Pop>
  </div>
);

const Bi: React.FC<{ desde: number; es: React.ReactNode; en: string; size?: number; color?: string }> = ({ desde, es, en, size = 42, color = K.tinta }) => (
  <Pop desde={desde} style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
    <Texto size={size} color={color}>{es}</Texto>
    <En size={Math.round(size * 1.08)}>{en}</En>
  </Pop>
);

const NotaBi: React.FC<{ desde: number; es: React.ReactNode; en: string; color?: string; giro?: number; size?: number }> = ({ desde, es, en, color, giro = -2, size = 40 }) => (
  <Pop desde={desde}>
    <Nota color={color} giro={giro} ancho={840}>
      <Texto size={size} color={K.tinta}>{es}</Texto>
      <div style={{ height: 8 }} />
      <En size={Math.round(size * 1.1)}>{en}</En>
    </Nota>
  </Pop>
);

const Rotulo: React.FC<{ x: number; y: number; es: string; en: string; color?: string; op?: number; ancla?: "start" | "middle" | "end" }> = ({ x, y, es, en, color = K.tinta, op = 1, ancla = "middle" }) => (
  <g opacity={op} textAnchor={ancla} fontFamily={MANUSCRITA} fontWeight={700}>
    <text x={x} y={y} fontSize={52} fill={color}>{es}</text>
    <text x={x} y={y + 42} fontSize={42} fill={INGLES}>{en}</text>
  </g>
);

// ─── Dibujo 1: antebrazo con pelos. p = 0 acostados, 1 parados ──────────────
const DEDOS: [number, number, number, number, number][] = [
  [690, 205, 822, 176, 40],
  [700, 236, 846, 226, 42],
  [696, 268, 838, 274, 40],
  [684, 298, 808, 318, 36],
];
const Brazo: React.FC<{ p: number; largo: number; fantasma?: number; ancho?: number; id: string }> = ({ p, largo, fantasma = 0, ancho = 870, id }) => {
  const frame = useCurrentFrame();
  const arriba = (x: number) => 150 + 40 * Math.pow(x / 600, 1.6);
  const abajo = (x: number) => 360 - 45 * Math.pow(x / 600, 1.4);
  const N = 25;
  const grano = (x: number) => p * 9 * Math.pow(Math.abs(Math.cos((x / 24 / 2) * Math.PI)), 3);
  const borde: string[] = [];
  for (let x = -10; x <= 610; x += 4) borde.push(`${x},${(arriba(Math.max(0, x)) - grano(x)).toFixed(1)}`);
  const contorno = `M${borde.join(" L")} Q655 176 705 184 Q740 250 700 318 Q650 330 610 ${abajo(610)} Q300 372 -10 362 Z`;
  const pelo = (x: number, y: number, i: number, l: number, color: string, w: number, punteado?: boolean) => {
    const temblor = p * Math.sin(frame / 2.2 + i) * 1.6;
    const ang = rad(74 - p * 70 + (azar(i) - 0.5) * 16 + temblor);
    const L = l * (0.8 + azar(i + 50) * 0.4);
    const tx = x + Math.sin(ang) * L;
    const ty = y - Math.cos(ang) * L;
    const cx = x + Math.sin(ang * 0.6) * L * 0.55;
    const cy = y - Math.cos(ang * 0.6) * L * 0.55;
    return <path key={`${i}-${color}`} d={`M${x} ${y} Q${cx} ${cy} ${tx} ${ty}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={punteado ? "10 10" : undefined} />;
  };
  const interior = Array.from({ length: 60 }, (_, i) => {
    // grilla de 15 × 4 con un poco de desorden
    const x = 14 + (i % 15) * 39 + (Math.floor(i / 15) % 2) * 19 + (azar(i + 200) - 0.5) * 18;
    const y = arriba(x) + 30 + ((Math.floor(i / 15) + (azar(i + 300) - 0.5) * 0.5) / 3.4) * (abajo(x) - arriba(x) - 50);
    return { x, y, i: i + 100 };
  }).sort((a, b) => a.y - b.y);
  return (
    <svg width={ancho} height={(ancho * 420) / 870} viewBox="0 0 870 420" style={{ overflow: "visible", flexShrink: 0 }}>
      <defs>
        <clipPath id={`brazo-${id}`}><rect x={-10} y={-300} width={1000} height={900} /></clipPath>
      </defs>
      <g clipPath={`url(#brazo-${id})`}>
        {/* pelaje fantasma: el que ya no está */}
        {fantasma > 0 && (
          <g opacity={fantasma}>
            {Array.from({ length: 32 }, (_, i) => pelo(6 + i * 19, arriba(6 + i * 19) - 6, i + 400, 150, "#7d9cc4", 5, true))}
          </g>
        )}
        <g strokeLinecap="round" strokeLinejoin="round">
          {DEDOS.map(([a, b, c, d, w], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke={PIEL_BORDE} strokeWidth={w + 11} />)}
          <path d="M640 200 Q690 150 742 122" fill="none" stroke={PIEL_BORDE} strokeWidth={53} />
          <path d={contorno} fill={PIEL} stroke={PIEL_BORDE} strokeWidth={6} />
          {DEDOS.map(([a, b, c, d, w], i) => <line key={i} x1={a - 10} y1={b} x2={c} y2={d} stroke={PIEL} strokeWidth={w} />)}
          <path d="M640 212 Q690 150 742 122" fill="none" stroke={PIEL} strokeWidth={42} />
        </g>
        {interior.map(({ x, y, i }) => (
          <g key={i}>
            <circle cx={x} cy={y} r={11 * p} fill="#fbe3cf" stroke={PIEL_BORDE} strokeWidth={2.5} opacity={p * 0.8} />
            {pelo(x, y, i, largo * 0.8, PELO, 4)}
          </g>
        ))}
        {Array.from({ length: N }, (_, i) => pelo(i * 24, arriba(i * 24) - grano(i * 24), i, largo, PELO, 5))}
        {largo > 60 && Array.from({ length: 40 }, (_, i) => pelo(6 + i * 15, arriba(6 + i * 15) + 2, i + 600, largo, i % 2 ? "#7a5236" : PELO, 5))}
      </g>
    </svg>
  );
};

// ─── Dibujo 2: corte de la piel ─────────────────────────────────────────────
const T_SENAL = 25;
const T_TIRA = 150;
const T_PARA = 265;
const Corte: React.FC = () => {
  const frame = useCurrentFrame();
  const nervio = frame >= T_SENAL;
  const tira = avance(frame, T_TIRA, 30);
  const p = avance(frame, T_TIRA + 8, 40);
  const granito = avance(frame, T_PARA - 10, 30);
  const POROS = [250, 620];
  const sup = (x: number) => 230 - (p * 14 + granito * 34) * POROS.reduce((a, o) => a + Math.exp(-Math.pow((x - o) / 52, 2)), 0) + tira * 12 * POROS.reduce((a, o) => a + Math.exp(-Math.pow((x - o - 190) / 45, 2)), 0);
  const pts: string[] = [];
  for (let x = 0; x <= 870; x += 6) pts.push(`${x},${sup(x).toFixed(1)}`);
  const epi = [...pts].reverse().map((s) => { const [x, y] = s.split(","); return `${x},${Number(y) + 34}`; });
  return (
    <svg width={810} height={650} viewBox="0 -63 870 698" style={{ overflow: "visible", flexShrink: 0 }}>
      <defs><clipPath id="corte-gallina"><rect x={0} y={-60} width={870} height={690} rx={26} /></clipPath></defs>
      <g clipPath="url(#corte-gallina)">
        <path d={`M${pts.join(" L")} L870,630 L0,630 Z`} fill="#fbe0cd" />
        <path d={`M${pts.join(" L")} L${epi.join(" L")} Z`} fill="#f0b993" />
        <path d={`M${pts.join(" L")}`} fill="none" stroke={PIEL_BORDE} strokeWidth={7} />
        {/* nervio */}
        <path d="M-10 575 L880 575" stroke={nervio ? NERVIO : "#cdbf95"} strokeWidth={14} />
        {POROS.map((o, j) => {
          const a = rad(46 - p * 40);
          const oy = sup(o);
          const enPelo = (d: number): [number, number] => [o - Math.sin(a) * d, oy + Math.cos(a) * d];
          const [bx, by] = enPelo(245);
          const [mx, my] = enPelo(160);
          const ex = o + 190;
          const ey = sup(ex) + 36;
          const midx = (mx + ex) / 2;
          const midy = (my + ey) / 2;
          const tx = o + Math.sin(a) * 210;
          const ty = oy - Math.cos(a) * 210;
          const rama = `M${midx + 30} 575 L${midx + 6} ${midy + 16}`;
          return (
            <g key={o} strokeLinecap="round">
              <path d={rama} stroke={nervio ? NERVIO : "#cdbf95"} strokeWidth={9} fill="none" />
              {/* músculo erector: une el folículo con la superficie */}
              <line x1={mx} y1={my} x2={ex} y2={ey} stroke="#8f2d27" strokeWidth={26 + tira * 16} />
              <line x1={mx} y1={my} x2={ex} y2={ey} stroke={MUSCULO} strokeWidth={17 + tira * 16} />
              {[0.3, 0.5, 0.7].map((t) => <line key={t} x1={mx + (ex - mx) * (t - 0.06)} y1={my + (ey - my) * (t - 0.06)} x2={mx + (ex - mx) * (t + 0.06)} y2={my + (ey - my) * (t + 0.06)} stroke="#ffc2ba" strokeWidth={4} />)}
              {/* folículo y pelo */}
              <line x1={bx} y1={by} x2={o} y2={oy + 4} stroke="#d98f66" strokeWidth={42} strokeLinecap="butt" />
              <circle cx={bx} cy={by} r={30} fill="#d98f66" />
              <circle cx={bx} cy={by} r={16} fill={PELO} />
              <line x1={bx} y1={by} x2={tx} y2={ty} stroke={PELO} strokeWidth={13} />
              {/* señal que viaja hasta el músculo */}
              {nervio && [0, 1].map((k) => {
                const t = ((frame - T_SENAL + k * 22 + j * 8) % 44) / 44;
                const ini = midx + 30;
                const x = t < 0.6 ? ini - 260 * (1 - t / 0.6) : ini + (-24 * (t - 0.6)) / 0.4;
                const y = t < 0.6 ? 575 : 575 + ((midy + 16 - 575) * (t - 0.6)) / 0.4;
                return <circle key={k} cx={x} cy={y} r={13} fill="#fff6c4" stroke={NERVIO} strokeWidth={6} />;
              })}
            </g>
          );
        })}
      </g>
      <rect x={0} y={-60} width={870} height={690} rx={26} fill="none" stroke={K.tinta} strokeWidth={5} />
    </svg>
  );
};

const Paso: React.FC<{ desde: number; hasta: number; n: number; es: React.ReactNode; en: string; color: string }> = ({ desde, hasta, n, es, en, color }) => {
  const frame = useCurrentFrame();
  if (frame < desde || frame >= hasta) return null;
  return (
    <Pop desde={desde}>
      <div style={{ width: 860, display: "flex", alignItems: "center", gap: 26, background: "#fff", border: `5px solid ${color}`, borderRadius: 24, padding: "18px 28px", boxSizing: "border-box" }}>
        <div style={{ fontFamily: MANUSCRITA, fontWeight: 700, fontSize: 130, lineHeight: 0.9, color }}>{n}</div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
          <Texto size={42} color={K.tinta}>{es}</Texto>
          <En size={46}>{en}</En>
        </div>
      </div>
    </Pop>
  );
};

// ─── Dibujo 3: pelaje que atrapa aire tibio ─────────────────────────────────
const Pelaje: React.FC = () => {
  const frame = useCurrentFrame();
  const p = avance(frame, 90, 35);
  const alto = 60 + p * 165;
  return (
    <svg width={870} height={520} viewBox="0 0 870 520" style={{ overflow: "visible", flexShrink: 0 }}>
      <defs><clipPath id="pelaje-gallina"><rect width={870} height={520} rx={26} /></clipPath></defs>
      <g clipPath="url(#pelaje-gallina)">
        <rect width={870} height={520} fill="#dcecf8" />
        {/* capa de aire tibio */}
        <rect y={410 - alto} width={870} height={alto} fill="#ffc977" opacity={0.25 + p * 0.45} />
        {Array.from({ length: 13 }, (_, i) => {
          const t = ((frame + i * 23) % 120) / 120;
          const x = 30 + ((i * 197) % 820) + Math.sin(frame / 20 + i) * 14;
          const y = -30 + t * (410 - alto);
          return <text key={i} x={x} y={y} fontSize={46} fill="#5f94c4" textAnchor="middle" fontFamily="'DejaVu Sans', sans-serif" opacity={t > 0.85 ? (1 - t) / 0.15 : 1}>✱</text>;
        })}
        <rect y={405} width={870} height={120} fill="#f0b993" />
        <path d="M0 405 H870" stroke={PIEL_BORDE} strokeWidth={7} />
        {Array.from({ length: 48 }, (_, i) => {
          const x = -40 + i * 19;
          const a = rad(76 - p * 68 + (azar(i) - 0.5) * 12);
          const L = 235 * (0.88 + azar(i + 9) * 0.2);
          return <path key={i} d={`M${x} 412 Q${x + Math.sin(a * 0.6) * L * 0.55} ${412 - Math.cos(a * 0.6) * L * 0.55} ${x + Math.sin(a) * L} ${412 - Math.cos(a) * L}`} fill="none" stroke={i % 3 ? "#7a5236" : PELO} strokeWidth={7} strokeLinecap="round" />;
        })}
        {/* calorcito que queda adentro */}
        {Array.from({ length: 9 }, (_, i) => {
          const t = ((frame + i * 17) % 70) / 70;
          return <circle key={i} cx={50 + i * 96} cy={390 - t * (alto - 40)} r={11} fill="#ff8a3c" stroke="#fff" strokeWidth={3} opacity={p * Math.sin(t * Math.PI)} />;
        })}
      </g>
      <rect width={870} height={520} rx={26} fill="none" stroke={K.tinta} strokeWidth={5} />
      <Rotulo x={435} y={452} es={p > 0.5 ? "pelo parado: abriga más" : "pelo acostado"} en={p > 0.5 ? "hair up: warmer" : "hair down"} />
    </svg>
  );
};

// ─── Dibujo 4: gato que se infla ────────────────────────────────────────────
type P2 = [number, number];
const bez = (a: P2, b: P2, c: P2, d: P2, t: number): P2 => {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]) as P2;
};
const LOMO: [P2, P2, P2, P2] = [[235, 330], [250, 130], [520, 110], [590, 300]];
const COLA: [P2, P2, P2, P2] = [[245, 330], [110, 330], [200, 170], [110, 70]];
const puas = (c: [P2, P2, P2, P2], n: number, base: number, l: number, lados: number[], off: number) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    const [x, y] = bez(...c, t);
    const [x2, y2] = bez(...c, Math.min(1, t + 0.01));
    const h = Math.hypot(x2 - x, y2 - y) || 1;
    const tx = (x2 - x) / h;
    const ty = (y2 - y) / h;
    return lados.map((s) => {
      const nx = ty * s;
      const ny = -tx * s;
      const L = off + l * (0.8 + azar(i + 30) * 0.4);
      return `M${x - tx * base} ${y - ty * base} L${x + nx * L} ${y + ny * L} L${x + tx * base} ${y + ty * base} Z`;
    }).join(" ");
  }).join(" ");
const Gato: React.FC = () => {
  const frame = useCurrentFrame();
  const p = avance(frame, 60, 14);
  const tiembla = p * Math.sin(frame * 1.7) * 2;
  const C = "#3b3f55";
  const marca = avance(frame, 95, 15);
  const linea = (c: [P2, P2, P2, P2]) => `M${c[0]} C${c[1]} ${c[2]} ${c[3]}`;
  return (
    <svg width={870} height={560} viewBox="0 0 870 560" style={{ overflow: "visible", flexShrink: 0 }}>
      <path d="M60 526 H740" stroke={K.lapiz} strokeWidth={5} strokeLinecap="round" />
      <g transform={`translate(${tiembla} 0)`} strokeLinecap="round" strokeLinejoin="round">
        <g transform={`translate(0 ${-p * 14})`}>
          <path d={puas(COLA, 17, 15, p * 32, [1, -1], 14)} fill={C} />
          <path d={linea(COLA)} fill="none" stroke={C} strokeWidth={30 + p * 12} />
          <path d={puas(LOMO, 23, 17, p * 58, [1], 12)} fill={C} />
          <path d={`${linea(LOMO)} Q600 370 540 385 Q410 330 300 395 Q225 400 235 330 Z`} fill={C} stroke={C} strokeWidth={14} />
          {[[268, 350, 250, 0], [318, 360, 322, 0], [520, 350, 508, 0], [566, 340, 580, 0]].map(([x, y, x2], i) => <line key={i} x1={x} y1={y} x2={x2} y2={508 + p * 14} stroke={C} strokeWidth={38} />)}
          {/* cabeza */}
          <path d="M562 262 L566 172 L622 222 Z M700 262 L704 172 L648 222 Z" fill={C} stroke={C} strokeWidth={10} />
          <path d="M578 232 L579 196 L604 220 Z M688 232 L690 196 L664 220 Z" fill="#f2a7a7" />
          <ellipse cx={633} cy={290} rx={86} ry={76} fill={C} />
          <ellipse cx={600} cy={280} rx={21} ry={14 + p * 12} fill="#ffe066" />
          <ellipse cx={668} cy={280} rx={21} ry={14 + p * 12} fill="#ffe066" />
          <ellipse cx={600} cy={280} rx={6} ry={12 + p * 6} fill="#1b1d2b" />
          <ellipse cx={668} cy={280} rx={6} ry={12 + p * 6} fill="#1b1d2b" />
          <path d="M626 306 h16 l-8 10 Z" fill="#f2a7a7" />
          {p > 0.4 ? <path d="M610 326 Q634 318 658 326 Q650 354 634 354 Q618 354 610 326 Z M617 327 l5 13 l6 -14 M640 326 l6 14 l5 -13" fill="#8f2d27" stroke="#fff" strokeWidth={3} /> : <path d="M618 326 Q626 334 634 326 Q642 334 650 326" fill="none" stroke="#fff" strokeWidth={4} />}
          <path d="M575 306 L520 298 M576 318 L522 324 M692 306 L748 298 M691 318 L746 324" stroke="#9aa0b8" strokeWidth={4} />
        </g>
      </g>
      {/* cuánto "creció" */}
      <g opacity={marca} stroke={K.rojo} strokeWidth={7} strokeLinecap="round" fill="none">
        <path d={`M800 ${175 - marca * 77} V520 M776 520 H824 M776 ${175 - marca * 77} H824`} />
        <path d="M742 175 H790" strokeDasharray="4 16" opacity={0.7} />
      </g>
    </svg>
  );
};

// ─── Dibujo 5: línea de tiempo del pelaje ───────────────────────────────────
const Tiempo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [70, 175], [0, 1], clamp);
  const largo = 135 - t * 113;
  const sube = (d: number) => interpolate(frame, [d, d + 12, d + 34, d + 46], [0, 1, 1, 0], clamp);
  const p = Math.max(sube(22), avance(frame, 195, 14));
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <div style={{ height: 70 }} />
      <Brazo p={p} largo={largo} id="tiempo" ancho={820} />
      <svg width={870} height={150} viewBox="0 0 870 150" style={{ overflow: "visible" }}>
        <path d="M60 30 H800 m-24 -18 l26 18 l-26 18" fill="none" stroke={K.tinta} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={90 + t * 660} cy={30} r={22} fill={K.rojo} stroke="#fff" strokeWidth={6} />
        <Rotulo x={40} y={98} es="nuestros antepasados" en="our ancestors" ancla="start" />
        <Rotulo x={810} y={98} es="hoy" en="today" ancla="end" />
      </svg>
    </div>
  );
};

// ─── Dibujo 6: la mitad se eriza ────────────────────────────────────────────
const Cara: React.FC<{ eriza: boolean; i: number }> = ({ eriza, i }) => {
  const frame = useCurrentFrame();
  const p = eriza ? avance(frame, 150 + i * 5, 14) : 0;
  return (
    <svg width={135} height={144} viewBox="-75 -95 150 160" style={{ overflow: "visible" }}>
      {Array.from({ length: 9 }, (_, k) => {
        const a = rad(-64 + k * 16);
        const L = 50 + p * 30;
        return <line key={k} x1={Math.sin(a) * 40} y1={-Math.cos(a) * 40} x2={Math.sin(a) * L} y2={-Math.cos(a) * L} stroke={PELO} strokeWidth={9} strokeLinecap="round" />;
      })}
      <circle r={46} fill={p > 0.5 ? K.amarillo : "#fff"} stroke={K.tinta} strokeWidth={6} />
      <circle cx={-16} cy={-6} r={p > 0.5 ? 7 : 5} fill={K.tinta} />
      <circle cx={16} cy={-6} r={p > 0.5 ? 7 : 5} fill={K.tinta} />
      {p > 0.5 ? <ellipse cy={20} rx={9} ry={11} fill={K.tinta} /> : <path d="M-13 18 Q0 26 13 18" fill="none" stroke={K.tinta} strokeWidth={5} strokeLinecap="round" />}
    </svg>
  );
};

const Oyente: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "relative", width: 700, height: 270, overflow: "hidden", flexShrink: 0 }}>
      <div style={{ position: "absolute", left: 175, top: 0 }}><Personaje tipo="chico" expresion="feliz" size={350} /></div>
      {/* auriculares */}
      <svg width={700} height={270} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M262 165 A88 104 0 0 1 438 165" fill="none" stroke={K.rojo} strokeWidth={16} strokeLinecap="round" />
        <rect x={242} y={140} width={36} height={70} rx={17} fill={K.rojo} stroke={K.tinta} strokeWidth={5} />
        <rect x={422} y={140} width={36} height={70} rx={17} fill={K.rojo} stroke={K.tinta} strokeWidth={5} />
      </svg>
      {[0, 1, 2, 3].map((i) => {
        const t = ((frame + i * 20) % 80) / 80;
        const lado = i % 2 ? 1 : -1;
        return <div key={i} style={{ position: "absolute", left: 325 + lado * (150 + t * 110), top: 220 - t * 180, fontSize: 90, fontWeight: 700, color: [K.rojo, K.tinta, K.verde, NERVIO][i], fontFamily: "'DejaVu Sans', sans-serif", opacity: Math.sin(t * Math.PI), lineHeight: 1 }}>{i % 2 ? "♫" : "♪"}</div>;
      })}
    </div>
  );
};

// ─── Dibujo 7: el nervio despierta a las células madre del pelo (ratones) ───
const Raton: React.FC = () => {
  const frame = useCurrentFrame();
  const a = avance(frame, 45, 20);
  const b = avance(frame, 85, 20);
  const c = avance(frame, 125, 20);
  const crece = avance(frame, 135, 60);
  const flecha = (x: number, op: number) => <path d={`M${x} 390 h62 m-20 -18 l20 18 l-20 18`} fill="none" stroke={K.tinta} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={op} />;
  return (
    <svg width={870} height={590} viewBox="0 0 870 590" style={{ overflow: "visible", flexShrink: 0 }}>
      {/* ratón */}
      <g transform="translate(435 140)" strokeLinecap="round" strokeLinejoin="round">
        <path d={`M-150 70 Q-250 90 -270 ${20 + Math.sin(frame / 10) * 14} Q-280 -30 -330 -10`} fill="none" stroke="#d99a96" strokeWidth={12} />
        {Array.from({ length: 17 }, (_, i) => {
          const g = rad(-78 + i * 8.5);
          const L = 1 + crece * 0.32 * (0.8 + azar(i) * 0.4);
          return <line key={i} x1={-30 + Math.sin(g) * 125} y1={85 - Math.cos(g) * 128} x2={-30 + Math.sin(g) * 125 * L} y2={85 - Math.cos(g) * 128 * L} stroke="#77798a" strokeWidth={7} />;
        })}
        <path d="M-165 88 Q-165 -45 -30 -45 Q60 -45 110 5 Q175 25 205 70 Q190 92 130 92 Z" fill="#b9bbc9" stroke="#5d5f70" strokeWidth={6} />
        <circle cx={78} cy={-22} r={38} fill="#b9bbc9" stroke="#5d5f70" strokeWidth={6} />
        <circle cx={78} cy={-22} r={21} fill="#f2b8b4" />
        <circle cx={140} cy={36} r={9} fill="#22232e" />
        <circle cx={205} cy={68} r={11} fill="#e58a86" />
        <path d="M-90 92 v14 M-50 92 v14 M70 92 v14 M105 92 v14" stroke="#d99a96" strokeWidth={14} />
        <path d="M180 74 l58 -14 M180 80 l60 6" stroke="#5d5f70" strokeWidth={3} />
      </g>
      {/* esquema */}
      <g opacity={a}>
        <circle cx={140} cy={390} r={92} fill="#fff" stroke={NERVIO} strokeWidth={7} />
        <path d="M72 400 L112 400 L128 350 L152 435 L168 400 L208 400" fill="none" stroke={NERVIO} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <Rotulo x={140} y={530} es="nervio" en="nerve" color="#a87900" />
      </g>
      {flecha(247, b)}
      <g opacity={b}>
        <circle cx={435} cy={390} r={92} fill="#fff" stroke={K.verde} strokeWidth={7} />
        {[[-34, -26], [32, -34], [-4, 26], [-52, 30], [46, 24]].map(([x, y], i) => (
          <g key={i} transform={`translate(${435 + x} ${390 + y}) scale(${1 + Math.sin(frame / 7 + i) * 0.07})`}><circle r={24} fill="#c8f7d0" stroke={K.verde} strokeWidth={5} /><circle r={8} fill={K.verde} /></g>
        ))}
        <Rotulo x={435} y={530} es="células madre" en="stem cells" color={K.verde} />
      </g>
      {flecha(542, c)}
      <g opacity={c}>
        <circle cx={730} cy={390} r={92} fill="#fff" stroke={PELO} strokeWidth={7} />
        <path d="M655 440 H805" stroke={PIEL_BORDE} strokeWidth={9} strokeLinecap="round" />
        {[-42, -14, 14, 42].map((x, i) => <path key={x} d={`M${730 + x} 440 q6 ${-45 * crece} ${10 + i * 2} ${-92 * crece}`} fill="none" stroke={PELO} strokeWidth={8} strokeLinecap="round" />)}
        <Rotulo x={730} y={530} es="pelo nuevo" en="new hair" color={PELO} />
      </g>
    </svg>
  );
};

// ─── Escenas ────────────────────────────────────────────────────────────────
const Gancho: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={22} centro>
      <Titulo desde={-24} size={98} es={<>Tu cuerpo todavía intenta <Fibron desde={8}>inflar un pelaje</Fibron></>} en="Your body still tries to puff up a coat of fur" />
      <div style={{ height: 40 }} />
      <Brazo p={avance(frame, 14, 22)} largo={42} fantasma={avance(frame, 62, 20)} id="gancho" />
      <Titulo desde={62} size={98} color={K.rojo} es="…que ya no tenés" en="…that you no longer have" />
    </Pagina>
  );
};

const GATILLOS = [
  { e: "🥶", es: "Una ráfaga de frío", en: "A gust of cold air", c: K.celeste, g: -2 },
  { e: "😱", es: "Un ruido a la noche", en: "A noise in the night", c: K.rosa, g: 1.5 },
  { e: "🎧", es: "Esa canción", en: "That one song", c: "#fff3a6", g: -1.5 },
];
const Gatillos: React.FC = () => (
  <Pagina gap={40} centro>
    {GATILLOS.map((x, i) => (
      <Pop key={x.e} desde={6 + i * 28}>
        <Nota color={x.c} giro={x.g} ancho={820}>
          <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
            <Emoji e={x.e} size={130} />
            <div style={{ flex: 1, fontFamily: MANUSCRITA, fontWeight: 700, lineHeight: 1.05 }}>
              <div style={{ fontSize: 78, color: K.tinta }}>{x.es}</div>
              <div style={{ fontSize: 54, color: INGLES }}>{x.en}</div>
            </div>
          </div>
        </Nota>
      </Pop>
    ))}
    <Titulo desde={98} size={112} color={K.rojo} es="…y piel de gallina" en="…and goosebumps" />
    <Bi desde={130} size={46} es="¿Qué tienen en común?" en="What do they have in common?" />
  </Pagina>
);

const Mecanismo: React.FC = () => (
  <Pagina gap={30}>
    <Titulo desde={0} size={84} es={<>Tus pelos tienen <Fibron desde={20} color={K.rosa}>su propio músculo</Fibron></>} en="Your hairs have their own tiny muscles" />
    <Corte />
    <Paso desde={T_SENAL} hasta={T_TIRA} n={1} color={NERVIO} es="Un nervio da la orden, sin que lo decidas" en="A nerve gives the order, without you deciding" />
    <Paso desde={T_TIRA} hasta={T_PARA} n={2} color={MUSCULO} es="El músculo erector se contrae y tira" en="The arrector muscle contracts and pulls" />
    <Paso desde={T_PARA} hasta={9999} n={3} color={K.tinta} es={<>El pelo se para y la piel hace un <b>granito</b></>} en="The hair stands up and the skin forms a bump" />
  </Pagina>
);

const Frio: React.FC = () => (
  <Pagina gap={36} centro>
    <Titulo desde={0} size={88} es={<>Con pelaje, era <Fibron desde={22}>una campera</Fibron></>} en="With fur, it worked like a jacket" />
    <Pelaje />
    <NotaBi desde={150} es={<>El pelo parado <b>atrapa aire</b>, y ese aire guarda el calor del cuerpo.</>} en="Raised hair traps air, and that air holds in body heat." />
  </Pagina>
);

const Amenaza: React.FC = () => (
  <Pagina gap={34} centro>
    <Titulo desde={0} size={96} es={<>Y también <Fibron desde={20} color={K.rosa}>un disfraz</Fibron></>} en="And also a disguise" />
    <Gato />
    <NotaBi desde={105} color={K.rosa} giro={2} es={<>Asustado, el gato se infla para <b>parecer más grande</b>.</>} en="A scared cat puffs up to look bigger." size={42} />
  </Pagina>
);

const Herencia: React.FC = () => (
  <Pagina gap={26} centro>
    <Titulo desde={0} size={92} es="Perdimos el pelaje…" en="We lost the fur…" />
    <Tiempo />
    <Titulo desde={180} size={92} color={K.rojo} es={<>…pero <Fibron desde={205}>el reflejo quedó</Fibron></>} en="…but the reflex stayed" />
    <Bi desde={225} size={36} es="Se estima que fue hace más de un millón de años" en="Estimated: over a million years ago" />
  </Pagina>
);

const Musica: React.FC = () => (
  <Pagina gap={20} centro>
    <Titulo desde={0} size={80} es="¿Y por qué con una canción?" en="So why does a song do it?" />
    <Oyente />
    <Bi desde={35} size={42} es={<>La emoción fuerte activa <b>los mismos nervios</b> que el frío y el miedo</>} en="Strong emotion fires the same nerves as cold and fear" />
    <Pop desde={120}>
      <div style={{ display: "flex", flexWrap: "wrap", width: 800, justifyContent: "center", gap: 4 }}>
        {Array.from({ length: 10 }, (_, i) => <Cara key={i} i={i} eriza={[1, 2, 5, 8, 9].includes(i)} />)}
      </div>
    </Pop>
    <Bi desde={165} size={40} es={<>Con videos emotivos, se erizó <b>la mitad</b> (80 personas, 2024)</>} en="Emotional videos gave half of them goosebumps" />
  </Pagina>
);

const Giro: React.FC = () => (
  <Pagina gap={30} centro>
    <Titulo desde={0} size={92} es={<>¿Inútil? <Fibron desde={24} color="#c8f7d0">Quizás no del todo</Fibron></>} en="Useless? Maybe not entirely" />
    <Raton />
    <NotaBi desde={175} color="#c8f7d0" size={38} es={<>En ratones, ese nervio y ese músculo <b>ayudan a que crezca pelo</b> (2020). En personas, falta confirmarlo.</>} en="In mice, that nerve and muscle help hair grow. Not yet confirmed in people." />
  </Pagina>
);

const Medico: React.FC = () => (
  <Pagina gap={44} centro>
    <Titulo desde={0} size={104} color={K.verde} es="Casi siempre es normal" en="It's almost always normal" />
    <NotaBi desde={25} color={K.rosa} giro={1.5} size={44} es={<>Si te pasa <b>seguido y sin motivo</b>, o con episodios de confusión, consultá.</>} en="Often, for no reason, or with spells of confusion? See a doctor." />
    <Bi desde={65} size={34} color="#5d6279" es="Esto no reemplaza la consulta con tu médico." en="This is not a substitute for medical advice." />
  </Pagina>
);

const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Pagina gap={20} centro>
      <Titulo desde={0} size={94} es={<>No es solo un escalofrío: es <Fibron desde={24}>tu pelaje fantasma</Fibron></>} en="It's not just a chill: it's your ghost fur" />
      <div style={{ height: 34 }} />
      <Brazo p={avance(frame, 24, 16)} largo={42} fantasma={avance(frame, 34, 18)} id="cierre" ancho={760} />
      <Titulo desde={52} size={86} color={K.rojo} es="¿Qué canción te lo despierta? 👇" en="Which song wakes it up?" />
      <Bi desde={88} size={40} es="Guardalo y mandáselo a quien se eriza con todo" en="Save it and send it to someone who gets chills" />
    </Pagina>
  );
};

// ─── Composición ────────────────────────────────────────────────────────────
const PAGINAS = [
  { id: "gancho", seg: 6, Escena: Gancho },
  { id: "gatillos", seg: 7, Escena: Gatillos },
  { id: "mecanismo", seg: 14, Escena: Mecanismo },
  { id: "frio", seg: 11, Escena: Frio },
  { id: "amenaza", seg: 8, Escena: Amenaza },
  { id: "herencia", seg: 11, Escena: Herencia },
  { id: "musica", seg: 10, Escena: Musica },
  { id: "giro", seg: 10, Escena: Giro },
  { id: "medico", seg: 6, Escena: Medico },
  { id: "cierre", seg: 7, Escena: Cierre },
];

export const DURACION_GALLINA = PAGINAS.reduce((a, p) => a + p.seg, 0) * FPS;

export const PielDeGallina: React.FC = () => (
  <ReelCuaderno
    paginas={PAGINAS}
    fps={FPS}
    // Música original: scripts/musica_reel.py --paginas 6,7,14,11,8,11,10,10,6,7 --bpm 104 --transponer 2 --estilo suave
    musica={staticFile("audio/gallina-musica.mp3")}
  />
);
