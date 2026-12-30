/** Dibujos SVG del reel de Pickles y la Copa robada (1966). Todo en un lienzo de 1080x1920. */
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

type Gesto = "nada" | "levanta" | "señala" | "cabeza" | "sostiene" | "corre" | "saluda" | "venia";

/** Persona de frente, pies en (x, y), unos 560*k de alto. */
export const Persona: React.FC<{
  x: number; y: number; k?: number; gesto?: Gesto; mira?: number; boca?: "sonrisa" | "seria" | "o" | "enojada" | "triste"; cejas?: "normal" | "feliz" | "enojo" | "pena"; f?: number;
  ropa?: "jardinero" | "traje" | "pijama" | "remera" | "vestido" | "uniforme" | "policia" | "futbol"; color?: string; pelo?: string; sombrero?: "paja" | "bombin" | "boina" | "casco" | "gorra" | "bobby"; bigote?: boolean; cerrados?: boolean; piel?: string; espejo?: boolean; children?: React.ReactNode;
}> = ({ x, y, k = 1, gesto = "nada", mira = 0, boca = "seria", cejas = "normal", f = 0, ropa = "remera", color: colorIn, pelo = "#5a3a22", sombrero, bigote, cerrados, piel = PIEL, espejo, children }) => {
  const [ax, ay, ahx, ahy, bx, by, bhx, bhy] = {
    nada: [-84, -340, -80, -250, 84, -340, 80, -250], levanta: [-120, -500, -90, -610, 120, -500, 90, -610], señala: [-84, -340, -80, -250, 130, -420, 210, -450], 
    cabeza: [-130, -430, -56, -510, 130, -430, 56, -510], sostiene: [-100, -330, -34, -310, 100, -330, 34, -310], corre: [-110, -350, -50, -390, 110, -350, 100, -270], saluda: [-84, -340, -80, -250, 120, -470, 130, -570], venia: [-84, -340, -80, -250, 150, -440, 52, -520],
  }[gesto];
  const color = colorIn ?? ({ uniforme: OLIVA, policia: "#27304f", futbol: "#d7263d" } as Record<string, string>)[ropa] ?? "#4a7ab0";
  const pant = { uniforme: color, policia: "#1f2740", futbol: "#fff", jardinero: "#3f5f94", traje: color, pijama: color, remera: "#3a4458", vestido: "#c89a70" }[ropa];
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
      {ropa === "policia" && <g {...L} strokeWidth={4}><path d="M -26 -440 L 0 -408 L 26 -440 Z" fill="#fff" />{[-376, -336, -296].map((yy) => <circle key={yy} cy={yy} r={8} fill="#dfe3e6" strokeWidth={3} />)}<rect x={-66} y={-268} width={132} height={20} fill="#111" /></g>}
      {ropa === "futbol" && <g><path d="M -24 -440 Q 0 -414 24 -440 Z" fill="#fff" {...L} strokeWidth={4} /></g>}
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
      {sombrero === "bobby" && <g {...L}><path d="M -52 -528 Q -54 -640 0 -646 Q 54 -640 52 -528 Z" fill="#1f2740" /><path d="M -66 -524 Q 0 -548 66 -524" strokeWidth={14} stroke="#1f2740" fill="none" /><path d="M 0 -606 l 7 13 15 2 -11 11 3 15 -14 -7 -14 7 3 -15 -11 -11 15 -2 Z" fill="#dfe3e6" strokeWidth={3} /></g>}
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

// ---------------------------------------------------------------- Pickles
const NEGRO = "#2b2a33", NEGRO_CLARO = "#474654", BLANCO = "#f7f4ec", ROSA = "#e88a94", COLLAR = "#d7263d";
export type BocaPerro = "sonrisa" | "seria" | "guau" | "triste";

/** Cabeza de frente, centrada en (0, 0), de unos 220 px de ancho. ojos 0..1 los abre; oreja mueve las orejas; olfatea 0..1 agranda la nariz. */
export const CabezaPickles: React.FC<{ x?: number; y?: number; k?: number; rot?: number; ojos?: number; mira?: number; boca?: BocaPerro; oreja?: number; olfatea?: number; children?: React.ReactNode }> = ({
  x = 0, y = 0, k = 1, rot = 0, ojos = 1, mira = 0, boca = "sonrisa", oreja = 0, olfatea = 0, children,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`} {...L6}>
    {/* orejas paradas con la punta caída */}
    {[-1, 1].map((l) => (
      <g key={l} transform={`translate(${l * 66}, -66) rotate(${l * oreja * 14}) scale(${l}, 1)`}>
        <path d="M -30 14 Q -16 -76 26 -88 Q 66 -88 78 -34 Q 50 -46 40 -30 Q 42 0 36 32 Z" fill={NEGRO} />
        <path d="M 26 -88 Q 66 -88 78 -34 Q 50 -46 34 -28 Q 20 -56 26 -88 Z" fill={NEGRO_CLARO} />
      </g>
    ))}
    <path d="M -96 -8 Q -98 -98 0 -102 Q 98 -98 96 -8 Q 92 40 62 62 Q 40 104 0 106 Q -40 104 -62 62 Q -92 40 -96 -8 Z" fill={NEGRO} />
    {/* mancha blanca de la frente al hocico */}
    <path d="M -10 -100 Q 0 -104 12 -100 Q 14 -50 34 -14 Q 70 16 58 62 Q 38 102 0 103 Q -38 102 -58 62 Q -70 16 -34 -14 Q -14 -50 -10 -100 Z" fill={BLANCO} stroke="none" />
    <path d="M -62 62 Q -40 104 0 106 Q 40 104 62 62" fill="none" />
    <g transform={`translate(0, 26) scale(${1 + olfatea * 0.16}, ${1 + olfatea * 0.1})`}><path d="M -28 -12 Q 0 -26 28 -12 Q 26 14 0 20 Q -26 14 -28 -12 Z" fill="#17131a" /><ellipse cx={-9} cy={-9} rx={8} ry={4} fill="#fff" stroke="none" opacity={0.7} /></g>
    {boca === "guau" ? (
      <g><path d="M -32 60 Q 0 50 32 60 Q 30 100 0 102 Q -30 100 -32 60 Z" fill="#5a1a1a" /><path d="M -18 86 Q 0 72 18 86 Q 14 100 0 101 Q -14 100 -18 86 Z" fill={ROSA} stroke="none" /></g>
    ) : boca === "sonrisa" ? (
      <g><path d="M -16 68 L -16 96 Q 0 122 16 96 L 16 68 Z" fill={ROSA} strokeWidth={5} /><path d="M 0 46 L 0 62 M -42 56 Q -22 80 0 62 Q 22 80 42 56" fill="none" /></g>
    ) : (
      <path d={boca === "triste" ? "M 0 46 L 0 62 M -28 80 Q 0 58 28 80" : "M 0 46 L 0 64 M -26 68 Q 0 60 26 68"} fill="none" />
    )}
    {[-1, 1].map((l) => ojos > 0.25
      ? <g key={l}><ellipse cx={l * 48} cy={-26} rx={21} ry={22 * Math.min(1, ojos)} fill="#fff" strokeWidth={4} /><ellipse cx={l * 48 + mira * 7} cy={-24} rx={13} ry={15 * Math.min(1, ojos)} fill="#5a3214" stroke="none" /><circle cx={l * 48 + mira * 7} cy={-24} r={8} fill="#120c08" stroke="none" /><circle cx={l * 48 + 5 + mira * 7} cy={-31} r={5} fill="#fff" stroke="none" /></g>
      : <path key={l} d={`M ${l * 48 - 18} -24 q 18 14 36 0`} fill="none" stroke="#efeae0" />)}
    <path d={boca === "triste" ? "M -72 -52 L -36 -66 M 36 -66 L 72 -52" : "M -70 -58 Q -50 -70 -34 -60 M 34 -60 Q 50 -70 70 -58"} fill="none" stroke="#b9875a" strokeWidth={9} />
    {children}
  </g>
);

/** Medalla con cinta, colgada del punto (0, 0). */
export const Medalla: React.FC<{ x?: number; y?: number; k?: number }> = ({ x = 0, y = 0, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}><path d="M -40 -70 L -12 0 L 12 0 L 40 -70 L 14 -70 L 0 -34 L -14 -70 Z" fill="#2f5fb0" strokeWidth={5} /><circle cy={34} r={40} fill="#d5dade" /><circle cy={34} r={27} fill="none" stroke="#8f989f" strokeWidth={4} /><path d="M 0 14 l 6 13 14 2 -10 10 2 14 -12 -7 -12 7 2 -14 -10 -10 14 -2 Z" fill="#8f989f" stroke="none" /></g>
);

/** Pickles sentado de frente, mide unos 470 px con k = 1; (x, y) es el piso. */
export const Pickles: React.FC<{ x: number; y: number; k?: number; f?: number; cola?: number; medalla?: boolean; mono?: boolean; pata?: boolean } & Omit<React.ComponentProps<typeof CabezaPickles>, "x" | "y" | "k">> = ({
  x, y, k = 1, f = 0, cola = 1, medalla, mono, pata, children, ...cab
}) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}>
    <ellipse cy={6} rx={150} ry={18} fill="#000" stroke="none" opacity={0.28} />
    <g transform={`rotate(${Math.sin(f / 2.6) * 16 * cola}, 84, -40)`}><path d="M 70 -40 Q 160 -30 176 -150 Q 190 -190 214 -178 Q 226 -60 160 -12 Q 110 14 70 -6 Z" fill={NEGRO} /><path d="M 178 -160 Q 190 -190 214 -178 Q 220 -130 208 -92 Q 192 -120 178 -160 Z" fill={BLANCO} strokeWidth={4} /></g>
    <path d="M -80 -260 Q -138 -130 -122 -24 Q -110 4 -60 0 L 60 0 Q 110 4 122 -24 Q 138 -130 80 -260 Z" fill={NEGRO} />
    <path d="M -58 -262 Q -84 -150 -50 -92 Q 0 -60 50 -92 Q 84 -150 58 -262 Z" fill={BLANCO} stroke="none" />
    {[-22, 0, 22].map((d) => <path key={d} d={`M ${d} -120 l 0 26`} stroke="#cfc8ba" strokeWidth={5} />)}
    {[-1, 1].map((l) => (l === 1 && pata
      ? <g key={l}><path d="M 44 -160 Q 120 -190 132 -250" stroke={TINTA} strokeWidth={56} fill="none" /><path d="M 44 -160 Q 120 -190 132 -250" stroke={BLANCO} strokeWidth={45} fill="none" /></g>
      : <g key={l}><path d={`M ${l * 22} -140 L ${l * 24} -12 Q ${l * 44} 8 ${l * 74} -8 L ${l * 66} -140`} fill={BLANCO} /><path d={`M ${l * 40} -6 l 0 -14 M ${l * 56} -6 l 0 -14`} strokeWidth={4} /></g>))}
    <path d="M -72 -262 Q 0 -216 72 -262 L 68 -232 Q 0 -190 -68 -232 Z" fill={COLLAR} />
    {medalla ? <Medalla y={-168} k={0.95} /> : <circle cy={-200} r={17} fill={ORO} strokeWidth={5} />}
    {mono && <g><path d="M 0 -214 L -54 -244 L -54 -186 Z M 0 -214 L 54 -244 L 54 -186 Z" fill={MAGENTA} /><circle cy={-214} r={13} fill={MAGENTA} /></g>}
    <CabezaPickles y={-358} {...cab}>{children}</CabezaPickles>
  </g>
);

/** Pickles de perfil mirando a la derecha. cabeza 0 = alta, 1 = olfateando el piso. pis levanta la pata de atrás. */
export const PicklesLado: React.FC<{ x: number; y: number; k?: number; f?: number; camina?: boolean; cabeza?: number; espejo?: boolean; pis?: number; ladra?: boolean; correa?: [number, number]; veloz?: number }> = ({ x, y, k = 1, f = 0, camina, cabeza = 0, espejo, pis = 0, ladra, correa, veloz = 1 }) => {
  const p = (d: number) => (camina ? Math.sin((f * veloz) / 4 + d) * 24 : 0);
  const pata = (cx: number, d: number, c: string, extra = 0) => <g transform={`rotate(${p(d) + extra}, ${cx}, -150)`}><path d={`M ${cx - 26} -170 L ${cx - 17} -20 Q ${cx - 16} 3 ${cx + 6} 3 L ${cx + 34} 3 Q ${cx + 32} -20 ${cx + 15} -24 L ${cx + 26} -170 Z`} fill={c} /></g>;
  const hx = lerp(196, 214, cabeza), hy = lerp(-318, -118, cabeza) + (cabeza > 0.5 ? Math.sin(f / 2) * 5 : 0), hr = lerp(0, 34, cabeza);
  return (
    <g transform={`translate(${x}, ${y + (camina ? Math.abs(Math.sin((f * veloz) / 4)) * -8 : 0)}) scale(${espejo ? -k : k}, ${k})`} {...L6}>
      <ellipse cy={8} rx={210} ry={16} fill="#000" stroke="none" opacity={0.28} />
      {correa && <path d={`M ${hx - 40} ${hy + 66} Q ${(hx + correa[0]) / 2 - 20} ${(hy + correa[1]) / 2 + 70} ${correa[0]} ${correa[1]}`} stroke="#7a4a28" strokeWidth={9} fill="none" />}
      <g transform={`rotate(${Math.sin(f / 2.6) * 14 - 8}, -160, -220)`}><path d="M -150 -236 Q -240 -250 -258 -350 Q -250 -384 -226 -374 Q -196 -290 -138 -262 Z" fill={NEGRO} /><path d="M -256 -340 Q -254 -384 -226 -374 Q -216 -340 -204 -320 Q -236 -318 -256 -340 Z" fill={BLANCO} strokeWidth={4} /></g>
      {pata(-104, 2.4, "#1f1e26")}{pata(122, 0.6, "#cfc9bd")}
      <path d="M -176 -200 Q -184 -272 -90 -274 Q 40 -288 130 -280 Q 176 -262 164 -190 Q 150 -128 60 -132 Q -40 -118 -110 -130 Q -166 -140 -176 -200 Z" fill={NEGRO} />
      <path d="M 70 -282 Q 176 -290 168 -196 Q 156 -124 74 -132 Q 110 -200 70 -282 Z" fill={BLANCO} />
      {pata(-140, 0, NEGRO, pis * -74)}{pata(92, 3, BLANCO)}
      {/* cuello */}
      <path d={`M 84 -272 Q 120 ${lerp(-330, -300, cabeza)} ${hx - 46} ${hy - 22} L ${hx - 6} ${hy + 44} Q 170 ${lerp(-220, -170, cabeza)} 150 -190 Z`} fill={NEGRO} />
      <path d={`M ${hx - 64} ${hy + 8} L ${hx - 18} ${hy + 54}`} stroke={TINTA} strokeWidth={28} /><path d={`M ${hx - 64} ${hy + 8} L ${hx - 18} ${hy + 54}`} stroke={COLLAR} strokeWidth={17} />
      <g transform={`translate(${hx}, ${hy}) rotate(${hr})`}>
        <path d="M -26 -46 Q -30 -118 16 -124 Q 48 -112 44 -76 Q 26 -84 22 -44 Z" fill="#1f1e26" />
        <path d="M -64 -8 Q -66 -66 0 -68 Q 44 -66 62 -30 L 124 -14 Q 142 8 122 26 Q 70 44 16 48 Q -56 50 -64 -8 Z" fill={NEGRO} />
        <path d="M 40 -56 Q 54 -46 62 -30 L 124 -14 Q 142 8 122 26 Q 70 44 24 46 Q 34 6 56 -8 Q 42 -30 40 -56 Z" fill={BLANCO} strokeWidth={4} />
        {ladra && <path d="M 52 30 Q 96 26 122 24 Q 112 66 72 62 Z" fill="#5a1a1a" />}
        <ellipse cx={126} cy={-6} rx={17} ry={14} fill="#17131a" />{!ladra && <path d="M 116 24 Q 90 34 66 26" fill="none" strokeWidth={5} />}
        <circle cx={22} cy={-24} r={14} fill="#fff" strokeWidth={4} /><circle cx={27} cy={-23} r={8} fill="#2a1408" stroke="none" />
        <path d="M -46 -40 Q -60 -112 -20 -128 Q 22 -128 18 -76 Q -2 -88 -8 -38 Z" fill={NEGRO} /><path d="M -20 -128 Q 22 -128 18 -76 Q -2 -88 -14 -80 Q -28 -104 -20 -128 Z" fill={NEGRO_CLARO} strokeWidth={4} />
      </g>
    </g>
  );
};

/** Líneas de olor que suben. */
export const Olor: React.FC<{ x: number; y: number; f: number; o?: number }> = ({ x, y, f, o = 1 }) => (
  <g opacity={o}>{[-50, 0, 50].map((d, i) => { const q = (f / 40 + i / 3) % 1; return <path key={i} d={`M ${x + d} ${y - q * 90} q 22 -22 0 -44 q -22 -22 0 -44`} stroke={ORO} strokeWidth={9} fill="none" strokeLinecap="round" opacity={Math.sin(q * Math.PI)} />; })}</g>
);

// ---------------------------------------------------------------- la Copa
const ORO1 = "#f4c542", ORO2 = "#c98f1e", ORO3 = "#ffe89a";
/** Copa Jules Rimet: mujer alada que sostiene una copa de ocho lados. (x, y) es la base; mide unos 430 px con k = 1. */
export const Copa: React.FC<{ x: number; y: number; k?: number; rot?: number; f?: number; brillo?: boolean; silueta?: string; nombres?: number }> = ({ x, y, k = 1, rot = 0, f = 0, brillo, silueta, nombres }) => {
  const c1 = silueta ?? ORO1, c2 = silueta ?? ORO2, c3 = silueta ?? ORO3;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`} {...L6} stroke={silueta ?? TINTA}>
      {brillo && <circle cy={-220} r={330} fill="url(#brilloOro)" stroke="none" opacity={0.65 + 0.12 * Math.sin(f / 8)} />}
      {/* base azul con chapitas */}
      <path d="M -84 0 L -76 -92 L 76 -92 L 84 0 Z" fill={silueta ?? "#23479a"} /><path d="M -28 0 L -26 -92 M 28 0 L 26 -92" strokeWidth={4} />
      <rect x={-92} y={-12} width={184} height={16} rx={4} fill={c2} /><rect x={-82} y={-102} width={164} height={16} rx={4} fill={c1} />
      {!silueta && (nombres !== undefined
        ? <g>{["ALEMANIA", "URUGUAY", "BRASIL"].map((n, i) => <g key={n} opacity={Math.max(0, Math.min(1, nombres - i))}><rect x={-62} y={-82 + i * 23} width={124} height={20} rx={3} fill={c1} strokeWidth={2} /><text textAnchor="middle" y={-66 + i * 23} fontFamily="'Reel Anton'" fontSize={18} fill="#2a1d16" stroke="none" letterSpacing={1}>{n}</text></g>)}</g>
        : [-52, 0, 52].map((d) => <rect key={d} x={d - 17} y={-66} width={34} height={36} rx={4} fill={c1} strokeWidth={3} />))}
      {/* alas */}
      {[-1, 1].map((l) => <g key={l} transform={`scale(${l}, 1)`}><path d="M 14 -222 Q 66 -280 92 -276 Q 96 -200 66 -150 Q 46 -118 20 -108 Z" fill={c2} /><path d="M 30 -206 Q 60 -236 84 -246 M 30 -178 Q 58 -198 78 -204 M 28 -150 Q 48 -164 62 -168" fill="none" strokeWidth={4} /></g>)}
      {/* cuerpo */}
      <path d="M -26 -232 Q -34 -180 -22 -160 Q -38 -120 -34 -102 L 34 -102 Q 38 -120 22 -160 Q 34 -180 26 -232 Z" fill={c1} /><path d="M -8 -156 Q -14 -126 -12 -106 M 8 -156 Q 14 -126 12 -106" fill="none" strokeWidth={4} />
      {[-1, 1].map((l) => <g key={l}><path d={`M ${l * 20} -226 Q ${l * 50} -262 ${l * 36} -312`} stroke={silueta ?? TINTA} strokeWidth={24} fill="none" /><path d={`M ${l * 20} -226 Q ${l * 50} -262 ${l * 36} -312`} stroke={c1} strokeWidth={13} fill="none" /></g>)}
      <path d="M -15 -248 L 15 -248 L 10 -228 L -10 -228 Z" fill={c1} strokeWidth={4} /><ellipse cy={-268} rx={20} ry={24} fill={c1} /><path d="M -20 -272 Q -18 -298 0 -298 Q 18 -298 20 -272 Q 0 -286 -20 -272 Z" fill={c2} strokeWidth={4} />
      {/* copa */}
      <path d="M -84 -420 L -62 -338 L -30 -312 L 30 -312 L 62 -338 L 84 -420 Z" fill={c1} /><path d="M -34 -420 L -26 -314 M 34 -420 L 26 -314" strokeWidth={4} /><path d="M -92 -432 L 92 -432 L 84 -412 L -84 -412 Z" fill={c3} />
      {!silueta && <path d="M -64 -396 L -50 -346" stroke="#fff" strokeWidth={9} opacity={0.8} />}
      {brillo && [[-120, -400, 0], [128, -330, 1.6], [104, -140, 3.1], [-118, -190, 4.4]].map(([a, b, d], i) => { const z = Math.max(0, Math.sin(f / 9 + d)); return <path key={i} d="M 0 -30 Q 3 -3 30 0 Q 3 3 0 30 Q -3 3 -30 0 Q -3 -3 0 -30 Z" fill="#fff" stroke="none" transform={`translate(${a}, ${b}) scale(${z})`} />; })}
    </g>
  );
};

/** Paquete en papel de diario atado con hilo. rompe 0..1 abre la punta y deja ver el dorado. */
export const Paquete: React.FC<{ x: number; y: number; k?: number; rot?: number; rompe?: number; f?: number }> = ({ x, y, k = 1, rot = 0, rompe = 0, f = 0 }) => {
  const id = uid();
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`} {...L6}>
      <defs><clipPath id={`p${id}`}><path d="M -96 0 L -108 -200 L -70 -390 L 60 -400 L 106 -210 L 98 0 Z" /></clipPath></defs>
      <ellipse cy={4} rx={120} ry={14} fill="#000" stroke="none" opacity={0.3} />
      <path d="M -96 0 L -108 -200 L -70 -390 L 60 -400 L 106 -210 L 98 0 Z" fill="#e9e2cf" />
      <g clipPath={`url(#p${id})`} stroke="none">
        <g transform="rotate(-7)">
          <text x={-86} y={-262} fontFamily="'Reel Anton'" fontSize={46} fill="#2a2620">THE NEWS</text>
          {Array.from({ length: 13 }, (_, i) => [0, 1].map((c) => <rect key={`${i}${c}`} x={-96 + c * 106} y={-244 + i * 20} width={92 - ((i * 7 + c * 5) % 4) * 12} height={8} fill="#9c9484" />))}
          <rect x={14} y={-180} width={84} height={76} fill="#7d7668" />
        </g>
        <path d="M -108 -200 L -40 -240 L -70 -390 M 106 -210 L 50 -260 L 60 -400" stroke="#b9b09a" strokeWidth={5} fill="none" />
      </g>
      <path d="M -101 -90 L 102 -100 M -106 -226 L 100 -238 M -12 0 L -6 -396" stroke="#8a5a2a" strokeWidth={9} fill="none" />
      <path d="M -8 -232 q -50 -46 -58 -6 q 10 24 58 6 q 54 -50 60 -8 q -10 26 -60 8" stroke="#8a5a2a" strokeWidth={8} fill="none" />
      {rompe > 0 && (
        <g>
          {rompe > 0.4 && <circle cx={0} cy={-380} r={210 * rompe} fill="url(#brilloOro)" stroke="none" opacity={0.7 + 0.15 * Math.sin(f / 7)} />}
          <path d={`M ${-78 * rompe} -392 L ${-52 * rompe} ${-392 + 110 * rompe} L ${-14 * rompe} ${-392 + 70 * rompe} L ${20 * rompe} ${-392 + 128 * rompe} L ${46 * rompe} ${-392 + 78 * rompe} L ${74 * rompe} -396 Z`} fill={ORO1} strokeWidth={5} />
          <path d={`M ${-40 * rompe} -384 L ${-28 * rompe} ${-384 + 52 * rompe}`} stroke="#fff" strokeWidth={8} opacity={0.8} />
          <path d={`M ${-78 * rompe} -392 L ${-128 * rompe} ${-392 - 26 * rompe} L ${-112 * rompe} ${-392 + 60 * rompe} L ${-52 * rompe} ${-392 + 110 * rompe} Z M ${74 * rompe} -396 L ${126 * rompe} ${-396 - 34 * rompe} L ${118 * rompe} ${-396 + 58 * rompe} L ${46 * rompe} ${-392 + 78 * rompe} Z`} fill="#d8cfb8" strokeWidth={5} />
        </g>
      )}
    </g>
  );
};

/** Estampilla con borde dentado. tipo elige el dibujito. */
export const Estampilla: React.FC<{ x: number; y: number; k?: number; rot?: number; color?: string; tipo?: number }> = ({ x, y, k = 1, rot = 0, color = "#3a6ea8", tipo = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
    <rect x={-60} y={-74} width={120} height={148} fill="#fbf7ea" stroke="#fbf7ea" strokeWidth={12} strokeDasharray="0 17" strokeLinecap="round" /><rect x={-60} y={-74} width={120} height={148} fill="#fbf7ea" /><rect x={-48} y={-62} width={96} height={124} fill={color} />
    {tipo % 3 === 0 ? <g fill="#fff" opacity={0.9}><circle cy={-14} r={24} /><path d="M -34 44 Q -30 8 0 10 Q 30 8 34 44 Z" /><path d="M -22 -34 L -24 -52 L -10 -42 L 0 -56 L 10 -42 L 24 -52 L 22 -34 Z" /></g>
      : tipo % 3 === 1 ? <g fill="#fff" opacity={0.9}><path d="M -36 14 L 36 14 L 22 36 L -24 36 Z M -4 10 L -4 -44 L 32 6 Z M -10 10 L -10 -32 L -32 8 Z" /></g>
      : <g fill="#fff" opacity={0.9}><path d="M -30 34 L -30 -16 L -14 -16 L -14 -34 L 14 -34 L 14 -16 L 30 -16 L 30 34 Z" /><rect x={-7} y={6} width={14} height={28} fill={color} /></g>}
    <text x={42} y={56} textAnchor="end" fontFamily="'Reel Anton'" fontSize={24} fill="#fff">1d</text>
  </g>
);

// ---------------------------------------------------------------- lugares
/** Salón de la exposición: paneles con estampillas, puerta de atrás y piso de madera. puerta 0..1 la abre. */
export const Salon: React.FC<{ y0?: number; oscuro?: number; puerta?: number }> = ({ y0 = 1430, oscuro = 0, puerta }) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={y0 + 400} fill="#7c4a44" />
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-600 + i * 150} y={-400} width={75} height={y0 + 400} fill="#86524b" />)}
    <rect x={-600} y={y0 - 160} width={2280} height={160} fill="#5a3226" stroke={TINTA} strokeWidth={6} />
    {[[-10, 0], [250, 1], [830, 2], [1090, 3]].filter(([x]) => puerta === undefined || (x as number) < 700).map(([x, n]) => (
      <g key={n} transform={`translate(${x}, ${y0 - 440})`} {...L6}><rect x={-108} y={-200} width={216} height={400} fill="#e9dcc0" /><rect x={-108} y={-200} width={216} height={400} fill="none" stroke="#a8703c" strokeWidth={14} />
        {[0, 1, 2, 3].map((j) => <Estampilla key={j} x={-50 + (j % 2) * 100} y={-90 + Math.floor(j / 2) * 178} k={0.66} tipo={j + n} color={["#b0404a", "#3a6ea8", "#4f8a4a", "#8a5aa8", "#c98f1e"][(j + n * 2) % 5]} />)}
      </g>
    ))}
    {puerta !== undefined && (
      <g transform={`translate(880, ${y0})`} {...L6}><rect x={-150} y={-620} width={300} height={620} fill="#120c14" /><rect x={-150} y={-620} width={300} height={620} fill="none" stroke="#3a2016" strokeWidth={18} />
        <path d={`M -150 -620 L ${lerp(150, -60, puerta)} ${lerp(-620, -580, puerta)} L ${lerp(150, -60, puerta)} ${lerp(0, 40, puerta)} L -150 0 Z`} fill="#6b4226" /><circle cx={lerp(120, -80, puerta)} cy={-300} r={14} fill={ORO} />
        {puerta < 0.05 && [-560, -430, -170, -50].map((yy) => <g key={yy}><circle cx={-120} cy={yy} r={13} fill="#c9ccd0" strokeWidth={4} /><path d={`M -127 ${yy} l 14 0`} strokeWidth={4} /></g>)}
      </g>
    )}
    <rect x={-600} y={y0} width={2280} height={2400 - y0} fill="#a8703c" stroke={TINTA} strokeWidth={6} />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M -600 ${y0 + 40 + i * i * 14 + i * 34} L 1680 ${y0 + 40 + i * i * 14 + i * 34}`} stroke="#8a5628" strokeWidth={5} />)}
    {oscuro > 0 && <rect x={-600} y={-400} width={2280} height={2800} fill="#0a0c20" opacity={oscuro} />}
  </g>
);

/** Vitrina de vidrio sobre un pedestal. (x, y) es el piso. */
export const Vitrina: React.FC<{ x: number; y: number; k?: number; abierta?: number; children?: React.ReactNode }> = ({ x, y, k = 1, abierta = 0, children }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}>
    <ellipse cy={6} rx={230} ry={20} fill="#000" stroke="none" opacity={0.3} />
    <rect x={-190} y={-210} width={380} height={210} fill="#5a2430" /><rect x={-210} y={-232} width={420} height={34} rx={6} fill="#c98f1e" />
    <rect x={-170} y={-740} width={340} height={508} fill="#cfe8f0" opacity={0.22} stroke="none" />
    {children}
    <rect x={-170} y={-740} width={340} height={508} fill="none" stroke="#dff3f8" strokeWidth={9} /><path d="M -140 -700 L -60 -700 L -140 -560 Z M 30 -260 L 140 -440 L 140 -380 L 66 -260 Z" fill="#fff" stroke="none" opacity={0.28} />
    <rect x={-184} y={-760} width={368} height={26} rx={6} fill="#c98f1e" />
    {abierta > 0 && <path d={`M 170 -740 L ${170 + 120 * abierta} ${-740 + 50 * abierta} L ${170 + 120 * abierta} ${-232 + 60 * abierta} L 170 -232 Z`} fill="#cfe8f0" fillOpacity={0.35} stroke="#dff3f8" strokeWidth={8} />}
  </g>
);

/** Calle de casas inglesas de ladrillo, con cerco, vereda y calle. */
export const Calle: React.FC<{ y0?: number; hora?: Hora; f?: number; dx?: number; cerco?: boolean }> = ({ y0 = 1430, hora = "tarde", dx = 0, cerco = true }) => {
  const id = uid();
  const [a, b] = CIELOS[hora];
  const noche = hora === "noche";
  const [lad, lad2, techo, verde] = noche ? ["#4a2c2e", "#3a2226", "#1c1a26", "#1c3022"] : hora === "tarde" ? ["#a85a44", "#94493a", "#4a3440", "#4d6a34"] : ["#c0664c", "#ac573f", "#5a4a52", "#5a8a3e"];
  return (
    <g>
      <defs><linearGradient id={`c${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect x={-600} y={-400} width={2280} height={y0 + 400} fill={`url(#c${id})`} />
      {noche && Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-200 + random(`cs${i}`) * 1480} cy={200 + random(`ct${i}`) * 500} r={1 + random(`cu${i}`) * 2.4} fill="#fff" opacity={0.7} />)}
      <g transform={`translate(${dx}, 0)`} {...L6}>
        {[-1, 0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(${i * 400 - 60}, ${y0 - 60})`}>
            <rect x={290} y={-660} width={64} height={130} fill={lad2} />{[304, 336].map((c) => <rect key={c} x={c - 9} y={-690} width={18} height={32} fill="#c98a5a" strokeWidth={4} />)}
            <path d="M -8 -430 L 40 -590 L 360 -590 L 408 -430 Z" fill={techo} /><rect x={0} y={-430} width={400} height={430} fill={i % 2 ? lad : lad2} />
            {Array.from({ length: 14 }, (_, j) => <rect key={j} x={20 + random(`l${i}${j}`) * 340} y={-410 + random(`m${i}${j}`) * 380} width={26} height={10} fill="#000" stroke="none" opacity={0.12} />)}
            {[[50, -390], [250, -390], [210, -180]].map(([wx, wy], j) => { const w = j === 2 ? 140 : 96, luz = (i + j) % 2 === 0 && hora !== "dia"; return <g key={j}><rect x={wx} y={wy} width={w} height={130} fill={luz ? "#ffd98a" : "#7f9bb0"} stroke="#f1ead8" strokeWidth={12} /><path d={`M ${wx + w / 2} ${wy} l 0 130 M ${wx} ${wy + 65} l ${w} 0`} stroke="#f1ead8" strokeWidth={7} /></g>; })}
            <rect x={50} y={-200} width={96} height={200} fill={["#2f5fb0", "#3f7a4a", "#8b1a2a", "#d9a441"][(i + 4) % 4]} /><circle cx={128} cy={-96} r={7} fill={ORO} strokeWidth={3} />
          </g>
        ))}
        {cerco && Array.from({ length: 24 }, (_, i) => <ellipse key={i} cx={-560 + i * 92} cy={y0 - 34} rx={70} ry={62 + random(`h${i}`) * 16} fill={verde} />)}
        {cerco && <rect x={-600} y={y0 - 40} width={2280} height={44} fill={verde} stroke="none" />}
      </g>
      <rect x={-600} y={y0} width={2280} height={190} fill={noche ? "#4a4a5a" : "#b5aa9a"} stroke={TINTA} strokeWidth={6} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${-560 + i * 200 + (dx % 200)} ${y0} l -40 190`} stroke="#000" strokeWidth={4} opacity={0.18} />)}
      <rect x={-600} y={y0 + 190} width={2280} height={26} fill={noche ? "#6a6a78" : "#d8cfc0"} stroke={TINTA} strokeWidth={5} /><rect x={-600} y={y0 + 216} width={2280} height={800} fill={noche ? "#22222e" : "#5a5560"} />
    </g>
  );
};

/** Cabina de teléfono roja inglesa. */
export const Cabina: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}>
    <ellipse cy={4} rx={130} ry={14} fill="#000" stroke="none" opacity={0.3} />
    <path d="M -110 -560 Q 0 -640 110 -560 Z" fill="#c41e2e" /><rect x={-116} y={-566} width={232} height={62} fill="#c41e2e" /><rect x={-84} y={-552} width={168} height={36} fill="#fff" strokeWidth={4} /><text textAnchor="middle" y={-524} fontFamily="'Reel Anton'" fontSize={29} fill="#111" stroke="none" letterSpacing={2}>TELEPHONE</text>
    <rect x={-108} y={-504} width={216} height={504} fill="#c41e2e" /><rect x={-76} y={-476} width={152} height={400} fill="#ffe9b0" strokeWidth={5} />
    {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M -76 ${-410 + i * 66} l 152 0`} stroke="#c41e2e" strokeWidth={9} />)}<path d="M -28 -476 l 0 400 M 28 -476 l 0 400" stroke="#c41e2e" strokeWidth={9} />
  </g>
);

/** Autito inglés de los sesenta, de perfil. */
export const Auto: React.FC<{ x: number; y: number; k?: number; color?: string; f?: number; anda?: boolean; mira?: 1 | -1; children?: React.ReactNode }> = ({ x, y, k = 1, color = "#5f8f86", f = 0, anda, mira = 1, children }) => (
  <g transform={`translate(${x}, ${y + (anda ? Math.sin(f / 2) * 3 : 0)}) scale(${k * mira}, ${k})`} {...L6}>
    <ellipse cy={6} rx={330} ry={20} fill="#000" stroke="none" opacity={0.32} />
    <path d="M -210 -190 Q -180 -318 -90 -322 L 40 -322 Q 110 -318 160 -200 Z" fill={color} /><path d="M -180 -196 Q -158 -290 -88 -294 L -40 -294 L -40 -196 Z M -16 -196 L -16 -294 L 36 -294 Q 88 -290 126 -196 Z" fill="#cfe3ec" strokeWidth={5} />
    {children}
    <path d="M -306 -60 Q -318 -178 -214 -196 L 170 -204 Q 296 -190 306 -110 L 306 -56 Z" fill={color} /><path d="M -28 -196 L -28 -70 M -300 -122 L 296 -122" strokeWidth={4} opacity={0.5} /><rect x={-70} y={-164} width={30} height={9} rx={4} fill="#e6e9ec" strokeWidth={3} />
    <circle cx={284} cy={-138} r={24} fill="#fff4c4" /><rect x={-322} y={-76} width={644} height={22} rx={10} fill="#d5dade" />
    {[-190, 190].map((cx) => <g key={cx} transform={`translate(${cx}, -50) rotate(${anda ? f * 14 : 0})`}><circle r={56} fill="#1f1d22" /><circle r={28} fill="#d5dade" strokeWidth={4} /><path d="M -18 0 L 18 0 M 0 -18 L 0 18" strokeWidth={4} /></g>)}
  </g>
);

/** Valija abierta de frente, con billetes arriba. trampa 0..1 levanta los billetes y muestra el papel de diario. */
export const Valija: React.FC<{ x: number; y: number; k?: number; trampa?: number }> = ({ x, y, k = 1, trampa = 0 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}>
    <ellipse cy={8} rx={330} ry={20} fill="#000" stroke="none" opacity={0.3} />
    <path d="M -290 -230 L -260 -520 L 260 -520 L 290 -230 Z" fill="#6b4226" /><path d="M -256 -250 L -232 -492 L 232 -492 L 256 -250 Z" fill="#c9a06a" strokeWidth={5} />
    <rect x={-290} y={-236} width={580} height={30} fill="#3a2016" />
    {[-190, 0, 190].map((d, i) => <g key={d} transform={`translate(${d}, -200)`}><rect x={-88} y={-70} width={176} height={120} fill="#e4dcc6" strokeWidth={5} /><text x={-76} y={-32} fontFamily="'Reel Anton'" fontSize={32} fill="#2a2620" stroke="none">{["NEWS", "SPORT", "DAILY"][i]}</text>{[0, 1, 2].map((j) => <rect key={j} x={-76} y={-20 + j * 16} width={150 - j * 22} height={7} fill="#9c9484" stroke="none" />)}</g>)}
    {[-190, 0, 190].map((d, i) => <g key={d} transform={`translate(${d + trampa * (i - 1) * 60}, ${-262 - trampa * 130 - (i === 1 ? trampa * 24 : 0)}) rotate(${(i - 1) * 12 * trampa})`}><rect x={-86} y={-34} width={172} height={76} fill="#7fb07a" strokeWidth={5} /><rect x={-22} y={-34} width={44} height={76} fill="#f1ead8" strokeWidth={4} /><text textAnchor="middle" y={18} fontFamily="'Reel Anton'" fontSize={42} fill="#2a4a2a" stroke="none">£</text></g>)}
    <path d="M -300 -210 L 300 -210 L 300 0 L -300 0 Z" fill="#8a5a34" /><path d="M -300 -210 L 300 -210 L 300 0 L -300 0 Z" fill="none" />{[-200, 200].map((d) => <g key={d}><rect x={d - 26} y={-210} width={52} height={210} fill="#6b4226" strokeWidth={5} /><rect x={d - 20} y={-150} width={40} height={44} fill={ORO} strokeWidth={5} /></g>)}
    <path d="M -60 -92 Q -60 -40 0 -40 Q 60 -40 60 -92" fill="none" stroke={TINTA} strokeWidth={24} /><path d="M -60 -92 Q -60 -40 0 -40 Q 60 -40 60 -92" fill="none" stroke="#6b4226" strokeWidth={12} />
  </g>
);

/** Comisaría: pared, cartel, lámpara azul y mostrador (el mostrador se dibuja aparte, adelante de la gente). */
export const Comisaria: React.FC<{ cartel?: boolean }> = ({ cartel = true }) => (
  <g {...L6}>
    <rect x={-600} y={-400} width={2280} height={2000} fill="#7d9080" stroke="none" /><rect x={-600} y={1560} width={2280} height={900} fill="#8a7a64" /><rect x={-600} y={1250} width={2280} height={310} fill="#4f6656" />
    {cartel && <g><rect x={250} y={740} width={580} height={110} rx={10} fill="#1f3f86" /><text x={540} y={822} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={78} fill="#fff" stroke="none" letterSpacing={10}>POLICE</text></g>}
    <g transform="translate(130, 840)"><path d="M 0 -200 L 0 -90" strokeWidth={9} /><circle r={150} fill="url(#brilloAzul)" stroke="none" /><path d="M -50 -90 L 50 -90 L 62 40 L -62 40 Z" fill="#3f7ae0" /><path d="M -66 40 L 66 40" strokeWidth={12} /></g>
    <g transform="translate(930, 1010)"><rect x={-110} y={-140} width={220} height={250} fill="#c9a06a" /><rect x={-86} y={-112} width={80} height={100} fill="#fff" strokeWidth={4} transform="rotate(-4)" /><rect x={14} y={-104} width={76} height={92} fill="#fff" strokeWidth={4} transform="rotate(5)" /><rect x={-70} y={10} width={130} height={76} fill="#f3e3b0" strokeWidth={4} /></g>
  </g>
);
export const Mostrador: React.FC<{ y?: number }> = ({ y = 1470 }) => (
  <g {...L6}><rect x={-600} y={y} width={2280} height={44} fill="#a8703c" /><rect x={-600} y={y + 44} width={2280} height={900} fill="#6b4226" />{[-100, 180, 460, 740, 1020].map((x) => <rect key={x} x={x} y={y + 80} width={230} height={260} fill="#7d4f2e" strokeWidth={5} />)}</g>
);

/** Estadio lleno, con pasto. */
export const Estadio: React.FC<{ y0?: number; f: number; colores?: string[]; cielo?: Hora }> = ({ y0 = 1430, f, colores = ["#d7263d", "#fff", "#2f5fb0", "#f1ead8"], cielo = "dia" }) => {
  const id = uid();
  const [a, b] = CIELOS[cielo];
  return (
    <g>
      <defs><linearGradient id={`e${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect x={-600} y={-400} width={2280} height={y0 + 400} fill={`url(#e${id})`} />
      <rect x={-600} y={y0 - 560} width={2280} height={560} fill="#3a3440" /><path d={`M -600 ${y0 - 560} L 1680 ${y0 - 560} L 1680 ${y0 - 640} L -600 ${y0 - 640} Z`} fill="#8d8494" stroke={TINTA} strokeWidth={6} />
      {Array.from({ length: 9 }, (_, r) => Array.from({ length: 30 }, (_, i) => { const n = r * 30 + i, s2 = Math.max(0, Math.sin(f / 5 + random(`j${n}`) * 6)) * 12; return <g key={n} transform={`translate(${-150 + i * 47 + (r % 2) * 22}, ${y0 - 500 + r * 56 - s2})`}><rect x={-17} y={12} width={34} height={36} rx={10} fill={colores[Math.floor(random(`k${n}`) * colores.length)]} /><circle r={14} fill={["#e8b98f", "#c08860", "#f0cda8"][n % 3]} /></g>; }))}
      <rect x={-600} y={y0 - 20} width={2280} height={44} fill="#f1ead8" stroke={TINTA} strokeWidth={5} />
      <rect x={-600} y={y0 + 24} width={2280} height={1000} fill="#4f8f3e" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-600} y={y0 + 24 + i * 120} width={2280} height={60} fill="#5a9c48" />)}
    </g>
  );
};

/** Hall de hotel elegante con un ascensor. */
export const Hotel: React.FC<{ y0?: number }> = ({ y0 = 1450 }) => (
  <g {...L6}>
    <rect x={-600} y={-400} width={2280} height={y0 + 400} fill="#3f5a56" stroke="none" />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${-560 + i * 200} -400 L ${-560 + i * 200} ${y0}`} stroke="#4a6863" strokeWidth={40} />)}
    <g transform={`translate(760, ${y0})`}><rect x={-230} y={-700} width={460} height={700} fill="#c98f1e" /><rect x={-190} y={-650} width={380} height={650} fill="#e2b84a" /><path d="M 0 -650 L 0 0" /><path d="M -160 -610 L -30 -610 L -30 -40 L -160 -40 Z M 30 -610 L 160 -610 L 160 -40 L 30 -40 Z" fill="none" strokeWidth={5} opacity={0.6} /><path d="M -130 -720 Q 0 -850 130 -720 Z" fill="#f1ead8" /><path d="M 0 -722 L -54 -776" stroke="#d7263d" strokeWidth={9} /><circle cx={268} cy={-330} r={15} fill="#fff4c4" /></g>
    <g transform="translate(200, 640)"><path d="M 0 -300 L 0 0" strokeWidth={7} /><circle cy={90} r={300} fill="url(#farol)" stroke="none" /><path d="M -130 0 L 130 0 L 80 70 L -80 70 Z" fill={ORO} />{[-100, -50, 0, 50, 100].map((d) => <path key={d} d={`M ${d} 0 l 0 -44`} stroke="#fff4c4" strokeWidth={14} />)}</g>
    <rect x={-600} y={y0} width={2280} height={1000} fill="#7a2230" />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${-560 + i * 190} ${y0 + 70} l 40 -30 l 40 30 l -40 30 Z`} fill={ORO} strokeWidth={4} opacity={0.6} />)}
  </g>
);

/** Río de Janeiro: morros y mar. */
export const Rio: React.FC<{ y0?: number; hora?: Hora }> = ({ y0 = 1430, hora = "noche" }) => {
  const id = uid();
  const [a, b] = CIELOS[hora];
  const n = hora === "noche";
  return (
    <g>
      <defs><linearGradient id={`r${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect x={-600} y={-400} width={2280} height={y0 + 400} fill={`url(#r${id})`} />
      {n && Array.from({ length: 60 }, (_, i) => <circle key={i} cx={-200 + random(`rs${i}`) * 1480} cy={300 + random(`rt${i}`) * 600} r={1 + random(`ru${i}`) * 2.4} fill="#fff" opacity={0.7} />)}
      <path d={`M -600 ${y0} L -300 ${y0 - 160} Q -100 ${y0 - 360} 60 ${y0 - 560} Q 110 ${y0 - 600} 160 ${y0 - 550} Q 300 ${y0 - 300} 520 ${y0 - 200} L 700 ${y0} Z`} fill={n ? "#2f4a66" : "#3f7a5a"} stroke={TINTA} strokeWidth={6} />
      <g transform={`translate(110, ${y0 - 580})`} stroke={n ? "#cfd6e6" : "#f1ead8"} strokeLinecap="round"><path d="M 0 0 L 0 -92" strokeWidth={20} /><path d="M -56 -66 L 56 -66" strokeWidth={14} /><circle cy={-104} r={10} fill={n ? "#cfd6e6" : "#f1ead8"} stroke="none" /></g>
      <path d={`M 560 ${y0} Q 640 ${y0 - 120} 700 ${y0 - 280} Q 780 ${y0 - 470} 870 ${y0 - 440} Q 960 ${y0 - 390} 990 ${y0 - 180} Q 1020 ${y0 - 60} 1100 ${y0} Z`} fill={n ? "#3a5876" : "#4f8f5f"} stroke={TINTA} strokeWidth={6} />
      <rect x={-600} y={y0 - 70} width={2280} height={80} fill={n ? "#24406a" : "#4aa0c8"} />{n && Array.from({ length: 34 }, (_, i) => <circle key={i} cx={-60 + i * 36} cy={y0 - 78 - random(`rl${i}`) * 60} r={5} fill="#ffd98a" />)}
      <rect x={-600} y={y0} width={2280} height={1000} fill={n ? "#3a3440" : "#e0c890"} stroke={TINTA} strokeWidth={6} />
    </g>
  );
};

/** Casita con jardín para el final. */
export const Casa: React.FC<{ x: number; y: number; k?: number; luz?: boolean }> = ({ x, y, k = 1, luz }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} {...L6}>
    <rect x={130} y={-560} width={60} height={130} fill="#94493a" /><path d="M -280 -330 L -190 -500 L 190 -500 L 280 -330 Z" fill="#5a3a40" /><rect x={-250} y={-330} width={500} height={330} fill="#f1e2c4" />
    <rect x={-50} y={-210} width={100} height={210} fill="#2f5fb0" /><circle cx={30} cy={-104} r={7} fill={ORO} strokeWidth={3} />
    {[-160, 160].map((d) => <g key={d}><rect x={d - 55} y={-250} width={110} height={110} fill={luz ? "#ffd98a" : "#9fc4d4"} /><path d={`M ${d} -250 l 0 110 M ${d - 55} -195 l 110 0`} strokeWidth={5} /></g>)}
  </g>
);

export const Gato: React.FC<{ x: number; y: number; k?: number; f?: number }> = ({ x, y, k = 1, f = 0 }) => (
  <g transform={`translate(${x}, ${y - Math.abs(Math.sin(f / 3)) * 16}) scale(${k})`} {...L6}>
    <path d="M -80 -90 Q -150 -110 -150 -190" stroke={TINTA} strokeWidth={30} fill="none" /><path d="M -80 -90 Q -150 -110 -150 -190" stroke="#e0913a" strokeWidth={19} fill="none" />
    {[-60, -30, 40, 66].map((c, i) => <path key={c} d={`M ${c} -60 L ${c + Math.sin(f / 3 + i * 1.6) * 34} 0`} stroke={TINTA} strokeWidth={27} />)}{[-60, -30, 40, 66].map((c, i) => <path key={c} d={`M ${c} -60 L ${c + Math.sin(f / 3 + i * 1.6) * 34} 0`} stroke="#e0913a" strokeWidth={16} />)}
    <ellipse cy={-86} rx={98} ry={42} fill="#e0913a" /><path d="M -40 -124 l 8 30 M -6 -128 l 6 32 M 28 -124 l 4 28" stroke="#a8601e" strokeWidth={8} />
    <path d="M 70 -150 L 74 -196 L 104 -168 L 134 -196 L 140 -150 Z" fill="#e0913a" /><circle cx={106} cy={-134} r={42} fill="#e0913a" /><circle cx={94} cy={-140} r={6} fill="#111" stroke="none" /><circle cx={124} cy={-140} r={6} fill="#111" stroke="none" /><path d="M 100 -120 Q 108 -112 118 -120" fill="none" strokeWidth={4} />
  </g>
);
