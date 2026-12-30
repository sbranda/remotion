/** Dibujos SVG del reel de Wojtek, el oso soldado (1942-1963). Todo en un lienzo de 1080x1920. */
import React, { useId } from "react";
import { random } from "remotion";
import { MAGENTA, ORO, lerp } from "./comun";

const uid = () => useId().replace(/:/g, "");
export const OLIVA = "#6a7046";
const OLIVA_OSC = "#454c2c";
const PIEL = "#e8b98f";
const TINTA = "#2a1d16";
const L6 = { stroke: TINTA, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export type Hora = "dia" | "tarde" | "noche";
const CIELOS: Record<Hora, [string, string]> = { dia: ["#5aa9d6", "#dcefe6"], tarde: ["#5a2f4a", "#f2a35a"], noche: ["#060a18", "#24304a"] };


/** Campo francés con lomas, setos y árboles; y0 es la línea del suelo. */
export const Campo: React.FC<{ y0?: number; hora?: Hora; barro?: boolean }> = ({ y0 = 1400, hora = "dia", barro }) => {
  const id = uid();
  const [a, b] = CIELOS[hora];
  const noche = hora === "noche";
  const verde = noche ? "#16201a" : hora === "tarde" ? "#5d6a34" : "#6f8a42";
  const verde2 = noche ? "#0f1712" : hora === "tarde" ? "#4a5629" : "#5a7535";
  return (
    <g>
      <defs>
        <linearGradient id={`cielo${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x={-600} y={-400} width={2280} height={y0 + 400} fill={`url(#cielo${id})`} />
      {noche && Array.from({ length: 70 }, (_, i) => <circle key={i} cx={-200 + random(`es${i}`) * 1480} cy={random(`et${i}`) * y0 * 0.7} r={1 + random(`eu${i}`) * 2.4} fill="#fff" opacity={0.3 + random(`ev${i}`) * 0.6} />)}
      {noche && <circle cx={900} cy={860} r={50} fill="#f4efd8" opacity={0.9} />}
      {hora === "tarde" && <circle cx={260} cy={y0 - 300} r={110} fill="#ffcf7a" opacity={0.85} />}
      {hora === "dia" &&
        [0, 1, 2].map((i) => (
          <g key={i} opacity={0.85} transform={`translate(${100 + i * 400}, ${280 + (i % 2) * 130})`}>
            <ellipse cx={0} cy={0} rx={120} ry={36} fill="#fff" />
            <ellipse cx={55} cy={-24} rx={74} ry={36} fill="#fff" />
          </g>
        ))}
      {/* lomas lejanas */}
      <path d={`M -600 ${y0 - 120} Q -200 ${y0 - 260} 200 ${y0 - 150} T 1000 ${y0 - 170} T 1700 ${y0 - 130} L 1700 ${y0 + 10} L -600 ${y0 + 10} Z`} fill={verde2} opacity={0.8} />
      {/* árboles en el horizonte */}
      {Array.from({ length: 16 }, (_, i) => {
        const x = -380 + i * 120 + random(`ar${i}`) * 40;
        const r = 40 + random(`ar2${i}`) * 26;
        return (
          <g key={i}>
            <rect x={x - 6} y={y0 - 60} width={12} height={60} fill={noche ? "#0a0d0a" : "#4a3a26"} />
            <circle cx={x} cy={y0 - 70 - r * 0.6} r={r} fill={noche ? "#0b120d" : hora === "tarde" ? "#3e4a22" : "#40632c"} />
          </g>
        );
      })}
      <rect x={-600} y={y0} width={2280} height={1920 - y0 + 400} fill={barro ? (noche ? "#1b1712" : "#6b5a3e") : verde} />
      {!barro && Array.from({ length: 40 }, (_, i) => <rect key={i} x={-300 + random(`pa${i}`) * 1700} y={y0 + 20 + random(`pb${i}`) * (1920 - y0)} width={4} height={14} fill={verde2} />)}
    </g>
  );
};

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
      <path d={`M -600 ${y0} L -420 ${y0 - 210} L -250 ${y0 - 120} L -40 ${y0 - 330} L 90 ${y0 - 220} L 190 ${y0 - 290} L 400 ${y0 - 110} L 560 ${y0 - 260} L 700 ${y0 - 170} L 860 ${y0 - 380} L 1010 ${y0 - 220} L 1120 ${y0 - 300} L 1700 ${y0} Z`} fill={m1} />
      <path d={`M -110 ${y0 - 262} L -40 ${y0 - 330} L 30 ${y0 - 271} L -10 ${y0 - 250} L -44 ${y0 - 280} Z M 790 ${y0 - 289} L 860 ${y0 - 380} L 930 ${y0 - 305} L 890 ${y0 - 290} L 856 ${y0 - 322} Z`} fill="#fff" opacity={hora === "dia" ? 0.85 : 0.35} />
      <path d={`M -600 ${y0} L -300 ${y0 - 90} L -80 ${y0 - 40} L 180 ${y0 - 130} L 420 ${y0 - 30} L 660 ${y0 - 100} L 900 ${y0 - 40} L 1160 ${y0 - 120} L 1700 ${y0} Z`} fill={m2} />
      <rect x={-600} y={y0 - 2} width={2280} height={2400 - y0} fill={suelo} />
      {Array.from({ length: 26 }, (_, i) => <ellipse key={i} cx={-300 + random(`p${i}`) * 1700} cy={y0 + 30 + random(`q${i}`) * 620} rx={8 + random(`r${i}`) * 16} ry={5} fill="#000" opacity={0.12} />)}
      {[[40, 50, 0.8], [1030, 70, 1], [330, 26, 0.55], [760, 34, 0.6]].map(([x, dy, k], i) => <path key={i} d="M 0 0 L -40 -50 M 0 0 L -14 -66 M 0 0 L 14 -66 M 0 0 L 40 -48" stroke={planta} strokeWidth={9} strokeLinecap="round" transform={`translate(${x}, ${y0 + dy}) scale(${k})`} />)}
    </g>
  );
};

/** Camión militar de perfil con un número pintado en la puerta. */
export const Camion: React.FC<{ x: number; y: number; k?: number; numero?: string; pintado?: number; goma?: number; mira?: 1 | -1 }> = ({ x, y, k = 1, numero = "", pintado = 1, goma = 0, mira = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k * mira}, ${k})`}>
    <ellipse cx={0} cy={6} rx={280} ry={20} fill="#000" opacity={0.3} />
    <path d="M -270 -80 L -270 -300 Q -270 -320 -250 -320 L 90 -320 L 90 -80 Z" fill="#6b7046" />
    {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M ${-250 + i * 80} -320 Q ${-210 + i * 80} -350 ${-170 + i * 80} -320`} stroke="#4a4f30" strokeWidth={6} fill="none" />)}
    <path d="M 100 -80 L 100 -270 L 210 -270 L 270 -170 L 270 -80 Z" fill={OLIVA} />
    <path d="M 120 -250 L 200 -250 L 245 -175 L 120 -175 Z" fill="#a9c4d4" opacity={0.8} />
    <rect x={-280} y={-90} width={560} height={22} fill="#2d3020" />
    {[-190, -80, 190].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={-40} r={44} fill="#1d1f14" />
        <circle cx={cx} cy={-40} r={18} fill="#6a6a5a" />
      </g>
    ))}
    {numero && (
      <text x={-90} y={-170} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={70} fill="#f2efe6" opacity={pintado} letterSpacing={4}>
        {numero}
      </text>
    )}
    {goma > 0 && <path d="M -270 -300 Q -90 -290 90 -300" stroke="#e9e3c8" strokeWidth={3} strokeDasharray="10 8" fill="none" opacity={0.6 * goma} />}
  </g>
);

/** Cañón de artillería. */
export const Canon: React.FC<{ x: number; y: number; k?: number; goma?: number }> = ({ x, y, k = 1, goma = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <ellipse cx={0} cy={6} rx={200} ry={16} fill="#000" opacity={0.3} />
    <path d="M -180 0 L -40 -80 M 180 0 L 40 -80" stroke={OLIVA_OSC} strokeWidth={18} strokeLinecap="round" />
    <rect x={-20} y={-230} width={40} height={260} rx={14} fill={OLIVA} stroke="#2a1d16" strokeWidth={5} transform="rotate(50, 0, -60)" />
    <rect x={-70} y={-120} width={140} height={70} rx={12} fill={OLIVA} />
    {[-70, 70].map((cx) => <circle key={cx} cx={cx} cy={-40} r={44} fill="#1d1f14" stroke="#4a4f36" strokeWidth={8} />)}
    {goma > 0 && <ellipse cx={-10} cy={-100} rx={40} ry={8} fill="#fff" opacity={0.25 * goma} />}
  </g>
);

type Gesto = "nada" | "levanta" | "señala" | "cabeza" | "sostiene" | "corre" | "saluda" | "venia";

/** Persona de frente, pies en (x, y), unos 560*k de alto. */
export const Persona: React.FC<{
  x: number; y: number; k?: number; gesto?: Gesto; mira?: number; boca?: "sonrisa" | "seria" | "o" | "enojada" | "triste"; cejas?: "normal" | "feliz" | "enojo" | "pena"; f?: number;
  ropa?: "jardinero" | "traje" | "pijama" | "remera" | "vestido" | "uniforme"; color?: string; pelo?: string; sombrero?: "paja" | "bombin" | "boina" | "casco" | "gorra"; bigote?: boolean; cerrados?: boolean; piel?: string; espejo?: boolean; children?: React.ReactNode;
}> = ({ x, y, k = 1, gesto = "nada", mira = 0, boca = "seria", cejas = "normal", f = 0, ropa = "remera", color: colorIn, pelo = "#5a3a22", sombrero, bigote, cerrados, piel = PIEL, espejo, children }) => {
  const [ax, ay, ahx, ahy, bx, by, bhx, bhy] = {
    nada: [-84, -340, -80, -250, 84, -340, 80, -250], levanta: [-120, -500, -90, -610, 120, -500, 90, -610], señala: [-84, -340, -80, -250, 130, -420, 210, -450], 
    cabeza: [-130, -430, -56, -510, 130, -430, 56, -510], sostiene: [-100, -330, -34, -310, 100, -330, 34, -310], corre: [-110, -350, -50, -390, 110, -350, 100, -270], saluda: [-84, -340, -80, -250, 120, -470, 130, -570], venia: [-84, -340, -80, -250, 150, -440, 52, -520],
  }[gesto];
  const color = colorIn ?? (ropa === "uniforme" ? OLIVA : "#4a7ab0");
  const pant = { uniforme: color, jardinero: "#3f5f94", traje: color, pijama: color, remera: "#3a4458", vestido: "#c89a70" }[ropa];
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
      {ropa === "uniforme" && <g {...L} strokeWidth={4}><path d="M -26 -440 L 0 -396 L 26 -440 Z" fill="#8a9060" /><rect x={-48} y={-392} width={36} height={34} rx={4} fill={OLIVA_OSC} /><rect x={12} y={-392} width={36} height={34} rx={4} fill={OLIVA_OSC} /><rect x={-66} y={-268} width={132} height={22} fill="#4a3220" /><rect x={-14} y={-272} width={28} height={30} fill={ORO} /></g>}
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
      {sombrero === "boina" && <g {...L}><path d="M -52 -532 Q -70 -586 -6 -590 Q 74 -594 84 -548 Q 60 -530 50 -532 Z" fill="#2f3a2a" /><circle cx={-24} cy={-552} r={9} fill={ORO} strokeWidth={3} /></g>}
      {sombrero === "gorra" && <g {...L}><path d="M -50 -528 Q -46 -596 6 -594 Q 56 -590 52 -528 Z" fill="#5a5f6a" /><path d="M -56 -526 Q 0 -512 60 -526" strokeWidth={14} stroke="#3a3e48" fill="none" /></g>}
      {sombrero === "casco" && <g {...L}><path d="M -54 -528 Q -56 -606 0 -608 Q 56 -606 54 -528 Z" fill={OLIVA_OSC} /><path d="M -80 -526 Q 0 -546 80 -526" strokeWidth={16} stroke={OLIVA_OSC} fill="none" /></g>}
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

// ---------------------------------------------------------------- Wojtek
const PELO = "#8a5a34", PELO_OSC = "#6b4326", HOCICO = "#d2a878";
const tonos = (viejo?: boolean) => (viejo ? ["#8a6a50", "#6c5140", "#d8cbb8"] : [PELO, PELO_OSC, HOCICO]);
export type BocaOso = "sonrisa" | "seria" | "o" | "triste";

/** Cabeza de frente, centrada en (0, 0), de unos 220 px de ancho. ojos 0..1 los abre. */
export const CabezaOso: React.FC<{ x?: number; y?: number; k?: number; rot?: number; ojos?: number; mira?: number; boca?: BocaOso; viejo?: boolean; oreja?: number; boina?: boolean; casco?: boolean; pena?: boolean; children?: React.ReactNode }> = ({
  x = 0, y = 0, k = 1, rot = 0, ojos = 1, mira = 0, boca = "sonrisa", viejo, oreja = 0, boina, casco, pena, children,
}) => {
  const [c1, c2, c3] = tonos(viejo);
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`} {...L6}>
      {[-1, 1].map((l) => <g key={l} transform={`translate(${l * 78}, -72) rotate(${l * oreja * 16})`}><circle r={36} fill={c1} /><circle r={19} fill={c3} stroke="none" /></g>)}
      <path d="M -108 6 Q -112 -100 0 -104 Q 112 -100 108 6 Q 104 92 0 98 Q -104 92 -108 6 Z" fill={c1} />
      <path d="M -40 -98 Q 0 -60 40 -98" fill={c2} stroke="none" opacity={0.5} />
      <ellipse cy={42} rx={60} ry={48} fill={c3} strokeWidth={5} />
      <path d="M -24 12 Q 0 0 24 12 Q 20 34 0 38 Q -20 34 -24 12 Z" fill="#1c1210" /><ellipse cx={-8} cy={14} rx={6} ry={3} fill="#fff" stroke="none" opacity={0.6} />
      {boca === "o" ? <ellipse cy={64} rx={15} ry={17} fill="#5a1a1a" /> : <path d={boca === "sonrisa" ? "M 0 38 L 0 52 M -30 54 Q -14 74 0 54 Q 14 74 30 54" : boca === "triste" ? "M 0 38 L 0 54 M -26 72 Q 0 50 26 72" : "M 0 38 L 0 60 M -20 62 L 20 62"} fill="none" />}
      {[-1, 1].map((l) => ojos > 0.25
        ? <g key={l}><ellipse cx={l * 46} cy={-22} rx={15} ry={17 * Math.min(1, ojos)} fill="#1c1210" stroke="none" /><circle cx={l * 46 + 5 + mira * 5} cy={-22 - 6 * Math.min(1, ojos)} r={5.5} fill="#fff" stroke="none" /></g>
        : <path key={l} d={`M ${l * 46 - 16} -20 q 16 12 32 0`} fill="none" />)}
      <path d={pena ? "M -66 -44 L -32 -56 M 32 -56 L 66 -44" : "M -64 -52 Q -46 -62 -30 -52 M 30 -52 Q 46 -62 64 -52"} fill="none" stroke={viejo ? "#efe6d8" : c2} strokeWidth={9} />
      {viejo && <path d="M -84 36 l -10 14 M -78 54 l -8 14 M 84 36 l 10 14 M 78 54 l 8 14 M -18 -86 l 2 14 M 18 -86 l -2 14 M 0 -88 l 0 14" stroke="#efe6d8" strokeWidth={6} />}
      {boina && <g><path d="M -86 -74 Q -116 -142 -8 -150 Q 116 -154 126 -98 Q 96 -72 82 -76 Q 0 -104 -86 -74 Z" fill="#2f3a2a" /><circle cx={-40} cy={-104} r={13} fill={ORO} strokeWidth={4} /></g>}
      {casco && <g><path d="M -98 -54 Q -100 -160 0 -164 Q 100 -160 98 -54 Q 0 -92 -98 -54 Z" fill={OLIVA_OSC} /><path d="M -124 -48 Q 0 -98 124 -48" stroke={TINTA} strokeWidth={24} fill="none" /><path d="M -124 -48 Q 0 -98 124 -48" stroke={OLIVA_OSC} strokeWidth={13} fill="none" /></g>}
      {children}
    </g>
  );
};

export type GestoOso = "nada" | "venia" | "levanta" | "sostiene" | "toma" | "abraza" | "saluda";
/** Wojtek parado en dos patas, de frente. Mide unos 640 px con k = 1; (x, y) es el piso. */
export const Oso: React.FC<{ x: number; y: number; k?: number; gesto?: GestoOso; camina?: number; sentado?: boolean; chapita?: boolean; detras?: React.ReactNode; children?: React.ReactNode } & Omit<React.ComponentProps<typeof CabezaOso>, "x" | "y" | "k">> = ({
  x, y, k = 1, gesto = "nada", camina, sentado, chapita, detras, children, rot = 0, viejo, ...cab
}) => {
  const [c1, c2, c3] = tonos(viejo);
  const paso = camina !== undefined ? Math.sin(camina * Math.PI * 2) : 0;
  const [ax, ay, ahx, ahy, bx, by, bhx, bhy] = {
    nada: [-180, -330, -150, -210, 180, -330, 150, -210], venia: [-180, -330, -150, -210, 230, -450, 104, -556], levanta: [-220, -480, -190, -640, 220, -480, 190, -640],
    sostiene: [-190, -290, -92, -262, 190, -290, 92, -262], toma: [-180, -330, -150, -210, 196, -330, 62, -446], abraza: [-240, -370, -290, -330, 240, -370, 290, -330], saluda: [-180, -330, -150, -210, 230, -470, 220, -640],
  }[gesto];
  const brazo = (d: string) => <g fill="none" strokeLinecap="round"><path d={d} stroke={TINTA} strokeWidth={82} /><path d={d} stroke={c1} strokeWidth={70} /></g>;
  const mano = (cx: number, cy: number) => <g><circle cx={cx} cy={cy} r={40} fill={c2} />{[-18, 0, 18].map((d) => <path key={d} d={`M ${cx + d} ${cy + 24} l 0 14`} stroke="#f1e6cf" strokeWidth={8} />)}</g>;
  return (
    <g transform={`translate(${x}, ${y - Math.abs(paso) * 10 * k}) scale(${k})`} {...L6}>
      <ellipse cy={6} rx={180} ry={20} fill="#000" stroke="none" opacity={0.28} />
      <g transform={`translate(0, ${sentado ? 104 : 0}) rotate(${paso * 2.5})`}>
        {detras}
        {!sentado && [-1, 1].map((l) => <g key={l} transform={`translate(0, ${Math.max(0, l * paso) * -26})`}><path d={`M ${l * 40} -190 L ${l * 132} -190 Q ${l * 138} -60 ${l * 118} -24 L ${l * 34} -24 Z`} fill={c1} /><ellipse cx={l * 80} cy={-20} rx={62} ry={26} fill={c2} /></g>)}
        <path d="M -96 -470 Q -176 -380 -166 -240 Q -156 -118 0 -112 Q 156 -118 166 -240 Q 176 -380 96 -470 Z" fill={c1} />
        <path d="M -62 -430 Q -112 -340 -104 -240 Q -92 -150 0 -148 Q 92 -150 104 -240 Q 112 -340 62 -430 Z" fill={c3} stroke="none" opacity={0.55} />
        {sentado && [-1, 1].map((l) => <g key={l}><ellipse cx={l * 132} cy={-150} rx={72} ry={58} fill={c1} /><ellipse cx={l * 150} cy={-138} rx={44} ry={46} fill={c2} /><ellipse cx={l * 150} cy={-130} rx={22} ry={18} fill={c3} stroke="none" />{[-20, 0, 20].map((d) => <circle key={d} cx={l * 150 + d} cy={-160} r={8} fill={c3} stroke="none" />)}</g>)}
        {brazo(`M -112 -432 Q ${ax} ${ay} ${ahx} ${ahy}`)}
        {(gesto === "venia" || gesto === "toma") ? null : brazo(`M 112 -432 Q ${bx} ${by} ${bhx} ${bhy}`)}
        {chapita && <g><path d="M -52 -446 Q 0 -376 52 -446" fill="none" stroke="#c9ccd0" strokeWidth={7} /><rect x={-46} y={-412} width={92} height={56} rx={16} fill="#dfe3e6" strokeWidth={5} /><text textAnchor="middle" y={-371} fontFamily="'Reel Anton'" fontSize={42} fill="#2a1d16" stroke="none">253</text></g>}
        <CabezaOso y={-548} rot={rot} viejo={viejo} {...cab} />
        {(gesto === "venia" || gesto === "toma") && brazo(`M 112 -432 Q ${bx} ${by} ${bhx} ${bhy}`)}
        {children}
        {mano(ahx, ahy)}{mano(bhx, bhy)}
      </g>
    </g>
  );
};

/** Wojtek de perfil, en cuatro patas, mirando a la derecha (espejo: a la izquierda). */
export const OsoLado: React.FC<{ x: number; y: number; k?: number; f?: number; camina?: boolean; espejo?: boolean; viejo?: boolean; ojos?: number; children?: React.ReactNode }> = ({ x, y, k = 1, f = 0, camina, espejo, viejo, ojos = 1, children }) => {
  const [c1, c2, c3] = tonos(viejo);
  const p = (d: number) => (camina ? Math.sin(f / 5 + d) * 20 : 0);
  const pata = (cx: number, d: number, c: string) => <g transform={`rotate(${p(d)}, ${cx}, -190)`}><path d={`M ${cx - 44} -210 L ${cx - 36} -20 Q ${cx - 30} 4 ${cx + 10} 4 L ${cx + 58} 4 Q ${cx + 54} -30 ${cx + 34} -36 L ${cx + 44} -210 Z`} fill={c} /></g>;
  return (
    <g transform={`translate(${x}, ${y + (camina ? Math.sin(f / 2.5) * 4 : 0)}) scale(${espejo ? -k : k}, ${k})`} {...L6}>
      <ellipse cy={8} rx={280} ry={20} fill="#000" stroke="none" opacity={0.28} />
      {pata(-120, 2.4, c2)}{pata(160, 0.6, c2)}{pata(-190, 0, c1)}{pata(96, 3, c1)}
      <path d="M -236 -220 Q -240 -372 -80 -378 Q 20 -390 100 -376 Q 230 -372 226 -250 Q 220 -130 60 -128 L -130 -128 Q -230 -130 -236 -220 Z" fill={c1} /><circle cx={-238} cy={-286} r={22} fill={c1} />
            <circle cx={214} cy={-420} r={32} fill={c1} /><circle cx={214} cy={-420} r={16} fill={c3} stroke="none" />
      <path d="M 150 -330 Q 150 -430 248 -432 Q 330 -430 344 -356 L 398 -334 Q 416 -296 384 -276 Q 320 -246 236 -256 Q 156 -268 150 -330 Z" fill={c1} /><path d="M 336 -352 L 398 -334 Q 416 -296 384 -276 Q 350 -262 320 -262 Q 306 -320 336 -352 Z" fill={c3} strokeWidth={4} />
      <ellipse cx={398} cy={-324} rx={17} ry={14} fill="#1c1210" /><path d="M 392 -290 Q 366 -280 344 -288" fill="none" strokeWidth={5} />
      {ojos > 0.25 ? <g stroke="none"><circle cx={306} cy={-360} r={13} fill="#1c1210" /><circle cx={311} cy={-365} r={5} fill="#fff" /></g> : <path d="M 292 -358 q 14 10 28 0" fill="none" />}
      {children}
    </g>
  );
};

/** Wojtek echado, de frente, con la cabeza sobre las patas. alza 0..1 le levanta la cabeza. */
export const OsoEchado: React.FC<{ x: number; y: number; k?: number; alza?: number; f?: number; ojos?: number; viejo?: boolean; oreja?: number; mira?: number; boca?: BocaOso; pena?: boolean }> = ({ x, y, k = 1, alza = 0, f = 0, viejo, ...cab }) => {
  const [c1, c2] = tonos(viejo);
  const resp = Math.sin(f / 22) * 6;
  return (
    <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}>
      <ellipse cy={6} rx={330} ry={22} fill="#000" stroke="none" opacity={0.3} />
      <path d={`M -300 0 Q -330 ${-190 - resp} -120 ${-236 - resp} Q 40 ${-268 - resp} 190 ${-226 - resp} Q 330 -170 296 0 Z`} fill={c1} /><path d="M 210 -20 Q 160 -120 250 -170" fill="none" opacity={0.6} />
      {[-1, 1].map((l) => <g key={l}><path d={`M ${l * 70} -96 Q ${l * 190} -92 ${l * 176} -10 L ${l * 40} -6 Z`} fill={c1} /><ellipse cx={l * 116} cy={-16} rx={62} ry={28} fill={c2} />{[-26, 0, 26].map((d) => <path key={d} d={`M ${l * 116 + d} -2 l 0 12`} stroke="#f1e6cf" strokeWidth={7} />)}</g>)}
      {alza > 0.05 && <path d={`M -84 -40 L -76 ${-90 - alza * 170} L 76 ${-90 - alza * 170} L 84 -40 Z`} fill={c1} />}
      <CabezaOso y={-104 - alza * 190} viejo={viejo} rot={(1 - alza) * -5} {...cab} />
    </g>
  );
};

/** Wojtek cachorro, sentado. */
export const Osito: React.FC<{ x: number; y: number; k?: number; rot?: number; toma?: boolean; soloCabeza?: boolean } & Pick<React.ComponentProps<typeof CabezaOso>, "ojos" | "mira" | "boca" | "oreja" | "pena">> = ({ x, y, k = 1, rot = 0, toma, soloCabeza, ...cab }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`} {...L6}>
    {!soloCabeza && <g>
      <ellipse cy={4} rx={120} ry={14} fill="#000" stroke="none" opacity={0.25} />
      <path d="M -70 -150 Q -108 -60 -80 -6 L 80 -6 Q 108 -60 70 -150 Z" fill="#9c6a40" /><ellipse cy={-60} rx={48} ry={50} fill={HOCICO} stroke="none" opacity={0.7} />
      {[-1, 1].map((l) => <g key={l}><ellipse cx={l * 84} cy={-18} rx={40} ry={32} fill="#7c5030" /><ellipse cx={l * 84} cy={-14} rx={18} ry={14} fill={HOCICO} stroke="none" /></g>)}
    </g>}
    <CabezaOso y={-210} k={0.98} {...cab} />
    {!soloCabeza && (toma ? <g><g transform="translate(10, -146) rotate(-66) scale(0.86)"><Leche /></g>{[40, 128].map((c, i) => <circle key={c} cx={c} cy={-92 - i * 6} r={27} fill="#7c5030" />)}</g> : [-1, 1].map((l) => <path key={l} d={`M ${l * 62} -130 Q ${l * 92} -96 ${l * 50} -70`} stroke="#7c5030" strokeWidth={34} fill="none" />))}
  </g>
);

// ---------------------------------------------------------------- objetos
/** Botella vieja con leche: el pico queda en (0, 0) y el cuerpo cuelga hacia abajo. */
export const Leche: React.FC = () => (
  <g {...L6}><path d="M -15 0 L -15 48 Q -46 66 -46 100 L -46 238 L 46 238 L 46 100 Q 46 66 15 48 L 15 0 Z" fill="#d6eee6" /><path d="M -40 112 L 40 112 L 40 232 L -40 232 Z" fill="#fff" stroke="none" /><rect x={-40} y={132} width={80} height={62} fill="#c9414a" strokeWidth={4} /><text textAnchor="middle" y={174} fontFamily="'Reel Anton'" fontSize={30} fill="#fff" stroke="none">VODKA</text><rect x={-18} y={-14} width={36} height={22} rx={8} fill="#f2d9a8" /></g>
);
export const Cerveza: React.FC<{ x: number; y: number; rot?: number; k?: number }> = ({ x, y, rot = 0, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`} {...L6}><path d="M -15 0 L -15 70 Q -40 90 -40 120 L -40 236 L 40 236 L 40 120 Q 40 90 15 70 L 15 0 Z" fill="#7a4218" /><rect x={-40} y={134} width={80} height={64} fill="#f3e3b0" strokeWidth={4} /><text textAnchor="middle" y={180} fontFamily="'Reel Anton'" fontSize={32} fill="#7a4218" stroke="none">BEER</text><path d="M -26 118 L -26 226" stroke="#c98a4a" strokeWidth={7} /></g>
);
export const Bolsa: React.FC<{ x: number; y: number; k?: number; f: number; abre?: number }> = ({ x, y, k = 1, f, abre = 0 }) => {
  const m = abre > 0.5 ? 0 : 1, a = Math.sin(f / 3) * 12 * m, b = Math.cos(f / 4) * 14 * m;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${Math.sin(f / 4) * 4 * m}) scale(${k})`} {...L6}>
      <ellipse cy={4} rx={170} ry={16} fill="#000" stroke="none" opacity={0.25} />
      {abre > 0 && <Osito x={0} y={lerp(60, -86, abre)} k={0.95} soloCabeza boca={abre > 0.9 ? "sonrisa" : "o"} oreja={Math.sin(f / 6) * 0.6} />}
      <path d={`M -120 -230 Q ${-190 + a} -120 -150 -10 Q 0 24 150 -10 Q ${190 + b} -120 120 -230 Q 0 -196 -120 -230 Z`} fill="#c9a468" />
      <path d="M -90 -180 L -110 -40 M -30 -190 L -36 -20 M 40 -190 L 46 -20 M 96 -180 L 116 -40" stroke="#a07f48" strokeWidth={4} opacity={0.7} fill="none" /><rect x={-60} y={-120} width={64} height={58} fill="#b3884c" strokeWidth={4} strokeDasharray="10 7" />
      {abre < 0.1 && <path d="M -120 -230 Q -30 -262 -40 -300 Q 0 -330 40 -300 Q 30 -262 120 -230 Q 0 -196 -120 -230 Z" fill="#b8925a" />}{abre < 0.1 && <path d="M -46 -262 L 46 -262" stroke="#7a4a28" strokeWidth={14} />}
    </g>
  );
};
export const Chocolate: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) rotate(-8) scale(${k})`} {...L6}><rect x={-80} y={-110} width={160} height={210} rx={8} fill="#5a3018" />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-68 + (i % 2) * 72} y={-98 + Math.floor(i / 2) * 50} width={62} height={42} rx={5} fill="#74421f" strokeWidth={4} />)}<path d="M -88 34 L -60 22 L -30 38 L 0 22 L 34 38 L 60 22 L 88 34 L 88 108 L -88 108 Z" fill="#c9414a" /><path d="M -60 74 L 60 74" stroke="#fff" strokeWidth={9} /></g>
);
export const Navaja: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) rotate(-24) scale(${k})`} {...L6}><path d="M 60 -22 L 190 -30 Q 230 -10 190 14 L 60 14 Z" fill="#dfe7ec" transform="rotate(-24, 70, 0)" /><rect x={-120} y={-34} width={200} height={66} rx={32} fill="#c9414a" /><path d="M -40 -14 L -40 14 M -54 0 L -26 0" stroke="#fff" strokeWidth={9} /></g>
);
export const Lata: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}><path d="M -96 -80 L -80 90 Q 0 112 80 90 L 96 -80 Z" fill="#b9c4ca" /><ellipse cy={-80} rx={96} ry={26} fill="#dfe7ec" /><path d="M -92 -34 L -84 54 Q 0 76 84 54 L 92 -34 Q 0 -10 -92 -34 Z" fill="#a8322f" strokeWidth={4} /><text textAnchor="middle" y={38} fontFamily="'Reel Anton'" fontSize={52} fill="#fff" stroke="none">CARNE</text></g>
);
/** Cajón de municiones, centrado. vacio: sin tapa y sin nada adentro. */
export const Municiones: React.FC<{ x: number; y: number; k?: number; rot?: number; vacio?: boolean }> = ({ x, y, k = 1, rot = 0, vacio }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`} {...L6}>{vacio && <path d="M -140 -70 L -110 -112 L 110 -112 L 140 -70 Z" fill="#2a2010" />}<rect x={-140} y={-70} width={280} height={140} rx={6} fill="#7c8450" /><path d="M -140 -24 L 140 -24 M -140 24 L 140 24" strokeWidth={4} opacity={0.4} /><rect x={-100} y={-34} width={200} height={66} fill="#f1ead8" strokeWidth={4} /><text textAnchor="middle" y={17} fontFamily="'Reel Anton'" fontSize={vacio ? 52 : 40} fill="#8b1a1a" stroke="none">{vacio ? "VACÍA" : "MUNICIÓN"}</text></g>
);
/** Bala de cañón parada, centrada. */
export const Proyectil: React.FC<{ x: number; y: number; k?: number; rot?: number; plano?: string }> = ({ x, y, k = 1, rot = 0, plano }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`} {...L6}><path d="M -44 130 L -44 -30 Q -40 -120 0 -160 Q 40 -120 44 -30 L 44 130 Z" fill={plano ?? "#c89a3a"} />{!plano && <><path d="M -44 -30 Q -40 -120 0 -160 Q 40 -120 44 -30 Z" fill="#8a97a0" /><path d="M -44 100 L 44 100" /></>}</g>
);
/** Escudo de la 22ª compañía, recreado: oso de perfil que carga un proyectil, dentro de un volante. */
export const Escudo: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`} {...L6}>
    <circle r={300} fill="#a8322f" strokeWidth={12} /><circle r={262} fill="#f7f0da" strokeWidth={8} />
    {[0, 120, 240].map((a) => <rect key={a} x={-15} y={-262} width={30} height={70} fill="#a8322f" stroke="none" transform={`rotate(${a + 60})`} />)}
    <g fill="#2a1d16" stroke="#2a1d16" strokeWidth={10}>
      <path d="M -110 200 L -96 60 Q -120 -60 -40 -100 Q -44 -170 14 -178 Q 26 -204 46 -180 Q 74 -172 82 -146 L 112 -128 Q 112 -104 72 -98 Q 60 -70 40 -58 Q 60 20 44 76 L 66 190 L 92 200 L 12 200 L -8 100 L -34 112 L -42 200 Z" />
      <path d="M 10 -40 Q 70 -10 128 -26 M 0 10 Q 60 50 128 36" strokeWidth={34} fill="none" /><circle cx={56} cy={-142} r={6} fill="#f7f0da" stroke="none" />
    </g>
    <Proyectil x={148} y={6} k={0.86} rot={14} plano="#c89a3a" />
  </g>
);

// ---------------------------------------------------------------- lugares
/** Carpa militar de lona. */
export const Carpa: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}><ellipse cy={6} rx={270} ry={16} fill="#000" stroke="none" opacity={0.22} /><path d="M -250 0 L -40 -290 L 60 -290 L 260 0 Z" fill="#b3a070" /><path d="M -40 -290 L -250 0 L 120 0 Z" fill="#cdbb88" /><path d="M -40 -290 L -110 0 L 26 0 Z" fill="#4a3f28" /><path d="M -250 0 L -300 22 M 260 0 L 306 22" strokeWidth={5} /></g>
);
/** Interior de una carpa, de noche, con farol. */
export const Adentro: React.FC<{ f: number }> = ({ f }) => (
  <g><rect x={-600} y={-400} width={2280} height={2720} fill="#3d3522" /><path d="M 540 500 L -300 1500 L 1380 1500 Z" fill="#7d6e46" /><path d="M 540 500 L 180 1500 M 540 500 L 900 1500" stroke="#5c5030" strokeWidth={8} /><rect x={-600} y={1480} width={2280} height={1000} fill="#5a4a30" /><path d="M 540 500 L 540 700" stroke={TINTA} strokeWidth={8} /><circle cx={540} cy={760} r={430 + Math.sin(f / 9) * 10} fill="url(#farol)" opacity={0.75} /><g transform="translate(540, 750)" {...L6}><rect x={-34} y={-46} width={68} height={92} rx={12} fill="#ffe9a8" /><path d="M -40 -46 L 40 -46 M -40 46 L 40 46" strokeWidth={14} /></g></g>
);
/** Ducha de campaña: tanque arriba, flor y agua. (x, y) es el piso, al medio. */
export const Ducha: React.FC<{ x: number; y: number; k?: number; f: number; agua?: boolean; children?: React.ReactNode }> = ({ x, y, k = 1, f, agua = true, children }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}>
    <path d="M -270 0 L -270 -800 M 270 0 L 270 -800" stroke="#7a5a34" strokeWidth={24} /><rect x={-262} y={-700} width={524} height={690} fill="#a88a58" />{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${-196 + i * 66} -700 L ${-196 + i * 66} -10`} strokeWidth={4} opacity={0.35} />)}
    <rect x={-210} y={-910} width={420} height={130} rx={56} fill="#7f8d95" /><path d="M -120 -910 L -120 -780 M 120 -910 L 120 -780" opacity={0.5} /><path d="M 0 -780 L 0 -736" strokeWidth={18} /><path d="M -66 -712 Q 0 -760 66 -712 Z" fill="#c9d2d8" />
    {children}
    {agua && <g stroke="#bfe9ff" strokeWidth={8} opacity={0.85}>{Array.from({ length: 24 }, (_, i) => { const q = (f / 14 + random(`du${i}`)) % 1, px = (random(`dx${i}`) - 0.5) * 2; return <path key={i} d={`M ${px * (56 + q * 120)} ${-700 + q * 690} l ${px * 5} 40`} />; })}</g>}
    {agua && <ellipse cy={6} rx={300 + Math.sin(f / 8) * 8} ry={30} fill="#8fd3ee" strokeWidth={4} opacity={0.9} />}
  </g>
);
export const Mar: React.FC<{ y: number; f: number; hora?: Hora }> = ({ y, f, hora = "dia" }) => {
  const id = uid(), [a, b] = CIELOS[hora];
  return (
    <g><defs><linearGradient id={`m${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.25" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs><rect x={-600} y={-400} width={2280} height={y + 420} fill={`url(#m${id})`} />
      {[0, 1, 2].map((i) => <g key={i} fill="#fff" opacity={0.6} transform={`translate(${((i * 520 + f * 0.5) % 1700) - 300}, ${800 + i * 80})`}><ellipse rx={110} ry={24} /><ellipse cx={-20} cy={-20} rx={56} ry={30} /></g>)}
      <rect x={-600} y={y} width={2280} height={1600} fill={hora === "noche" ? "#0f2438" : "#2f7f9f"} />{Array.from({ length: 34 }, (_, i) => <rect key={i} x={((random(`rx${i}`) * 1700 + f * (1 + (i % 3))) % 1800) - 400} y={y + 20 + random(`ry${i}`) * 620} width={70 + random(`rw${i}`) * 130} height={7} rx={4} fill="#fff" opacity={0.28} />)}</g>
  );
};
/** Barco de tropas. */
export const Barco: React.FC<{ x: number; y: number; k?: number; f: number; children?: React.ReactNode }> = ({ x, y, k = 1, f, children }) => (
  <g transform={`translate(${x}, ${y + Math.sin(f / 14) * 6}) rotate(${Math.sin(f / 20) * 0.8}) scale(${k})`} {...L6}>
    {[-120, 60].map((cx) => Array.from({ length: 6 }, (_, i) => { const q = (f / 60 + i / 6) % 1; return <circle key={`${cx}${i}`} cx={cx - q * 190} cy={-470 - q * 130} r={20 + q * 50} fill="#5a5a60" stroke="none" opacity={0.55 * (1 - q)} />; }))}
    {[-120, 60].map((cx) => <g key={cx}><path d={`M ${cx - 38} -300 L ${cx - 30} -450 L ${cx + 42} -450 L ${cx + 40} -300 Z`} fill="#a8322f" /><path d={`M ${cx - 32} -420 L ${cx + 42} -420`} stroke="#fff" strokeWidth={18} /></g>)}
    <rect x={-270} y={-310} width={500} height={86} fill="#fbf8ee" /><rect x={-320} y={-226} width={620} height={100} fill="#f1ead8" />
    {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-246 + i * 68} y={-290} width={38} height={36} rx={5} fill="#7fb6cc" strokeWidth={4} />)}{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={-286 + i * 68} cy={-176} r={15} fill="#7fb6cc" strokeWidth={4} />)}
    <g stroke="none">{children}</g>
    <path d="M -450 -150 L 480 -150 Q 440 -20 370 12 L -350 12 Q -430 -50 -450 -150 Z" fill="#3a4a58" /><path d="M -440 -108 L 466 -108" stroke="#fff" strokeWidth={9} />{Array.from({ length: 10 }, (_, i) => <circle key={i} cx={-330 + i * 76} cy={-60} r={13} fill="#ffe9a8" strokeWidth={4} />)}
    <path d="M -440 20 q 40 -22 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0" stroke="#fff" strokeWidth={9} fill="none" opacity={0.7} />
  </g>
);
/** Montaña de Monte Cassino con el monasterio en la punta. */
export const Montana: React.FC<{ y0?: number; hora?: Hora; f: number; fogonazos?: boolean }> = ({ y0 = 1400, hora = "tarde", f, fogonazos }) => {
  const id = uid(), [a, b] = CIELOS[hora], n = hora === "noche";
  return (
    <g><defs><linearGradient id={`c${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.25" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs><rect x={-600} y={-400} width={2280} height={y0 + 420} fill={`url(#c${id})`} />
      <path d={`M -600 ${y0} L -300 ${y0 - 220} L 0 ${y0 - 130} L 260 ${y0 - 330} L 1700 ${y0} Z`} fill={n ? "#1a2030" : "#7a4a52"} />
      <g transform={`translate(660, ${y0 - 560})`} {...L6}><rect x={-190} y={-86} width={380} height={96} fill="#e8d8b4" /><path d="M -206 -84 L -190 -112 L 190 -112 L 206 -84 Z" fill="#a85a3c" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-170 + i * 44} y={-60} width={20} height={34} rx={8} fill="#4a3426" strokeWidth={3} />)}<rect x={96} y={-176} width={56} height={90} fill="#e8d8b4" /><path d="M 88 -174 L 124 -216 L 160 -174 Z" fill="#a85a3c" /></g>
      <path d={`M 40 ${y0 + 10} L 220 ${y0 - 190} L 330 ${y0 - 260} L 460 ${y0 - 550} L 860 ${y0 - 552} L 960 ${y0 - 330} L 1070 ${y0 - 240} L 1300 ${y0 + 10} Z`} fill={n ? "#26304a" : "#8a6a4a"} stroke={TINTA} strokeWidth={6} /><path d={`M 460 ${y0 - 550} L 540 ${y0 - 360} L 470 ${y0 - 200} L 560 ${y0} M 860 ${y0 - 552} L 800 ${y0 - 340} L 880 ${y0 - 160} L 840 ${y0}`} stroke="#000" strokeWidth={8} opacity={0.2} fill="none" />
      <rect x={-600} y={y0} width={2280} height={1200} fill={n ? "#1c2418" : "#6b6a3a"} />
      {fogonazos && Array.from({ length: 6 }, (_, i) => { const c = Math.floor((f + i * 17) / 34), q = ((f + i * 17) % 34) / 34, px = 120 + random(`fx${i}${c}`) * 900, py = y0 - 40 - random(`fy${i}${c}`) * 430; return <g key={i} transform={`translate(${px}, ${py})`}><circle r={90 * (0.4 + q)} fill="url(#farol)" opacity={1 - Math.min(1, q * 2)} /><circle cy={-q * 90} r={26 + q * 54} fill="#4a4038" opacity={0.5 * (1 - q)} /></g>; })}
    </g>
  );
};
/** Barras de una reja que tapan todo el ancho. */
export const Reja: React.FC<{ y0: number; y1: number; paso?: number; dx?: number }> = ({ y0, y1, paso = 150, dx = 0 }) => (
  <g>{Array.from({ length: 16 }, (_, i) => <g key={i}><rect x={-600 + dx + i * paso} y={y0} width={22} height={y1 - y0} fill="#2b3036" stroke="#0d0f12" strokeWidth={4} /><rect x={-595 + dx + i * paso} y={y0} width={5} height={y1 - y0} fill="#78828c" /></g>)}{[y0 + 30, y1 - 70].map((y) => <rect key={y} x={-600} y={y} width={2280} height={26} fill="#2b3036" stroke="#0d0f12" strokeWidth={4} />)}</g>
);
/** Cueva del zoológico, vista de frente. */
export const CuevaZoo: React.FC<{ hora?: Hora; y0?: number }> = ({ hora = "dia", y0 = 1420 }) => {
  const id = uid(), [a, b] = CIELOS[hora], n = hora === "noche";
  return (
    <g><defs><linearGradient id={`z${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs><rect x={-600} y={-400} width={2280} height={2000} fill={`url(#z${id})`} />
      <path d={`M -600 ${y0 + 10} L -600 860 L -260 760 L -40 800 L 140 700 L 420 670 L 700 660 L 960 740 L 1200 700 L 1700 820 L 1700 ${y0 + 10} Z`} fill={n ? "#2b3140" : "#8f8a80"} stroke={TINTA} strokeWidth={6} />
      <path d="M -100 1000 L 60 960 L 100 1100 M 960 900 L 1100 980 L 1060 1120 M 200 780 L 330 820" stroke="#000" strokeWidth={7} opacity={0.22} fill="none" />
      <path d={`M 180 ${y0 + 6} Q 160 900 540 850 Q 920 900 900 ${y0 + 6} Z`} fill={n ? "#07090f" : "#2a2420"} stroke={TINTA} strokeWidth={8} /><rect x={-600} y={y0} width={2280} height={1200} fill={n ? "#1f2430" : "#a89c84"} />
      {Array.from({ length: 22 }, (_, i) => <ellipse key={i} cx={-300 + random(`z${i}`) * 1700} cy={y0 + 30 + random(`w${i}`) * 500} rx={10 + random(`v${i}`) * 16} ry={5} fill="#000" opacity={0.14} />)}</g>
  );
};
export const Lluvia: React.FC<{ f: number; o?: number }> = ({ f, o = 0.4 }) => (
  <g stroke="#e6f1f5" strokeWidth={4} opacity={o}>{Array.from({ length: 70 }, (_, i) => { const q = (f / 22 + random(`ll${i}`)) % 1; return <path key={i} d={`M ${-60 + random(`lx${i}`) * 1240 - q * 60} ${400 + q * 1500} l -8 46`} />; })}</g>
);
export const Valija: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}><path d="M -26 -110 Q -26 -140 0 -140 Q 26 -140 26 -110" fill="none" strokeWidth={10} /><rect x={-86} y={-112} width={172} height={112} rx={10} fill="#8a5a34" /><path d="M -50 -112 L -50 0 M 50 -112 L 50 0" /></g>
);
