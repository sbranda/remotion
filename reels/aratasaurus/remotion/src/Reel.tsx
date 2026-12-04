/**
 * Reel "Sangre de dinosaurio": rastros de glóbulos rojos en los huesos de un Aratasaurus museunacionali
 * (Brasil, 115 millones de años). Estudio: Grice et al., PNAS, noviembre de 2026.
 * Estilo "Misterio" (etiqueta magenta arriba, subtítulos grandes con la palabra en caja magenta,
 * "@sebranda" abajo al centro) con la etiqueta "CIENCIA". Todas las escenas están dibujadas en SVG.
 * Debajo del capítulo, una pastilla dice si lo que se cuenta está comprobado, es lo que encontró el
 * estudio, es una hipótesis o está en debate.
 */
import React, { useState } from "react";
import {
  AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, random,
  spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import lt from "./linea-de-tiempo.json";

export const LT = lt;
export const FPS = lt.fps;
const M = lt.marcas as Record<string, number>;
const ESC = Object.fromEntries(lt.escenas.map((e) => [e.id, e])) as Record<string, (typeof lt.escenas)[number]>;
export const MAGENTA = "#e0245e";
export const VERDE = "#2fd17a";
export const ORO = "#ffc857";
export const SANGRE = "#d7263d";
export const SANGRE_OSC = "#7a0f1d";
export const HUESO = "#eadcbc";
export const HUESO_OSC = "#b9a27a";
export const PIEDRA = "#8d8a86";
const PAPEL = "linear-gradient(170deg, #f3ead2, #d9c8a0)";
export const TITULO = "'Reel Anton', sans-serif";
export const MAQUINA = "'Reel Elite', monospace";
export const MANO = "'Reel Caveat', cursive";
export const s = (seg: number) => Math.round(seg * FPS);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const FUENTES: [string, string, number][] = [
  ["Reel Anton", "anton-latin-400-normal.woff2", 400],
  ["Reel Elite", "special-elite-latin-400-normal.woff2", 400],
  ["Reel Caveat", "caveat-latin-700-normal.woff2", 700],
];
export const fuentesCss = FUENTES.map(
  ([fam, archivo, w]) => `@font-face { font-family: "${fam}"; font-weight: ${w}; src: url("${staticFile(`fuentes/${archivo}`)}") format("woff2"); }`,
).join("\n");
export const useFuentes = () => {
  const [handle] = useState(() => delayRender("Cargando fuentes"));
  React.useEffect(() => {
    Promise.all(FUENTES.map(([fam, , w]) => document.fonts.load(`${w} 10px '${fam}'`))).then(() => continueRender(handle));
  }, [handle]);
};

/** Contorno negro grueso como en los subtítulos de TikTok. */
export const contorno = (px: number) =>
  [
    `${px}px 0 0 #000`, `-${px}px 0 0 #000`, `0 ${px}px 0 #000`, `0 -${px}px 0 #000`,
    `${px}px ${px}px 0 #000`, `-${px}px ${px}px 0 #000`, `${px}px -${px}px 0 #000`, `-${px}px -${px}px 0 #000`,
    `0 6px 18px rgba(0,0,0,.7)`,
  ].join(", ");

/** Frame de inicio de la escena actual, para trabajar con segundos absolutos del reel. */
export const Desfase = React.createContext(0);
export const useAbs = () => useCurrentFrame() + React.useContext(Desfase);

/** Entrada con resorte a partir de un segundo absoluto del reel. */
export const useEntrada = (en: number, config = { damping: 12, stiffness: 220 }) => {
  const f = useAbs();
  const { fps } = useVideoConfig();
  return f < s(en) ? 0 : spring({ frame: f - s(en), fps, config });
};

/** Progreso 0..1 entre dos segundos absolutos, con curva suave. */
export const useAt = () => {
  const abs = useAbs();
  return (m: number, d = 0.5) => interpolate(abs, [s(m), s(m + d)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
};

/** Zoom rápido que vuelve solo, en las palabras clave. */
const golpe = (f: number) =>
  LT.golpes.reduce((acc, g) => {
    const d = f - s(g);
    return d < 0 || d > 14 ? acc : acc + 0.05 * Math.exp(-d / 4);
  }, 0);
const temblor = (f: number) =>
  LT.golpes.reduce(
    (acc, g) => {
      const d = f - s(g);
      if (d < 0 || d > 10) return acc;
      const k = (1 - d / 10) * 12;
      return { x: acc.x + (random(`tx${f}`) - 0.5) * k, y: acc.y + (random(`ty${f}`) - 0.5) * k };
    },
    { x: 0, y: 0 },
  );

// ---------------------------------------------------------------- piezas comunes
/** Escenario: lo que va adentro se mueve con el golpe/temblor de las palabras clave y con un zoom lento. */
const Escenario: React.FC<{ children: React.ReactNode; zoom?: [number, number]; origen?: string }> = ({ children, zoom = [1, 1.06], origen = "50% 45%" }) => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(f, [0, durationInFrames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const t = temblor(abs);
  return (
    <AbsoluteFill style={{ transformOrigin: origen, transform: `translate(${t.x}px, ${t.y}px) scale(${lerp(zoom[0], zoom[1], p) + golpe(abs)})` }}>
      {children}
    </AbsoluteFill>
  );
};

export const Fundido: React.FC<{ entrada?: number }> = ({ entrada = 10 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, entrada], [1, 0], clamp);
  return <AbsoluteFill style={{ background: "#000", opacity: o }} />;
};

/** Fondo oscuro con un degradé y glóbulos que flotan, muy suaves. */
const Fondo: React.FC<{ centro: string; borde: string; globulos?: number; colorGlob?: string }> = ({ centro, borde, globulos = 14, colorGlob = SANGRE }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, ${centro} 0%, ${borde} 75%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs><filter id="fondoBlur"><feGaussianBlur stdDeviation="6" /></filter></defs>
        <g filter="url(#fondoBlur)" opacity={0.35}>
          {Array.from({ length: globulos }, (_, i) => {
            const v = 0.3 + random(`gv${i}`);
            const y = ((random(`gy${i}`) * 2200 - f * v * 1.6) % 2200 + 2200) % 2200 - 140;
            const x = random(`gx${i}`) * 1080 + Math.sin(f / 40 + i) * 30;
            return <Globulo key={i} x={x} y={y} r={30 + random(`gr${i}`) * 50} rot={f * v + i * 40} color={colorGlob} />;
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Glóbulo rojo visto de costado-arriba: disco con el centro hundido. */
export const Globulo: React.FC<{ x: number; y: number; r: number; rot?: number; color?: string; opacidad?: number; aplanado?: number }> = ({ x, y, r, rot = 0, color = SANGRE, opacidad = 1, aplanado = 0.78 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot})`} opacity={opacidad}>
    <ellipse rx={r} ry={r * aplanado} fill={color} />
    <ellipse rx={r * 0.55} ry={r * aplanado * 0.5} fill="#000" opacity={0.28} />
    <ellipse cx={-r * 0.3} cy={-r * aplanado * 0.45} rx={r * 0.35} ry={r * aplanado * 0.16} fill="#fff" opacity={0.25} />
  </g>
);

/** Un hueso largo entre dos puntos, con cabezas redondeadas en las puntas. */
export const Hueso: React.FC<{ x1: number; y1: number; x2: number; y2: number; g: number; color?: string; sombra?: string }> = ({ x1, y1, x2, y2, g, color = HUESO, sombra = HUESO_OSC }) => {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const nx = -Math.sin(ang) * g * 0.35;
  const ny = Math.cos(ang) * g * 0.35;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={sombra} strokeWidth={g + 6} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={g} strokeLinecap="round" />
      {[[x1, y1], [x2, y2]].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx + nx} cy={cy + ny} r={g * 0.75} fill={sombra} />
          <circle cx={cx - nx} cy={cy - ny} r={g * 0.75} fill={sombra} />
          <circle cx={cx + nx} cy={cy + ny} r={g * 0.68} fill={color} />
          <circle cx={cx - nx} cy={cy - ny} r={g * 0.68} fill={color} />
        </g>
      ))}
      <line x1={lerp(x1, x2, 0.2)} y1={lerp(y1, y2, 0.2) - g * 0.15} x2={lerp(x1, x2, 0.8)} y2={lerp(y1, y2, 0.8) - g * 0.15} stroke="#fff" strokeOpacity={0.35} strokeWidth={g * 0.18} strokeLinecap="round" />
    </g>
  );
};

/** Puntos de la pata trasera (fémur, tibia, metatarso y dedos) en coordenadas de la silueta (0..1000 x 0..500). */
const PATA = { cadera: [420, 215], rodilla: [480, 325], tobillo: [425, 420], base: [455, 470], dedos: [[520, 482], [505, 488], [480, 486]] } as const;

/** Los huesos que se conocen del Aratasaurus: la pata trasera derecha. */
const PataHuesos: React.FC<{ escala?: number; brillo?: number }> = ({ escala = 1, brillo = 0 }) => {
  const g = 26 / escala;
  const { cadera: c, rodilla: r, tobillo: t, base: b, dedos } = PATA;
  return (
    <g>
      {brillo > 0 && (
        <g opacity={brillo} filter="url(#brilloHueso)">
          <line x1={c[0]} y1={c[1]} x2={r[0]} y2={r[1]} stroke={ORO} strokeWidth={g * 2} strokeLinecap="round" />
          <line x1={r[0]} y1={r[1]} x2={t[0]} y2={t[1]} stroke={ORO} strokeWidth={g * 2} strokeLinecap="round" />
          <line x1={t[0]} y1={t[1]} x2={b[0]} y2={b[1]} stroke={ORO} strokeWidth={g * 2} strokeLinecap="round" />
        </g>
      )}
      <Hueso x1={c[0]} y1={c[1]} x2={r[0]} y2={r[1]} g={g} />
      <Hueso x1={r[0]} y1={r[1]} x2={t[0]} y2={t[1]} g={g * 0.85} />
      <Hueso x1={t[0]} y1={t[1]} x2={b[0]} y2={b[1]} g={g * 0.6} />
      {dedos.map(([x, y], i) => (
        <g key={i}>
          <Hueso x1={b[0]} y1={b[1]} x2={x} y2={y} g={g * 0.35} />
          <path d={`M ${x} ${y - 6} q 16 2 18 14 q -10 -4 -18 -4 z`} fill={HUESO} stroke={HUESO_OSC} strokeWidth={2} />
        </g>
      ))}
    </g>
  );
};

/** Silueta del dinosaurio (terópodo chico de dos patas) mirando a la derecha, en una caja de 1000 x 500. */
const CUERPO =
  "M 0 168 C 120 150 260 132 380 140 C 470 146 560 150 620 168 C 660 150 690 110 712 88 C 728 64 760 52 800 50 " +
  "C 840 48 880 52 912 66 C 932 76 940 88 930 96 C 912 100 890 98 870 102 C 880 110 884 118 870 122 C 840 126 800 122 770 124 " +
  "C 748 140 728 170 700 200 C 680 228 662 256 630 272 C 590 292 540 298 500 292 C 460 286 420 262 390 236 C 300 214 160 196 0 180 Z";
const Silueta: React.FC<{ relleno?: string; trazo?: string; punteado?: boolean; plumas?: boolean }> = ({ relleno = "#1a1410", trazo = "none", punteado, plumas }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {plumas &&
        Array.from({ length: 34 }, (_, i) => {
          const x = 60 + i * 20;
          const y = x < 620 ? 150 - (x / 620) * 10 + (x < 380 ? (380 - x) * 0.04 : 0) : 160 - (x - 620) * 0.9;
          if (x > 720) return null;
          const l = 18 + random(`pl${i}`) * 16;
          const mov = Math.sin(f / 9 + i) * 3;
          return <path key={i} d={`M ${x} ${y + 8} q ${-6 + mov} ${-l * 0.6} ${-14 + mov} ${-l}`} stroke={relleno === "none" ? trazo : relleno} strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.9} />;
        })}
      <path d={CUERPO} fill={relleno} stroke={trazo} strokeWidth={5} strokeDasharray={punteado ? "18 14" : undefined} strokeLinejoin="round" />
      {/* pata de atrás (la lejana) */}
      <path d="M 450 240 L 500 330 L 455 420 L 480 476" stroke={relleno === "none" ? trazo : "#0e0a08"} strokeWidth={relleno === "none" ? 5 : 36} strokeDasharray={punteado ? "18 14" : undefined} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* bracito */}
      <path d="M 650 250 L 690 290 L 712 296" stroke={relleno === "none" ? trazo : relleno} strokeWidth={relleno === "none" ? 5 : 16} strokeDasharray={punteado ? "12 10" : undefined} strokeLinecap="round" fill="none" />
      {relleno !== "none" && <circle cx={842} cy={74} r={7} fill={ORO} />}
      {relleno !== "none" && <path d="M 880 104 l 6 10 l 6 -9 l 6 9 l 6 -9" stroke="#fff" strokeWidth={3} fill="none" opacity={0.7} />}
    </g>
  );
};
/** Pata cercana con carne (para la silueta llena). */
const PataCarne: React.FC<{ color?: string }> = ({ color = "#1a1410" }) => {
  const { cadera: c, rodilla: r, tobillo: t, base: b, dedos } = PATA;
  return (
    <g stroke={color} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M ${c[0]} ${c[1]} L ${r[0]} ${r[1]}`} strokeWidth={70} />
      <path d={`M ${r[0]} ${r[1]} L ${t[0]} ${t[1]}`} strokeWidth={40} />
      <path d={`M ${t[0]} ${t[1]} L ${b[0]} ${b[1]}`} strokeWidth={24} />
      {dedos.map(([x, y], i) => <path key={i} d={`M ${b[0]} ${b[1]} L ${x} ${y}`} strokeWidth={12} />)}
    </g>
  );
};

/** Sello de goma que cae de golpe. */
export const Sello: React.FC<{ en: number; texto: React.ReactNode; x: number; y: number; rot?: number; color?: string; tam?: number; hasta?: number }> = ({ en, texto, x, y, rot = -8, color = MAGENTA, tam = 92, hasta }) => {
  const f = useAbs();
  const p = useEntrada(en, { damping: 10, stiffness: 300 });
  if (p === 0 || (hasta !== undefined && f >= s(hasta))) return null;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: Math.min(1, p * 2),
        fontFamily: TITULO, fontSize: tam, lineHeight: 1.05, color, border: `8px solid ${color}`, borderRadius: 16, padding: "10px 26px 6px",
        letterSpacing: 3, whiteSpace: "nowrap", textAlign: "center", background: "rgba(0,0,0,.45)", boxShadow: "0 12px 40px rgba(0,0,0,.55)",
        textShadow: "0 2px 10px rgba(0,0,0,.5)",
      }}
    >
      {texto}
    </div>
  );
};

/** Ficha de papel con texto a máquina de escribir que se va tipeando. */
export const Ficha: React.FC<{ en: number; lineas: string[]; x: number; y: number; ancho: number; rot?: number; hasta?: number; tam?: number }> = ({ en, lineas, x, y, ancho, rot = -2, hasta, tam = 44 }) => {
  const f = useAbs();
  const p = useEntrada(en, { damping: 14, stiffness: 180 });
  if (p === 0 || (hasta !== undefined && f >= s(hasta) + 8)) return null;
  const sale = hasta !== undefined ? interpolate(f, [s(hasta), s(hasta) + 8], [1, 0], clamp) : 1;
  const letras = Math.floor((f - s(en)) * 1.8);
  let resto = letras;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, width: ancho, transform: `rotate(${rot}deg) translateY(${(1 - p) * 60}px)`, opacity: Math.min(1, p * 1.5) * sale,
        background: PAPEL, borderRadius: 6, padding: "26px 34px", boxShadow: "0 24px 60px rgba(0,0,0,.7)", fontFamily: MAQUINA, fontSize: tam, color: "#2a2118", lineHeight: 1.3,
      }}
    >
      {lineas.map((l, i) => {
        const vis = l.slice(0, Math.max(0, resto));
        resto -= l.length;
        return (
          <div key={i} style={{ minHeight: tam * 1.3, fontSize: i === 0 ? tam * 0.62 : tam, letterSpacing: i === 0 ? 3 : 0, color: i === 0 ? "#8b1a1a" : undefined }}>
            {vis}
          </div>
        );
      })}
    </div>
  );
};

/** Chip con texto, entra con resorte y sale con fundido. */
export const Chip: React.FC<{ en: number; hasta?: number; x: number; y: number; children: React.ReactNode; fondo?: string; color?: string; tam?: number; rot?: number }> = ({ en, hasta, x, y, children, fondo = "rgba(10,12,18,.85)", color = "white", tam = 58, rot = 0 }) => {
  const f = useAbs();
  const p = useEntrada(en);
  if (p === 0) return null;
  const sale = hasta !== undefined ? interpolate(f, [s(hasta), s(hasta) + 8], [1, 0], clamp) : 1;
  if (sale <= 0) return null;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, transform: `translate(-50%, 0) rotate(${rot}deg) scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 1.5) * sale,
        fontFamily: TITULO, fontSize: tam, lineHeight: 1.1, color, background: fondo, borderRadius: 18, padding: "16px 30px 12px",
        border: "3px solid rgba(255,255,255,.18)", boxShadow: "0 16px 40px rgba(0,0,0,.55)", whiteSpace: "nowrap", letterSpacing: 1.5,
      }}
    >
      {children}
    </div>
  );
};

/** Marca grande (✓ o ✗) dibujada. */
export const Marca: React.FC<{ tipo: "si" | "no"; x: number; y: number; tam: number; p: number }> = ({ tipo, x, y, tam, p }) => {
  if (p <= 0) return null;
  const color = tipo === "si" ? VERDE : SANGRE;
  const d = tipo === "si" ? "M -40 0 L -12 30 L 44 -34" : "M -34 -34 L 34 34 M 34 -34 L -34 34";
  return (
    <g transform={`translate(${x}, ${y}) scale(${(tam / 100) * (1.4 - 0.4 * Math.min(1, p))})`}>
      <circle r={56} fill="rgba(0,0,0,.6)" stroke={color} strokeWidth={8} />
      <path d={d} stroke={color} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={200} strokeDashoffset={200 * (1 - Math.min(1, p))} />
    </g>
  );
};

/** Llamas que bailan (para el incendio del museo). */
export const Llamas: React.FC<{ x: number; y: number; ancho: number; alto: number; intensidad: number }> = ({ x, y, ancho, alto, intensidad }) => {
  const f = useCurrentFrame();
  if (intensidad <= 0) return null;
  const n = Math.round(ancho / 45);
  return (
    <g opacity={Math.min(1, intensidad)} filter="url(#blurLlama)">
      {Array.from({ length: n }, (_, i) => {
        const cx = x + (i + 0.5) * (ancho / n) + Math.sin(f / 5 + i) * 8;
        const h = alto * intensidad * (0.55 + 0.45 * random(`ll${i}`)) * (0.8 + 0.2 * Math.sin(f / 3 + i * 2));
        const w = (ancho / n) * 1.3;
        return (
          <g key={i}>
            <path d={`M ${cx - w / 2} ${y} Q ${cx - w * 0.3} ${y - h * 0.5} ${cx + Math.sin(f / 4 + i) * 14} ${y - h} Q ${cx + w * 0.3} ${y - h * 0.5} ${cx + w / 2} ${y} Z`} fill="#ff5a1f" opacity={0.85} />
            <path d={`M ${cx - w / 4} ${y} Q ${cx - w * 0.15} ${y - h * 0.3} ${cx} ${y - h * 0.6} Q ${cx + w * 0.15} ${y - h * 0.3} ${cx + w / 4} ${y} Z`} fill="#ffd166" opacity={0.9} />
          </g>
        );
      })}
    </g>
  );
};

/** Brasas que suben. */
export const Brasas: React.FC<{ intensidad: number; cantidad?: number }> = ({ intensidad, cantidad = 40 }) => {
  const f = useCurrentFrame();
  if (intensidad <= 0) return null;
  return (
    <AbsoluteFill>
      {Array.from({ length: cantidad }, (_, i) => {
        const v = 0.4 + random(`bv${i}`);
        const ciclo = (f * v * 0.012 + random(`bc${i}`)) % 1;
        const x = random(`bx${i}`) * 1080 + Math.sin(f / 9 + i) * 30;
        const y = 1920 - ciclo * 1900;
        const tam = 3 + random(`bt${i}`) * 6;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: tam, height: tam, borderRadius: tam, background: i % 3 ? "#ffb347" : "#ff5a1f", boxShadow: `0 0 ${tam * 3}px #ff7a1f`, opacity: intensidad * (1 - ciclo) }} />;
      })}
    </AbsoluteFill>
  );
};

export const Defs: React.FC = () => (
  <defs>
    <filter id="brilloHueso"><feGaussianBlur stdDeviation="14" /></filter>
    <filter id="blurLlama"><feGaussianBlur stdDeviation="3" /></filter>
    <filter id="blurSuave"><feGaussianBlur stdDeviation="8" /></filter>
    <filter id="blurHumo"><feGaussianBlur stdDeviation="30" /></filter>
    <radialGradient id="lente" cx="50%" cy="50%" r="50%">
      <stop offset="0" stopColor="#f2e4c4" />
      <stop offset="0.85" stopColor="#d8c39a" />
      <stop offset="1" stopColor="#8a7552" />
    </radialGradient>
    <radialGradient id="brilloRojo"><stop offset="0" stopColor="#ff3048" stopOpacity="0.9" /><stop offset="1" stopColor="#ff3048" stopOpacity="0" /></radialGradient>
    <radialGradient id="brilloOro"><stop offset="0" stopColor={ORO} stopOpacity="0.9" /><stop offset="1" stopColor={ORO} stopOpacity="0" /></radialGradient>
    <clipPath id="circuloMicro"><circle cx={540} cy={820} r={390} /></clipPath>
  </defs>
);

export const Lienzo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
    <Defs />
    {children}
  </svg>
);

// ---------------------------------------------------------------- 1. gancho
const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const at = useAt();
  // latido: el hueso late como un corazón
  const lat = Math.max(0, Math.sin(((f % 28) / 28) * Math.PI * 2)) ** 6;
  const corte = at(0.1, 1.2);
  const t1 = useEntrada(M.sangre - 0.05, { damping: 10, stiffness: 200 });
  const t2 = useEntrada(M["115"] - 0.05, { damping: 10, stiffness: 200 });
  return (
    <AbsoluteFill>
      <Fondo centro="#3a0710" borde="#060102" globulos={22} />
      <Escenario zoom={[1.08, 1]}>
        <Lienzo>
          <circle cx={540} cy={1000} r={330 + lat * 20} fill="url(#brilloRojo)" opacity={0.5 + lat * 0.4} />
          {/* corte del hueso: anillo de hueso con el canal lleno de glóbulos */}
          <g transform={`translate(540, 1000) scale(${0.6 + 0.4 * corte + lat * 0.03})`}>
            <circle r={300} fill={HUESO} stroke={HUESO_OSC} strokeWidth={14} />
            {Array.from({ length: 7 }, (_, i) => <circle key={i} r={290 - i * 22} fill="none" stroke={HUESO_OSC} strokeOpacity={0.35} strokeWidth={3} />)}
            <circle r={140} fill="#2a0508" stroke={HUESO_OSC} strokeWidth={8} />
            {Array.from({ length: 16 }, (_, i) => {
              const a = random(`ga${i}`) * Math.PI * 2;
              const rr = random(`gr${i}`) * 95;
              return <Globulo key={i} x={Math.cos(a) * rr + Math.sin(f / 15 + i) * 5} y={Math.sin(a) * rr} r={26} rot={i * 37 + f} color={SANGRE} />;
            })}
          </g>
        </Lienzo>
      </Escenario>
      <div style={{ position: "absolute", left: 0, top: 330, width: 1080, textAlign: "center", fontFamily: TITULO, color: "white" }}>
        <div style={{ fontSize: 150, lineHeight: 1, textShadow: contorno(6), transform: `scale(${2 - t1})`, opacity: Math.min(1, t1 * 2) }}>
          SANGRE DE
          <br />
          <span style={{ color: "#ff3b52" }}>DINOSAURIO</span>
        </div>
        <div style={{ marginTop: 20, display: "inline-block", fontSize: 64, letterSpacing: 2, background: ORO, color: "#111", borderRadius: 14, padding: "8px 26px 4px", boxShadow: "0 0 0 5px #000", transform: `scale(${t2})`, opacity: Math.min(1, t2 * 2) }}>
          115 MILLONES DE AÑOS
        </div>
      </div>
      <Sello en={M.real} hasta={ESC.mina.inicio} texto="ESTUDIO REAL · NOV 2026" x={540} y={1180} rot={-6} tam={70} color="#ffffff" />
      {abs < s(0.4) && <AbsoluteFill style={{ background: "#000", opacity: 1 - abs / s(0.4) }} />}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. la mina (2008)
const Mina: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const aparece = at(M.pata - 0.2, 0.8);
  const perdido = at(M.resto - 0.1, 0.8);
  const capas = ["#e9e2d3", "#cfc2a6", "#f1ece1", "#b8a88a", "#e4dccb", "#a99a7e", "#ece6d8", "#9c8c70"];
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.0, 1.08]} origen="50% 60%">
        <Lienzo>
          {/* cielo de la tarde y sol del noreste brasileño */}
          <rect width={1080} height={700} fill="#f6a35c" />
          <rect y={300} width={1080} height={400} fill="#f8c27a" />
          <circle cx={820} cy={420} r={110} fill="#fff1c9" opacity={0.9} />
          {/* bordes de la cantera en terrazas */}
          {capas.map((c, i) => {
            const y = 620 + i * 140;
            const sangria = i * 40;
            return <path key={i} d={`M 0 ${y} L ${120 + sangria} ${y} L ${170 + sangria} ${y + 40} L ${910 - sangria} ${y + 40} L ${960 - sangria} ${y} L 1080 ${y} L 1080 1920 L 0 1920 Z`} fill={c} />;
          })}
          {Array.from({ length: 60 }, (_, i) => (
            <line key={i} x1={random(`mx${i}`) * 1080} y1={680 + random(`my${i}`) * 1200} x2={random(`mx${i}`) * 1080 + 30 + random(`ml${i}`) * 60} y2={680 + random(`my${i}`) * 1200} stroke="#7d6e55" strokeOpacity={0.25} strokeWidth={3} />
          ))}
          {/* la pata, acostada en la roca */}
          <g transform="translate(540, 1000) rotate(-75) scale(1.9)" opacity={0.25 + 0.75 * aparece}>
            <g transform="translate(-465, -350)">
              <g opacity={aparece}><PataHuesos brillo={aparece * (0.6 + 0.4 * Math.sin(f / 6))} /></g>
            </g>
          </g>
          {/* polvo al descubrirla */}
          {Array.from({ length: 18 }, (_, i) => {
            const p = at(M.pata - 0.2 + i * 0.03, 1.6);
            if (p <= 0 || p >= 1) return null;
            return <circle key={i} cx={540 + (random(`px${i}`) - 0.5) * 600 * p} cy={1000 - p * 220 * random(`py${i}`)} r={20 + p * 40} fill="#f1e7d2" opacity={0.5 * (1 - p)} />;
          })}
          {/* el resto del cuerpo, perdido: silueta punteada que se borra */}
          {perdido > 0 && (
            <g transform="translate(-20, 760) scale(1.1)" opacity={perdido * (0.9 - 0.4 * at(M.mina, 0.8))}>
              <Silueta relleno="none" trazo={SANGRE_OSC} punteado />
              <text x={640} y={230} fontFamily={TITULO} fontSize={120} fill={SANGRE_OSC} textAnchor="middle">?</text>
            </g>
          )}
        </Lienzo>
      </Escenario>
      <Chip en={M["2008"] - 0.1} hasta={M.pata - 0.3} x={540} y={420} fondo="rgba(10,12,18,.85)" tam={96}>2008</Chip>
      <Chip en={M.yeso - 0.1} hasta={M.pata - 0.3} x={540} y={570} fondo={ORO} color="#111" tam={56}>⛏ MINA DE YESO · CEARÁ, BRASIL</Chip>
      <Chip en={M.solo} hasta={M.resto - 0.2} x={540} y={420} fondo={ORO} color="#111" tam={62}>SOLO LA PATA</Chip>
      <Sello en={M.mina - 0.1} texto="EL RESTO: PERDIDO" x={540} y={470} rot={-5} tam={84} color={SANGRE} />
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. el museo (2018)
const Museo: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const fuego = at(M.incendia - 0.15, 0.7) * (1 - 0.65 * at(M.salva - 0.2, 0.8));
  const salva = at(M.salva - 0.1, 0.6);
  const viaja = at(ESC.museo.inicio + 0.2, 1.4);
  const BASE = 1150;
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.0, 1.07]} origen="50% 55%">
        <Lienzo>
          <rect width={1080} height={1920} fill={fuego > 0 ? "#1b0c08" : "#0c1424"} />
          <rect width={1080} height={1920} fill="#ff6a1f" opacity={fuego * 0.25} />
          {/* humo */}
          {fuego > 0 && Array.from({ length: 8 }, (_, i) => <circle key={i} cx={150 + i * 110 + Math.sin(f / 20 + i) * 30} cy={600 - ((f * 1.5 + i * 60) % 300)} r={140} fill="#2a2420" opacity={0.6 * fuego} filter="url(#blurHumo)" />)}
          {/* palacio: tres pisos de ventanas en arco y frontón central */}
          <g>
            <rect x={60} y={BASE - 360} width={960} height={360} fill="#e7d9b4" />
            <rect x={380} y={BASE - 430} width={320} height={430} fill="#efe3c3" />
            <path d={`M 360 ${BASE - 430} L 540 ${BASE - 520} L 720 ${BASE - 430} Z`} fill="#efe3c3" stroke="#bfae86" strokeWidth={6} />
            <rect x={60} y={BASE - 372} width={960} height={14} fill="#bfae86" />
            {[0, 1, 2].map((piso) =>
              Array.from({ length: 13 }, (_, i) => {
                const x = 82 + i * 72;
                const y = BASE - 330 + piso * 112;
                const ilum = fuego > 0 ? 0.5 + 0.5 * random(`v${i}${piso}${Math.floor(f / 3)}`) : 0;
                return (
                  <g key={`${piso}-${i}`}>
                    <path d={`M ${x} ${y + 80} L ${x} ${y + 22} A 18 18 0 0 1 ${x + 36} ${y + 22} L ${x + 36} ${y + 80} Z`} fill={fuego > 0 ? `rgba(255,${120 + ilum * 80},40,${0.5 + ilum * 0.5})` : "#2b3a55"} />
                  </g>
                );
              }),
            )}
            <rect x={40} y={BASE} width={1000} height={20} fill="#9c8c6a" />
          </g>
          <Llamas x={60} y={BASE - 340} ancho={960} alto={420} intensidad={fuego} />
          <Llamas x={380} y={BASE - 440} ancho={320} alto={300} intensidad={fuego * 0.9} />
          {/* la caja con la pata, que se salva */}
          <g transform={`translate(${lerp(1300, 540, viaja)}, ${1080 + 200 * salva}) scale(${1 + 0.3 * salva})`}>
            {salva > 0 && <circle r={260} fill="url(#brilloOro)" opacity={salva * (0.7 + 0.3 * Math.sin(f / 5))} />}
            <rect x={-170} y={-90} width={340} height={180} rx={10} fill="#8b5a2b" stroke="#5c3a1a" strokeWidth={8} />
            <line x1={-170} y1={-30} x2={170} y2={-30} stroke="#5c3a1a" strokeWidth={5} />
            <line x1={-170} y1={30} x2={170} y2={30} stroke="#5c3a1a" strokeWidth={5} />
            <g transform="translate(0, -150) rotate(-80) scale(0.95)"><g transform="translate(-465, -350)"><PataHuesos brillo={salva} /></g></g>
          </g>
        </Lienzo>
      </Escenario>
      <Brasas intensidad={fuego} />
      <Chip en={M.museo - 0.1} hasta={M["2018"] - 0.3} x={540} y={400} tam={58}>🏛 MUSEO NACIONAL · RÍO DE JANEIRO</Chip>
      <Chip en={M["2018"] - 0.1} hasta={M.salva - 0.3} x={540} y={400} fondo={SANGRE} tam={64}>🔥 2 DE SEPTIEMBRE DE 2018</Chip>
      <Sello en={M.salva} texto="SE SALVÓ" x={540} y={470} rot={-6} tam={110} color={ORO} />
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. el nombre
const Nombre: React.FC = () => {
  const at = useAt();
  const nom = useEntrada(M.aratasaurus - 0.1, { damping: 11, stiffness: 180 });
  const piezas: [string, string, string, number][] = [
    ["ARA", "NACIDO", "tupí", M.nacido - 0.15],
    ["ATÁ", "DEL FUEGO", "tupí", M.nacido + 0.35],
    ["SAURUS", "LAGARTO", "griego", M.nacido + 0.85],
  ];
  const museo = at(M.museu2 - 0.1, 0.4);
  return (
    <AbsoluteFill>
      <Fondo centro="#3b1406" borde="#080302" globulos={0} />
      <Brasas intensidad={0.8} cantidad={50} />
      <div style={{ position: "absolute", left: 0, top: 340, width: 1080, textAlign: "center", fontFamily: TITULO, color: "white" }}>
        <div style={{ fontSize: 42, letterSpacing: 4, color: ORO, opacity: nom }}>2020 · NUEVA ESPECIE</div>
        <div style={{ fontSize: 128, lineHeight: 1.05, textShadow: contorno(6), transform: `scale(${1.6 - 0.6 * nom})`, opacity: Math.min(1, nom * 2) }}>
          ARATASAURUS
          <br />
          <span style={{ fontSize: 98, color: museo > 0.5 ? ORO : "white" }}>MUSEUNACIONALI</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 90, top: 730, width: 900, display: "flex", flexDirection: "column", gap: 22 }}>
        {piezas.map(([raiz, sig, lengua, en], i) => {
          const p = at(en, 0.35);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, opacity: p, transform: `translateX(${(1 - p) * -80}px)`, fontFamily: TITULO }}>
              <div style={{ width: 300, textAlign: "right", fontSize: 84, color: ORO, textShadow: contorno(4) }}>{raiz}</div>
              <div style={{ fontSize: 70, color: "white" }}>=</div>
              <div style={{ fontSize: 78, color: "white", textShadow: contorno(4) }}>{sig}</div>
              <div style={{ fontFamily: MANO, fontSize: 52, color: "#ffd9a0", marginLeft: 6 }}>({lengua})</div>
            </div>
          );
        })}
      </div>
      <Chip en={M.museu2 - 0.1} x={540} y={1130} fondo={ORO} color="#111" tam={56}>MUSEUNACIONALI = POR EL MUSEO NACIONAL</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. quién era
const Animal: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const entra = at(ESC.animal.inicio, 0.8);
  const regla = at(M.metros - 0.2, 0.8);
  const paso = Math.sin(f / 7) * 4;
  return (
    <AbsoluteFill>
      <Fondo centro="#24301f" borde="#070a06" globulos={0} />
      <Escenario zoom={[1.0, 1.05]}>
        <Lienzo>
          <rect y={1180} width={1080} height={740} fill="#1a1510" />
          <g transform={`translate(${lerp(-700, 40, entra)}, ${700 + paso}) scale(1)`}>
            <Silueta relleno="#5a4a36" plumas />
            <PataCarne color="#5a4a36" />
            <g opacity={0.95}><PataHuesos brillo={0.4 + 0.3 * Math.sin(f / 8)} /></g>
          </g>
          {/* regla de 3 metros */}
          {regla > 0 && (
            <g opacity={regla}>
              <line x1={40} y1={1240} x2={40 + 940 * regla} y2={1240} stroke={ORO} strokeWidth={8} />
              <line x1={40} y1={1220} x2={40} y2={1260} stroke={ORO} strokeWidth={8} />
              <line x1={40 + 940 * regla} y1={1220} x2={40 + 940 * regla} y2={1260} stroke={ORO} strokeWidth={8} />
            </g>
          )}
        </Lienzo>
      </Escenario>
      <Chip en={M.carnívoro - 0.1} x={300} y={400} fondo={SANGRE} tam={56}>🍖 CARNÍVORO</Chip>
      <Chip en={M.patas - 0.1} x={780} y={400} tam={56}>2 PATAS</Chip>
      <Chip en={M.metros - 0.1} x={540} y={640} fondo={ORO} color="#111" tam={56}>≈ 3 METROS · ≈ 34 KILOS</Chip>
      <Chip en={M.joven - 0.1} x={540} y={530} fondo="rgba(10,12,18,.85)" tam={56}>JOVEN · ≈ 4 AÑOS</Chip>
      <Chip en={ESC.animal.inicio + 0.6} hasta={M.metros - 0.3} x={540} y={640} fondo="rgba(234,220,188,.92)" color="#2a2118" tam={40}>EN DORADO: LOS HUESOS QUE EXISTEN</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. el estudio
const Estudio: React.FC = () => {
  const at = useAt();
  return (
    <AbsoluteFill>
      <Fondo centro="#3a0710" borde="#060102" globulos={18} />
      <Ficha en={ESC.estudio.inicio + 0.3} x={110} y={360} ancho={860} rot={-2} tam={54} lineas={["REVISTA PNAS · NOVIEMBRE 2026", "Huesos de la pata", "del Aratasaurus", "Australia + Brasil"]} />
      <Lienzo>
        {[0, 1, 2, 3, 4].map((i) => {
          const p = at(M.cinco - 0.1 + i * 0.12, 0.3);
          return (
            <g key={i} transform={`translate(${220 + i * 160}, 1060) scale(${p})`}>
              <circle r={62} fill={SANGRE} stroke="#000" strokeWidth={6} />
              <text y={26} textAnchor="middle" fontFamily={TITULO} fontSize={76} fill="white">{i + 1}</text>
            </g>
          );
        })}
      </Lienzo>
      <Chip en={M.cinco - 0.2} x={540} y={1160} fondo={ORO} color="#111" tam={60}>5 PASOS</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

/** Barra de pasos (1 a 5) que se ve en las escenas del estudio. */
const BarraPasos: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ position: "absolute", left: 0, top: 300, width: 1080, display: "flex", justifyContent: "center", gap: 18 }}>
    {[1, 2, 3, 4, 5].map((i) => (
      <div key={i} style={{ width: i === n ? 140 : 70, height: 18, borderRadius: 9, background: i < n ? "rgba(255,255,255,.75)" : i === n ? SANGRE : "rgba(255,255,255,.2)", boxShadow: "0 0 0 3px #000" }} />
    ))}
  </div>
);

// ---------------------------------------------------------------- 7. paso 1: cortar
export const Microscopio: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`}>
    <rect x={-130} y={170} width={260} height={40} rx={12} fill="#2c3440" />
    <path d="M 60 170 C 120 100 120 -40 40 -110" stroke="#2c3440" strokeWidth={46} fill="none" strokeLinecap="round" />
    <rect x={-110} y={60} width={200} height={22} rx={6} fill="#4a5566" />
    <g transform="rotate(-20)"><rect x={-60} y={-210} width={56} height={200} rx={10} fill="#d8dde6" stroke="#2c3440" strokeWidth={6} /><rect x={-70} y={-230} width={76} height={34} rx={8} fill="#2c3440" /></g>
  </g>
);

const Paso1: React.FC = () => {
  const at = useAt();
  const sierra = at(M.cortan - 0.1, 0.9);
  const lamina = at(M.láminas - 0.1, 0.9);
  const micro = at(M.microscopio - 0.3, 0.7);
  return (
    <AbsoluteFill>
      <Fondo centro="#1b2433" borde="#05070b" globulos={0} />
      <Escenario>
        <Lienzo>
          {/* el fémur acostado */}
          <g opacity={1 - micro * 0.6}>
            <Hueso x1={150} y1={800} x2={930} y2={800} g={120} />
            {/* línea del corte */}
            <line x1={560} y1={640} x2={560} y2={640 + 320 * sierra} stroke="#7de3ff" strokeWidth={8} opacity={sierra < 1 ? 1 : 0.4} />
            {sierra > 0 && sierra < 1 && <circle cx={560} cy={640 + 320 * sierra} r={20} fill="#7de3ff" filter="url(#blurSuave)" />}
          </g>
          {/* la lámina finita que sale */}
          {lamina > 0 && (
            <g transform={`translate(${lerp(560, 540, micro)}, ${lerp(800 + 240 * lamina, 760, micro)}) scale(${lerp(1, 0.55, micro)})`}>
              <rect x={-170} y={-70} width={340} height={140} rx={8} fill="#cfe9f5" opacity={0.75} stroke="#7de3ff" strokeWidth={4} />
              <ellipse rx={120} ry={56} fill={HUESO} opacity={0.85} />
              <ellipse rx={44} ry={22} fill="#5a3a2a" opacity={0.85} />
            </g>
          )}
          {micro > 0 && <g opacity={micro}><Microscopio x={540} y={720} k={1.3} /></g>}
        </Lienzo>
      </Escenario>
      <Chip en={M.láminas} hasta={M.microscopio - 0.3} x={540} y={420} fondo={ORO} color="#111" tam={54}>MÁS FINAS QUE UN PELO</Chip>
      <BarraPasos n={1} />
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. paso 2: canales y bolitas
/** Vista al microscopio: hueso con osteonas (anillos) y canales en el centro. */
const CANALES = [
  [400, 640], [700, 700], [520, 900], [330, 1010], [760, 1000], [560, 1120],
] as const;
const VistaMicro: React.FC<{ rojo: number; bolitas: number; brillo?: number; zoom?: number; grises?: number }> = ({ rojo, bolitas, brillo = 0, zoom = 1, grises = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <circle cx={540} cy={820} r={410} fill="#111" />
      <g clipPath="url(#circuloMicro)">
        <g transform={`translate(540, 820) scale(${zoom}) translate(-540, -820)`}>
          <rect x={100} y={380} width={880} height={880} fill="url(#lente)" />
          {CANALES.map(([x, y], i) => (
            <g key={i}>
              {Array.from({ length: 6 }, (_, k) => <circle key={k} cx={x} cy={y} r={60 + k * 20} fill="none" stroke="#9c845c" strokeOpacity={0.45} strokeWidth={4} />)}
              <circle cx={x} cy={y} r={52} fill="#3a2418" />
              <circle cx={x} cy={y} r={52} fill={SANGRE} opacity={rojo * (0.5 + 0.2 * Math.sin(f / 6 + i))} />
              {Array.from({ length: 7 }, (_, k) => {
                const p = Math.min(1, Math.max(0, bolitas * 9 - (i + k * 0.4)));
                if (p <= 0) return null;
                const a = (k / 7) * Math.PI * 2 + i;
                const rr = k === 0 ? 0 : 30;
                return <Globulo key={k} x={x + Math.cos(a) * rr} y={y + Math.sin(a) * rr} r={15 * p} rot={i * 50 + k * 30} color={grises > 0 ? "#8a3a3a" : "#c2414c"} aplanado={0.86} />;
              })}
              {brillo > 0 && <circle cx={x} cy={y} r={70} fill="url(#brilloRojo)" opacity={brillo * (0.6 + 0.4 * Math.sin(f / 4 + i))} />}
            </g>
          ))}
        </g>
      </g>
      <circle cx={540} cy={820} r={392} fill="none" stroke="#2c3440" strokeWidth={22} />
      <circle cx={540} cy={820} r={404} fill="none" stroke="#000" strokeWidth={6} />
    </g>
  );
};

const Paso2: React.FC = () => {
  const at = useAt();
  const abre = at(ESC.paso2.inicio + 0.1, 0.7);
  const rojo = at(M.pasaba - 0.1, 0.6) * (1 - at(M.vivo + 0.6, 0.6));
  const bolitas = at(M.muchísimas - 0.1, 1.5);
  const zoom = 1 + 0.9 * at(M.tamaño - 0.4, 1.0);
  return (
    <AbsoluteFill>
      <Fondo centro="#141c28" borde="#030406" globulos={0} />
      <Escenario zoom={[1, 1.02]}>
        <Lienzo>
          <g transform={`translate(540, 820) scale(${abre}) translate(-540, -820)`}>
            <VistaMicro rojo={rojo} bolitas={bolitas} zoom={zoom} />
          </g>
        </Lienzo>
      </Escenario>
      <Chip en={M.canales} hasta={M.muchísimas - 0.3} x={540} y={1170} tam={52}>CANALES = DONDE IBAN LOS VASOS SANGUÍNEOS</Chip>
      <Chip en={M.tamaño - 0.1} x={540} y={1170} fondo={ORO} color="#111" tam={56}>≈ 0,02 MM CADA UNA</Chip>
      <BarraPasos n={2} />
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9. paso 3: el hemo
/** Molécula de hemo simplificada: anillo de cuatro pentágonos con el hierro en el centro. */
export const Hemo: React.FC<{ x: number; y: number; k: number; hierro: number; oxigeno: number; trazo: number }> = ({ x, y, k, hierro, oxigeno, trazo }) => {
  const f = useCurrentFrame();
  const pent = (cx: number, cy: number, rot: number) => {
    const pts = Array.from({ length: 5 }, (_, i) => {
      const a = rot + (i / 5) * Math.PI * 2;
      return `${cx + Math.cos(a) * 52},${cy + Math.sin(a) * 52}`;
    });
    return `M ${pts.join(" L ")} Z`;
  };
  const piezas = [0, 1, 2, 3].map((i) => {
    const a = (i / 4) * Math.PI * 2 - Math.PI / 4;
    return { cx: Math.cos(a) * 150, cy: Math.sin(a) * 150, a };
  });
  return (
    <g transform={`translate(${x}, ${y}) scale(${k}) rotate(${f * 0.15})`}>
      <g stroke="#ffd9de" strokeWidth={8} fill="none" strokeLinejoin="round" strokeDasharray={1400} strokeDashoffset={1400 * (1 - trazo)}>
        {piezas.map((p, i) => <path key={i} d={pent(p.cx, p.cy, p.a + Math.PI)} />)}
        {piezas.map((p, i) => {
          const q = piezas[(i + 1) % 4];
          return <path key={`b${i}`} d={`M ${p.cx} ${p.cy} Q ${(p.cx + q.cx) * 0.9} ${(p.cy + q.cy) * 0.9} ${q.cx} ${q.cy}`} />;
        })}
        {piezas.map((p, i) => <line key={`n${i}`} x1={p.cx * 0.62} y1={p.cy * 0.62} x2={0} y2={0} strokeDasharray="10 8" />)}
      </g>
      {piezas.map((p, i) => <text key={`t${i}`} x={p.cx * 0.62} y={p.cy * 0.62 + 12} textAnchor="middle" fontFamily={TITULO} fontSize={34} fill="#9fd3ff" opacity={trazo}>N</text>)}
      <circle r={70} fill="url(#brilloOro)" opacity={hierro} />
      <circle r={44 * Math.max(0.2, hierro)} fill="#c76b2a" stroke="#000" strokeWidth={5} opacity={Math.max(trazo, hierro)} />
      <text y={16} textAnchor="middle" fontFamily={TITULO} fontSize={46} fill="white" opacity={hierro}>Fe</text>
      {oxigeno > 0 && (
        <g transform={`translate(0, ${-lerp(380, 78, oxigeno)})`} opacity={Math.min(1, oxigeno * 2)}>
          <circle cx={-26} r={30} fill="#3fa9f5" stroke="#000" strokeWidth={4} />
          <circle cx={26} r={30} fill="#3fa9f5" stroke="#000" strokeWidth={4} />
          <text x={0} y={12} textAnchor="middle" fontFamily={TITULO} fontSize={32} fill="white">O2</text>
        </g>
      )}
    </g>
  );
};

const Paso3: React.FC = () => {
  const at = useAt();
  const busca = at(M.química - 0.2, 0.6);
  const sale = at(M.hemo - 0.3, 0.6);
  const trazo = at(M.hemo - 0.1, 1.0);
  const hierro = at(M.hierro - 0.1, 0.5);
  const oxi = at(M.oxígeno - 0.2, 0.8);
  return (
    <AbsoluteFill>
      <Fondo centro="#2b0710" borde="#050102" globulos={10} />
      <Escenario>
        <Lienzo>
          {/* la bolita, que se agranda y se abre para mostrar lo que tiene adentro */}
          <g opacity={1 - sale * 0.85}>
            <Globulo x={540} y={820} r={lerp(130, 360, sale)} color="#b33a45" aplanado={0.86} />
            {busca > 0 && <circle cx={540} cy={820} r={lerp(60, 400, busca)} fill="none" stroke="#7de3ff" strokeWidth={6} opacity={1 - busca} />}
          </g>
          <Hemo x={540} y={820} k={lerp(0.4, 1.35, sale)} hierro={hierro} oxigeno={oxi} trazo={trazo} />
        </Lienzo>
      </Escenario>
      <Chip en={M.hemo - 0.05} x={540} y={420} fondo={SANGRE} tam={84}>HEMO</Chip>
      <Chip en={M.hierro - 0.05} x={290} y={1150} fondo="#c76b2a" tam={52}>Fe = HIERRO</Chip>
      <Chip en={M.oxígeno - 0.05} x={790} y={1150} fondo="#1d6fb0" tam={52}>LLEVA OXÍGENO</Chip>
      <BarraPasos n={3} />
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10. paso 4: la trampa
const Paso4: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const capa = at(M.microbios - 0.2, 0.6);
  const compara = at(M.comparan - 0.2, 0.7);
  const verde = at(M.pigmentos - 0.1, 0.8);
  const rojo = at(M.hemo4 - 0.1, 0.8);
  const ALT = 1120;
  return (
    <AbsoluteFill>
      <Fondo centro="#14211a" borde="#030604" globulos={0} />
      <Escenario>
        <Lienzo>
          {/* antes de comparar: hueso acostado sobre la capa de microbios */}
          <g opacity={1 - compara}>
            <rect x={0} y={900} width={1080} height={1020} fill="#3b3226" />
            <rect x={0} y={880} width={1080} height={60 * capa + 2} fill="#2f8a4a" />
            {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={random(`mb${i}`) * 1080} cy={890 + random(`mby${i}`) * 50} r={6 + random(`mbr${i}`) * 8} fill="#6be28a" opacity={capa * (0.4 + 0.3 * Math.sin(f / 7 + i))} />)}
            <Hueso x1={180} y1={820} x2={900} y2={820} g={100} />
          </g>
          {/* comparación: dos frascos */}
          {compara > 0 && (
            <g opacity={compara}>
              {[
                { x: 290, color: "#2fbf5a", nivel: verde, titulo: "MICROBIOS" },
                { x: 790, color: SANGRE, nivel: rojo, titulo: "HUESO" },
              ].map((fr, i) => (
                <g key={i}>
                  <rect x={fr.x - 150} y={560} width={300} height={560} rx={40} fill="rgba(255,255,255,.08)" stroke="#dfe7ee" strokeWidth={8} />
                  <rect x={fr.x - 140} y={ALT - 10 - 480 * fr.nivel} width={280} height={480 * fr.nivel} rx={30} fill={fr.color} opacity={0.85} />
                  {Array.from({ length: 10 }, (_, k) => (
                    <circle key={k} cx={fr.x - 100 + random(`bu${i}${k}`) * 200} cy={ALT - 30 - ((f * (1 + random(`bv${i}${k}`)) * 4 + k * 47) % Math.max(1, 460 * fr.nivel))} r={6} fill="#fff" opacity={0.35 * fr.nivel} />
                  ))}
                  <text x={fr.x} y={530} textAnchor="middle" fontFamily={TITULO} fontSize={60} fill="white" stroke="#000" strokeWidth={8} paintOrder="stroke">{fr.titulo}</text>
                </g>
              ))}
            </g>
          )}
        </Lienzo>
      </Escenario>
      <Chip en={M.microbios - 0.1} hasta={M.comparan - 0.3} x={540} y={980} fondo="#2f8a4a" tam={52}>CAPA DE MICROBIOS</Chip>
      <Sello en={M.trampa - 0.05} hasta={M.comparan - 0.3} texto="¿CONTAMINACIÓN?" x={540} y={520} rot={-5} tam={84} color={ORO} />
      <Chip en={M.fotosíntesis - 0.1} x={290} y={1150} fondo="#2f8a4a" tam={38}>🌿 PIGMENTOS DE FOTOSÍNTESIS</Chip>
      <Chip en={M.hemo4 - 0.05} x={790} y={1150} fondo={SANGRE} tam={48}>🩸 HEMO</Chip>
      <BarraPasos n={4} />
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 11. paso 5: cómo duró tanto
const Paso5: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const tapa = at(M.rápido - 0.3, 1.0);
  const sinO2 = at(M.sin - 0.1, 0.4);
  const piedra = at(M.convirtiendo - 0.1, 1.6);
  const molde = at(M.molde - 0.1, 0.6);
  const abre = at(M.guardada - 0.2, 0.8);
  return (
    <AbsoluteFill>
      <Fondo centro="#1f1a14" borde="#050403" globulos={0} />
      <Escenario>
        <Lienzo>
          {/* capas de barro que tapan rápido */}
          {Array.from({ length: 5 }, (_, i) => {
            const p = Math.min(1, Math.max(0, tapa * 5 - i));
            return <rect key={i} x={0} y={lerp(-300, 1240 - i * 90, Easing.out(Easing.cubic)(p))} width={1080} height={92} fill={["#6b5a44", "#7d6a50", "#5d4e3b", "#8a775a", "#6f5d45"][i]} opacity={p > 0 ? 1 : 0} />;
          })}
          {/* el glóbulo que se vuelve piedra */}
          <g transform={`translate(540, 830) scale(${1 + 0.04 * Math.sin(f / 10)})`}>
            <Globulo x={0} y={0} r={240} color={SANGRE} aplanado={0.86} opacidad={1 - piedra * 0.15} />
            {/* cascarón de mineral que crece desde el borde */}
            <ellipse rx={240} ry={206} fill="none" stroke={PIEDRA} strokeWidth={lerp(0, 150, piedra)} opacity={0.95 * (1 - abre * 0.55)} />
            {piedra > 0.2 && Array.from({ length: 26 }, (_, i) => {
              const a = (i / 26) * Math.PI * 2;
              return <circle key={i} cx={Math.cos(a) * 190} cy={Math.sin(a) * 160} r={8 + random(`cr${i}`) * 12} fill="#6e6a66" opacity={(piedra - 0.2) * (1 - abre * 0.6)} />;
            })}
            {/* adentro, la química guardada */}
            {abre > 0 && <g opacity={abre}><circle r={150} fill="url(#brilloRojo)" /><text y={22} textAnchor="middle" fontFamily={TITULO} fontSize={64} fill="white" stroke="#000" strokeWidth={8} paintOrder="stroke">HEMO</text></g>}
          </g>
          {/* O₂ tachado */}
          {sinO2 > 0 && (
            <g transform="translate(840, 600)" opacity={sinO2 * (1 - piedra * 0.6)}>
              <circle r={80} fill="#1d6fb0" stroke="#000" strokeWidth={6} />
              <text y={24} textAnchor="middle" fontFamily={TITULO} fontSize={72} fill="white">O2</text>
              <line x1={-80} y1={-80} x2={80} y2={80} stroke={SANGRE} strokeWidth={18} strokeLinecap="round" strokeDasharray={240} strokeDashoffset={240 * (1 - sinO2)} />
            </g>
          )}
        </Lienzo>
      </Escenario>
      <Chip en={M.rápido - 0.1} hasta={M.convirtiendo - 0.2} x={360} y={420} tam={54}>⏱ ENTERRADO RÁPIDO</Chip>
      <Chip en={M.mineral - 0.1} x={540} y={1150} fondo={PIEDRA} tam={46}>MINERAL: ÓXIDO DE MANGANESO</Chip>
      <Sello en={M.molde} texto="MOLDE DE PIEDRA" x={540} y={470} rot={-5} tam={88} color={ORO} />
      <BarraPasos n={5} />
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 12. lo que no es
const Aclaracion: React.FC = () => {
  const at = useAt();
  const f = useCurrentFrame();
  const gota = at(M.líquida - 0.2, 0.4);
  const xl = at(M.líquida + 0.2, 0.4);
  const adn = at(M.adn - 0.2, 0.4);
  const xa = at(M.adn + 0.2, 0.4);
  return (
    <AbsoluteFill>
      <Fondo centro="#2a0a0e" borde="#050102" globulos={8} />
      <Escenario>
        <Lienzo>
          {/* gota de sangre */}
          <g transform={`translate(300, 820) scale(${gota})`}>
            <path d="M 0 -170 C 60 -80 120 -10 120 60 C 120 130 66 180 0 180 C -66 180 -120 130 -120 60 C -120 -10 -60 -80 0 -170 Z" fill={SANGRE} stroke="#000" strokeWidth={8} />
            <ellipse cx={-48} cy={40} rx={20} ry={40} fill="#fff" opacity={0.3} />
          </g>
          <Marca tipo="no" x={300} y={820} tam={150} p={xl} />
          {/* doble hélice */}
          <g transform={`translate(780, 820) scale(${adn})`}>
            {Array.from({ length: 13 }, (_, i) => {
              const y = -180 + i * 30;
              const a = Math.sin(i * 0.6 + f / 10) * 80;
              return (
                <g key={i}>
                  <line x1={-a} y1={y} x2={a} y2={y} stroke="#9fd3ff" strokeWidth={6} opacity={0.6} />
                  <circle cx={-a} cy={y} r={12} fill="#3fa9f5" stroke="#000" strokeWidth={3} />
                  <circle cx={a} cy={y} r={12} fill="#a77bff" stroke="#000" strokeWidth={3} />
                </g>
              );
            })}
          </g>
          <Marca tipo="no" x={780} y={820} tam={150} p={xa} />
        </Lienzo>
      </Escenario>
      <Chip en={M.líquida + 0.1} x={300} y={1060} fondo={SANGRE} tam={50}>NO ES SANGRE LÍQUIDA</Chip>
      <Chip en={M.adn + 0.1} x={780} y={1060} tam={50}>NO HAY ADN</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 13. las dudas
const Dudas: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const comp = at(M.aves - 0.2, 0.6);
  const nuc = at(M.núcleo - 0.1, 0.5);
  const estas = at(M.estas - 0.1, 0.5);
  const acepta = at(M.acepta - 0.2, 0.5);
  const ficha = f < s(M.aves - 0.3 - ESC.dudas.inicio) + 8;
  return (
    <AbsoluteFill>
      <Fondo centro="#1c1a2e" borde="#040309" globulos={0} />
      {ficha && <Ficha en={M.schweitzer - 0.2} hasta={M.aves - 0.3} x={110} y={420} ancho={860} rot={-2} tam={52} lineas={["OPINIÓN EXTERNA · NO PARTICIPÓ", "Mary Schweitzer", "Paleontóloga, EE.UU.", "\"Son muy chicas\""]} />}
      <Lienzo>
        <g opacity={comp * (1 - acepta * 0.75)}>
          {/* glóbulo de ave: ovalado y con núcleo */}
          <g transform="translate(290, 820)">
            <ellipse rx={170} ry={110} fill="#c2414c" stroke="#000" strokeWidth={6} />
            <ellipse rx={58} ry={40} fill="#6a1a3a" opacity={0.3 + 0.7 * nuc} />
            {nuc > 0 && <circle r={90} fill="none" stroke={ORO} strokeWidth={6} strokeDasharray="14 10" opacity={nuc} transform={`rotate(${f * 2})`} />}
            <text y={-150} textAnchor="middle" fontFamily={TITULO} fontSize={50} fill="white" stroke="#000" strokeWidth={8} paintOrder="stroke">AVE DE HOY</text>
          </g>
          {/* lo hallado: más chico, sin núcleo */}
          <g transform="translate(790, 820)">
            <ellipse rx={100} ry={86} fill="#a04048" stroke="#000" strokeWidth={6} />
            <ellipse rx={50} ry={42} fill="#000" opacity={0.25} />
            <text y={-150} textAnchor="middle" fontFamily={TITULO} fontSize={50} fill="white" stroke="#000" strokeWidth={8} paintOrder="stroke">LO HALLADO</text>
          </g>
          <Marca tipo="no" x={880} y={920} tam={80} p={estas} />
        </g>
        {acepta > 0 && (
          <g opacity={acepta}>
            <Marca tipo="si" x={300} y={720} tam={110} p={at(M.hemo22 - 0.1, 0.4)} />
            <Marca tipo="si" x={780} y={720} tam={110} p={at(M.colágeno - 0.1, 0.4)} />
          </g>
        )}
      </Lienzo>
      <Chip en={M.núcleo} hasta={M.acepta - 0.3} x={290} y={1000} fondo={ORO} color="#111" tam={44}>CON NÚCLEO (BULTITO)</Chip>
      <Chip en={M.estas} hasta={M.acepta - 0.3} x={790} y={1000} fondo={SANGRE} tam={44}>SIN NÚCLEO · MÁS CHICA</Chip>
      <Chip en={M.hemo22 - 0.05} x={300} y={850} fondo={VERDE} color="#06210f" tam={56}>HEMO</Chip>
      <Chip en={M.colágeno - 0.05} x={780} y={850} fondo={VERDE} color="#06210f" tam={56}>COLÁGENO</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 14. en resumen
const Balance: React.FC = () => {
  const at = useAt();
  const a = at(M.seguro - 0.2, 0.5);
  const b = at(M.discute - 1.4, 0.5);
  const fila = (p: number, color: string, tit: string, txt: string, icono: string) => (
    <div style={{ opacity: p, transform: `translateX(${(1 - p) * 100}px)`, background: "rgba(14,20,30,.82)", borderLeft: `14px solid ${color}`, borderRadius: 26, padding: "26px 34px", fontFamily: TITULO, color: "white", boxShadow: "0 16px 40px rgba(0,0,0,.6)" }}>
      <div style={{ fontSize: 40, letterSpacing: 3, color }}>{icono} {tit}</div>
      <div style={{ fontSize: 70, lineHeight: 1.1, marginTop: 6 }}>{txt}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Fondo centro="#2b0a10" borde="#050102" globulos={14} />
      <div style={{ position: "absolute", left: 80, top: 420, width: 920, display: "flex", flexDirection: "column", gap: 40 }}>
        {fila(a, VERDE, "SEGURO", "QUEDÓ QUÍMICA DE LA SANGRE", "✓")}
        {fila(b, ORO, "EN DISCUSIÓN", "¿SON GLÓBULOS ROJOS DE VERDAD?", "?")}
      </div>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 15. final
const Final: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const items: [string, number][] = [["⛏ UNA MINA", M.mina24], ["🔥 UN INCENDIO", M.incendio], ["⏳ 115 MILLONES DE AÑOS", M["115b"]]];
  const oscuro = interpolate(f, [s(LT.finVoz - ESC.final.inicio), s(LT.finVoz - ESC.final.inicio + 0.5)], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Fondo centro="#3a0710" borde="#060102" globulos={20} />
      <Escenario zoom={[1.0, 1.1]}>
        <Lienzo>
          <rect y={1180} width={1080} height={740} fill="#120a08" />
          <g transform="translate(110, 760) scale(0.86)">
            <circle cx={500} cy={250} r={420} fill="url(#brilloRojo)" opacity={0.35 + 0.1 * Math.sin(f / 8)} />
            <Silueta relleno="#3a1a14" plumas />
            <PataCarne color="#3a1a14" />
            <PataHuesos brillo={0.6 + 0.3 * Math.sin(f / 6)} />
          </g>
        </Lienzo>
      </Escenario>
      <div style={{ position: "absolute", left: 0, top: 380, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: 1 - oscuro }}>
        {items.map(([t, en], i) => {
          const p = at(en - 0.1, 0.4);
          return <div key={i} style={{ fontFamily: TITULO, fontSize: 62, color: "white", background: "rgba(10,12,18,.85)", borderRadius: 16, padding: "10px 28px 6px", boxShadow: "0 0 0 4px #000", opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>{t} <span style={{ color: VERDE }}>✓</span></div>;
        })}
      </div>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- subtítulos
type Palabra = { texto: string; inicio: number; fin: number; finFrase?: boolean };
const GOLPES: { palabras: Palabra[]; inicio: number; fin: number }[] = [];
{
  let actual: Palabra[] = [];
  const cerrar = () => {
    if (actual.length) GOLPES.push({ palabras: actual, inicio: actual[0].inicio, fin: actual[actual.length - 1].fin });
    actual = [];
  };
  for (const p of LT.palabras as Palabra[]) {
    const largo = actual.map((a) => a.texto).join(" ").length;
    if (actual.length >= 3 || (actual.length > 0 && largo + p.texto.length > 15)) cerrar();
    actual.push(p);
    if (p.finFrase) cerrar();
  }
  cerrar();
  GOLPES.forEach((g, i) => {
    const sig = GOLPES[i + 1];
    g.fin = sig ? Math.min(sig.inicio, g.fin + 0.5) : g.fin + 0.3;
  });
}

const Subtitulos: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const g = GOLPES.find((x) => t >= x.inicio - 0.03 && t < x.fin);
  if (!g) return null;
  const pop = spring({ frame: f - s(g.inicio - 0.03), fps, config: { damping: 12, stiffness: 260 } });
  let activa = g.palabras.findIndex((p) => t >= p.inicio && t < p.fin);
  if (activa < 0) activa = t >= g.palabras[g.palabras.length - 1].fin ? g.palabras.length - 1 : 0;
  const largo = g.palabras.map((p) => p.texto).join(" ").length;
  const tam = largo > 14 ? 100 : 118;
  return (
    <div style={{ position: "absolute", left: 50, top: 1290, width: 980, display: "flex", justifyContent: "center", alignItems: "center", flexWrap: "wrap", gap: "0 26px", transform: `scale(${0.85 + 0.15 * pop})` }}>
      {g.palabras.map((p, i) => {
        const on = i === activa;
        return (
          <span
            key={i}
            style={{
              fontFamily: TITULO, fontSize: tam, lineHeight: 1.15, textTransform: "uppercase", color: "white",
              textShadow: on ? "0 4px 14px rgba(0,0,0,.45)" : contorno(5),
              background: on ? MAGENTA : "transparent", borderRadius: 14, padding: on ? "0 18px" : "0", margin: on ? "0 -18px" : 0,
              boxShadow: on ? "0 0 0 5px #000, 0 10px 24px rgba(0,0,0,.5)" : undefined, position: "relative", zIndex: on ? 1 : 0,
            }}
          >
            {p.texto.replace(/[.,:…]+$/, "")}
          </span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- cierre del reel
export const Caja: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ background: MAGENTA, borderRadius: 14, padding: "0 18px", boxShadow: "0 0 0 5px #000, 0 10px 24px rgba(0,0,0,.5)", textShadow: "0 4px 14px rgba(0,0,0,.45)" }}>{children}</span>
);

const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const entra = (desde: number) => spring({ frame: f - desde, fps, config: { damping: 12, stiffness: 200 } });
  const a = entra(0);
  const b = entra(10);
  const c = entra(30);
  const negro = interpolate(f, [durationInFrames - 10, durationInFrames - 1], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 40, top: 380, width: 1000, textAlign: "center", fontFamily: TITULO, color: "white" }}>
        <div style={{ fontSize: 66, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>ARATASAURUS · BRASIL</div>
        <div style={{ fontSize: 130, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          ¿SANGRE
          <br />
          <Caja>O PIEDRA?</Caja>
        </div>
        <div style={{ fontSize: 58, marginTop: 40, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>COMENTÁ LO QUE PENSÁS ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const CAPITULOS: Record<string, string> = {
  gancho: "BRASIL · CRETÁCICO", mina: "2008 · EL HALLAZGO", museo: "2018 · EL INCENDIO", nombre: "EL NOMBRE", animal: "QUIÉN ERA",
  estudio: "2026 · EL ESTUDIO", paso1: "PASO 1 · CORTAR EL HUESO", paso2: "PASO 2 · MIRAR ADENTRO", paso3: "PASO 3 · LA QUÍMICA",
  paso4: "PASO 4 · DESCARTAR UNA TRAMPA", paso5: "PASO 5 · ¿CÓMO DURÓ TANTO?", aclaracion: "LO QUE NO ES", dudas: "LAS DUDAS",
  balance: "EN RESUMEN", final: "ARATASAURUS MUSEUNACIONALI",
};
/** Qué tan seguro es lo que se cuenta en cada escena. */
const OK: [string, string, string] = ["✓ COMPROBADO", VERDE, "#06210f"];
const HALLADO: [string, string, string] = ["🔬 LO QUE ENCONTRÓ EL ESTUDIO", "#7de3ff", "#04212b"];
const DEBATE: [string, string, string] = ["⚖ EN DEBATE", ORO, "#111"];
const CERTEZA: Record<string, [string, string, string] | undefined> = {
  mina: OK, museo: OK, nombre: OK, animal: ["✓ COMPROBADO · MEDIDAS ESTIMADAS", VERDE, "#06210f"],
  estudio: ["✓ PUBLICADO · REVISTA PNAS", VERDE, "#06210f"], paso1: HALLADO, paso2: HALLADO, paso3: HALLADO, paso4: HALLADO,
  paso5: ["? HIPÓTESIS DE LOS AUTORES", ORO, "#111"], aclaracion: OK, dudas: DEBATE, balance: DEBATE,
};
const Etiqueta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const esc = [...LT.escenas].reverse().find((e) => t >= e.inicio) ?? LT.escenas[0];
  const p = spring({ frame: f - s(esc.inicio), fps, config: { damping: 14, stiffness: 200 } });
  const q = spring({ frame: f - s(esc.inicio + 0.35), fps, config: { damping: 14, stiffness: 200 } });
  const capitulo = esc.id !== "gancho";
  const cert = t < LT.finVoz + 0.3 ? CERTEZA[esc.id] : undefined;
  return (
    <div style={{ position: "absolute", left: 0, top: 40, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div style={{ fontFamily: TITULO, fontSize: 72, lineHeight: 1, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2, boxShadow: "0 8px 24px rgba(0,0,0,.45)", textShadow: "0 2px 6px rgba(0,0,0,.35)" }}>
        CIENCIA
      </div>
      <div
        style={{
          fontFamily: TITULO, fontSize: capitulo ? 44 : 40, letterSpacing: capitulo ? 2 : 4, color: capitulo ? "#111" : "white", background: capitulo ? "#f1ead8" : "transparent",
          borderRadius: 10, padding: capitulo ? "6px 20px 2px" : 0, textShadow: capitulo ? "none" : contorno(3), transform: `scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 1.5),
        }}
      >
        {CAPITULOS[esc.id]}
      </div>
      {cert && (
        <div style={{ fontFamily: TITULO, fontSize: 34, letterSpacing: 2, color: cert[2], background: cert[1], borderRadius: 999, padding: "4px 20px 1px", boxShadow: "0 0 0 3px #000", transform: `scale(${0.7 + 0.3 * q})`, opacity: Math.min(1, q * 1.5) }}>
          {cert[0]}
        </div>
      )}
    </div>
  );
};

export const Firma: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 1735, width: 1080, textAlign: "center", fontFamily: TITULO, fontSize: 62, color: "rgba(255,255,255,.9)", textShadow: contorno(3), letterSpacing: 1 }}>
    @sebranda
  </div>
);

export const Grano: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity: 0.1, mixBlendMode: "overlay", backgroundPosition: `${Math.floor(random(`gx${f}`) * 200)}px ${Math.floor(random(`gy${f}`) * 200)}px`,
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>\")",
      }}
    />
  );
};

const Destellos: React.FC = () => {
  const f = useCurrentFrame();
  const o = [0, ...LT.golpes].reduce((acc, g) => {
    const d = f - s(g);
    return d < 0 || d > 8 ? acc : Math.max(acc, 0.3 * (1 - d / 8));
  }, 0);
  return <AbsoluteFill style={{ background: "#fff", opacity: o, mixBlendMode: "screen" }} />;
};

const ESCENAS: Record<string, React.FC> = {
  gancho: Gancho, mina: Mina, museo: Museo, nombre: Nombre, animal: Animal, estudio: Estudio, paso1: Paso1, paso2: Paso2, paso3: Paso3,
  paso4: Paso4, paso5: Paso5, aclaracion: Aclaracion, dudas: Dudas, balance: Balance, final: Final,
};

export const Reel: React.FC = () => {
  useFuentes();
  const f = useCurrentFrame();
  const conVoz = f < s(LT.finVoz + 0.25);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{fuentesCss}</style>
      {LT.escenas.map((e) => {
        const C = ESCENAS[e.id];
        return (
          <Sequence key={e.id} name={e.id} from={s(e.inicio)} durationInFrames={s(e.inicio + e.duracion) - s(e.inicio)}>
            <Desfase.Provider value={s(e.inicio)}>
              <C />
            </Desfase.Provider>
          </Sequence>
        );
      })}
      {/* sombras suaves arriba y abajo + viñeta, para que se lea todo */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 380, background: "linear-gradient(180deg, rgba(0,0,0,.5), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 760, background: "linear-gradient(0deg, rgba(0,0,0,.65), rgba(0,0,0,0))" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)" }} />
      <Grano />
      <Destellos />
      {conVoz && <Subtitulos />}
      <Sequence name="outro" from={s(LT.finVoz + 0.3)}>
        <Outro />
      </Sequence>
      <Etiqueta />
      <Firma />
      <Audio src={staticFile("audio/ambiente.wav")} volume={0.55} />
      {LT.voces.map((v) => (
        <Sequence key={v.id} name={`voz ${v.id}`} from={s(v.inicio)} durationInFrames={Math.ceil(v.duracion * FPS)} layout="none">
          <Audio src={staticFile(v.src)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
