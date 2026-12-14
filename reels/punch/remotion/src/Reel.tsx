/**
 * Reel "Punch, el monito del peluche": el macaco japonés del zoológico de Ichikawa que su mamá rechazó,
 * se abrazó a un orangután de peluche, se hizo viral en 2026 y murió el 11 de diciembre de 2026 (causa en estudio;
 * sospecha de un parásito intestinal). Estilo "Misterio" con la etiqueta "HISTORIA REAL": subtítulos grandes con la
 * palabra en caja magenta, "@sebranda" abajo al centro y una pastilla de certeza debajo del capítulo.
 * Todas las escenas están dibujadas en SVG.
 */
import React, { useState } from "react";
import {
  AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, random,
  spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import lt from "./linea-de-tiempo.json";

export const LT = lt;
const FPS = lt.fps;
const M = lt.marcas as Record<string, number>;
const ESC = Object.fromEntries(lt.escenas.map((e) => [e.id, e])) as Record<string, (typeof lt.escenas)[number]>;
export const MAGENTA = "#e0245e";
export const VERDE = "#2fd17a";
export const ORO = "#ffc857";
export const ROJO = "#d7263d";
export const TINTA = "#3b2a1a";
export const PAPEL_C = "#efe3c2";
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
      const k = (1 - d / 10) * 10;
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
        letterSpacing: 3, whiteSpace: "nowrap", textAlign: "center", background: "rgba(0,0,0,.55)", boxShadow: "0 12px 40px rgba(0,0,0,.55)",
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
  const color = tipo === "si" ? VERDE : ROJO;
  const d = tipo === "si" ? "M -40 0 L -12 30 L 44 -34" : "M -34 -34 L 34 34 M 34 -34 L -34 34";
  return (
    <g transform={`translate(${x}, ${y}) scale(${(tam / 100) * (1.4 - 0.4 * Math.min(1, p))})`}>
      <circle r={56} fill="rgba(0,0,0,.6)" stroke={color} strokeWidth={8} />
      <path d={d} stroke={color} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={200} strokeDashoffset={200 * (1 - Math.min(1, p))} />
    </g>
  );
};

const Defs: React.FC = () => (
  <defs>
    <filter id="blurSuave"><feGaussianBlur stdDeviation="8" /></filter>
    <filter id="blurFuerte"><feGaussianBlur stdDeviation="22" /></filter>
    <filter id="papelRuido">
      <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="7" />
      <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.33  0 0 0 0 0.18  0 0 0 0.22 0" />
    </filter>
    <radialGradient id="vinetaMapa" cx="50%" cy="50%" r="70%">
      <stop offset="0.55" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#3b2410" stopOpacity="0.55" />
    </radialGradient>
    <radialGradient id="brilloOro"><stop offset="0" stopColor={ORO} stopOpacity="0.9" /><stop offset="1" stopColor={ORO} stopOpacity="0" /></radialGradient>
    <radialGradient id="brilloMagenta"><stop offset="0" stopColor={MAGENTA} stopOpacity="0.85" /><stop offset="1" stopColor={MAGENTA} stopOpacity="0" /></radialGradient>
    <radialGradient id="lampara" cx="50%" cy="0%" r="90%"><stop offset="0" stopColor="#ffe7a8" stopOpacity="0.75" /><stop offset="1" stopColor="#ffe7a8" stopOpacity="0" /></radialGradient>
  </defs>
);

export const Lienzo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
    <Defs />
    {children}
  </svg>
);


/** Texto grande con contorno, encima de la imagen. */
export const Texto: React.FC<{ en: number; hasta?: number; top: number; children: React.ReactNode; tam?: number; color?: string }> = ({ en, hasta, top, children, tam = 120, color = "white" }) => {
  const f = useAbs();
  const p = useEntrada(en, { damping: 11, stiffness: 200 });
  if (p === 0 || (hasta !== undefined && f >= s(hasta))) return null;
  return (
    <div style={{ position: "absolute", left: 0, top, width: 1080, textAlign: "center", fontFamily: TITULO, fontSize: tam, lineHeight: 1.25, color, textShadow: contorno(6), transform: `scale(${1.8 - 0.8 * p})`, opacity: Math.min(1, p * 2) }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- dibujos: monos, peluche y lugares
const PIEL = "#f2a9a2";
const PIEL_OSC = "#c97a76";
const PELAJE = "#9c8e80";
const PELAJE_OSC = "#6f6358";
const PELAJE_CLARO = "#cbbfb0";
const NARANJA = "#d4682a";
const NARANJA_OSC = "#a84a18";
const HOCICO = "#ecbb94";
const OJO_OSC = "#24160f";

type P2 = [number, number];
const pelusa = (cx: number, cy: number, r: number, n: number, rr: number, color: string, semilla: string) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + random(`${semilla}a${i}`) * 0.3;
    return <circle key={`${semilla}${i}`} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r * 1.05} r={rr * (0.8 + 0.4 * random(`${semilla}r${i}`))} fill={color} />;
  });

/** Brazo como trazo grueso con mano rosada. */
const Brazo: React.FC<{ de: P2; a: P2; codo?: number; color?: string; ancho?: number; mano?: string }> = ({ de, a, codo = 20, color = PELAJE_OSC, ancho = 30, mano = PIEL }) => {
  const mx = (de[0] + a[0]) / 2 + codo;
  const my = (de[1] + a[1]) / 2 + Math.abs(codo) * 0.4;
  return (
    <g>
      <path d={`M ${de[0]} ${de[1]} Q ${mx} ${my} ${a[0]} ${a[1]}`} stroke={color} strokeWidth={ancho} strokeLinecap="round" fill="none" />
      <circle cx={a[0]} cy={a[1]} r={ancho * 0.45} fill={mano} />
    </g>
  );
};

/**
 * Macaco japonés. (0,0) son los pies; mide ~300 de alto con k=1. `manos` son las posiciones de las manos (locales);
 * `ojos` 1 = abiertos, 0 = cerrados; `triste` inclina las cejas y da vuelta la boca.
 */
const Macaco: React.FC<{
  x: number; y: number; k?: number; flip?: boolean; bebe?: boolean; manos?: [P2, P2]; ojos?: number; triste?: number; mira?: number;
  rot?: number; semilla?: string; pelaje?: string; detras?: React.ReactNode;
}> = ({ x, y, k = 1, flip = false, bebe = true, manos, ojos = 1, triste = 0, mira = 0, rot = 0, semilla = "m", pelaje = PELAJE, detras }) => {
  const [mi, md] = manos ?? [[-74, -58], [74, -58]];
  const cab = bebe ? 1.22 : 1;
  const ey = -222;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${flip ? -k : k}, ${k})`}>
      <ellipse cx={0} cy={4} rx={95} ry={16} fill="rgba(0,0,0,.25)" />
      <path d="M -60 -60 Q -120 -50 -105 -95" stroke={PELAJE_OSC} strokeWidth={18} strokeLinecap="round" fill="none" />
      <ellipse cx={-40} cy={-24} rx={34} ry={26} fill={PELAJE_OSC} />
      <ellipse cx={40} cy={-24} rx={34} ry={26} fill={PELAJE_OSC} />
      {pelusa(0, -108, 74, 16, 22, pelaje, `${semilla}c`)}
      <ellipse cx={0} cy={-108} rx={80} ry={92} fill={pelaje} />
      <ellipse cx={0} cy={-96} rx={46} ry={60} fill={PELAJE_CLARO} />
      {detras}
      <Brazo de={[-58, -150]} a={mi} codo={-24} />
      <Brazo de={[58, -150]} a={md} codo={24} />
      <g transform={`translate(0, ${-215}) scale(${cab}) translate(0, ${215})`}>
        {pelusa(0, -218, 66, 18, 20, pelaje, `${semilla}h`)}
        <circle cx={0} cy={-218} r={70} fill={pelaje} />
        <circle cx={-66} cy={-222} r={16} fill={PIEL} />
        <circle cx={66} cy={-222} r={16} fill={PIEL} />
        <path d="M 0 -168 C -42 -172 -54 -214 -42 -240 C -32 -260 -10 -258 0 -242 C 10 -258 32 -260 42 -240 C 54 -214 42 -172 0 -168 Z" fill={PIEL} />
        {ojos > 0.15 ? (
          <g transform={`translate(${mira * 6}, 0)`}>
            <ellipse cx={-18} cy={ey} rx={11} ry={12 * ojos} fill={OJO_OSC} />
            <ellipse cx={18} cy={ey} rx={11} ry={12 * ojos} fill={OJO_OSC} />
            <circle cx={-14} cy={ey - 4} r={3.5} fill="white" />
            <circle cx={22} cy={ey - 4} r={3.5} fill="white" />
          </g>
        ) : (
          <g stroke={OJO_OSC} strokeWidth={4} strokeLinecap="round" fill="none">
            <path d={`M -28 ${ey} Q -18 ${ey + 7} -8 ${ey}`} />
            <path d={`M 8 ${ey} Q 18 ${ey + 7} 28 ${ey}`} />
          </g>
        )}
        <g stroke={PIEL_OSC} strokeWidth={4} strokeLinecap="round">
          <line x1={-30} y1={ey - 18 + 3 * triste} x2={-8} y2={ey - 20 - 9 * triste} />
          <line x1={30} y1={ey - 18 + 3 * triste} x2={8} y2={ey - 20 - 9 * triste} />
        </g>
        <circle cx={-5} cy={-199} r={3} fill={PIEL_OSC} />
        <circle cx={5} cy={-199} r={3} fill={PIEL_OSC} />
        <path d={`M -10 ${-184 + 3 * triste} Q 0 ${-184 + 6 - 12 * triste} 10 ${-184 + 3 * triste}`} stroke={PIEL_OSC} strokeWidth={3.5} strokeLinecap="round" fill="none" />
      </g>
    </g>
  );
};

/** Peluche de orangután naranja, sentado. (0,0) son los pies. */
const Peluche: React.FC<{ x: number; y: number; k?: number; rot?: number; brazos?: number; flip?: boolean }> = ({ x, y, k = 1, rot = 0, brazos = 0, flip = false }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${flip ? -k : k}, ${k})`}>
    <ellipse cx={0} cy={4} rx={100} ry={16} fill="rgba(0,0,0,.25)" />
    <ellipse cx={-42} cy={-22} rx={38} ry={26} fill={NARANJA_OSC} />
    <ellipse cx={42} cy={-22} rx={38} ry={26} fill={NARANJA_OSC} />
    <ellipse cx={0} cy={-100} rx={82} ry={90} fill={NARANJA} />
    {Array.from({ length: 12 }, (_, i) => {
      const xx = -60 + i * 11;
      return <path key={i} d={`M ${xx} -150 q ${(i % 2 ? 6 : -6)} 50 ${(i % 3) * 4 - 4} 110`} stroke={NARANJA_OSC} strokeWidth={4} opacity={0.45} fill="none" strokeLinecap="round" />;
    })}
    <Brazo de={[-62, -150]} a={[lerp(-100, -20, brazos), lerp(-14, -90, brazos)]} codo={-30} color={NARANJA} ancho={34} mano={NARANJA_OSC} />
    <Brazo de={[62, -150]} a={[lerp(100, 20, brazos), lerp(-14, -90, brazos)]} codo={30} color={NARANJA} ancho={34} mano={NARANJA_OSC} />
    {pelusa(0, -212, 58, 14, 16, NARANJA, "pel")}
    <circle cx={0} cy={-212} r={62} fill={NARANJA} />
    <ellipse cx={0} cy={-198} rx={44} ry={48} fill={HOCICO} />
    <ellipse cx={0} cy={-180} rx={28} ry={20} fill="#d99c74" />
    <circle cx={-16} cy={-215} r={7} fill={OJO_OSC} />
    <circle cx={16} cy={-215} r={7} fill={OJO_OSC} />
    <circle cx={-14} cy={-217} r={2} fill="white" />
    <circle cx={18} cy={-217} r={2} fill="white" />
    <path d="M -12 -176 Q 0 -168 12 -176" stroke="#7a4128" strokeWidth={3.5} fill="none" strokeLinecap="round" />
    <path d="M -20 -272 q 8 -24 18 -4 q 8 -26 20 0" stroke={NARANJA} strokeWidth={14} fill="none" strokeLinecap="round" />
  </g>
);

/** Punch abrazado a su peluche: el peluche adelante y los brazos de Punch rodeándolo. */
const Abrazo: React.FC<{ x: number; y: number; k?: number; p?: number; ojos?: number; triste?: number; flip?: boolean; rot?: number }> = ({ x, y, k = 1, p = 1, ojos = 1, triste = 0, flip = false, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${flip ? -k : k}, ${k})`}>
    <Macaco x={-40} y={-10} k={0.92} manos={[[lerp(-74, 30, p), lerp(-58, -120, p)], [lerp(74, 120, p), lerp(-58, -110, p)]]} ojos={ojos} triste={triste} mira={0.6} semilla="ab" />
    <g opacity={p}>
      <Peluche x={lerp(260, 75, p)} y={0} k={0.78} rot={-8} brazos={0.5} />
    </g>
    {/* los brazos de Punch, encima del peluche */}
    {p > 0.5 && (
      <g transform="translate(-40, -10) scale(0.92)">
        <path d="M 30 -165 Q 95 -200 152 -158" stroke={PELAJE_OSC} strokeWidth={22} strokeLinecap="round" fill="none" />
        <circle cx={152} cy={-158} r={11} fill={PIEL} />
        <path d="M 45 -95 Q 110 -60 165 -98" stroke={PELAJE_OSC} strokeWidth={22} strokeLinecap="round" fill="none" />
        <circle cx={165} cy={-98} r={11} fill={PIEL} />
      </g>
    )}
  </g>
);

/** Cielo con degradé. */
const Cielo: React.FC<{ arriba: string; abajo: string }> = ({ arriba, abajo }) => (
  <>
    <defs>
      <linearGradient id={`cielo${arriba}${abajo}`.replace(/#/g, "")} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={arriba} />
        <stop offset="1" stopColor={abajo} />
      </linearGradient>
    </defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill={`url(#${`cielo${arriba}${abajo}`.replace(/#/g, "")})`} />
  </>
);

/** La "Montaña de los monos" del zoológico: rocas grises, foso con agua, árboles al fondo. */
const Montana: React.FC<{ luz?: "calor" | "dia" | "tarde" }> = ({ luz = "dia" }) => {
  const cielo = luz === "calor" ? ["#ffb347", "#ffe29a"] : luz === "tarde" ? ["#6c5b9a", "#f6a37a"] : ["#7cc4f2", "#d9f0ff"];
  return (
    <g>
      <Cielo arriba={cielo[0]} abajo={cielo[1]} />
      {[[-80, 900, 260], [160, 860, 200], [880, 880, 240], [1100, 920, 220]].map(([cx, cy, r], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={r} fill={luz === "tarde" ? "#3b4a3a" : "#4f8a4a"} />
          <circle cx={cx + 80} cy={cy + 60} r={r * 0.7} fill={luz === "tarde" ? "#33402f" : "#3f7a3c"} />
        </g>
      ))}
      <path d="M -300 1180 L -40 760 L 180 900 L 380 640 L 600 820 L 760 700 L 1000 940 L 1380 1180 Z" fill="#a49a8c" />
      <path d="M -40 760 L 120 1000 L 180 900 Z M 380 640 L 470 900 L 600 820 Z M 760 700 L 800 960 L 1000 940 Z" fill="#8a8073" />
      <path d="M -300 1180 L -40 960 L 260 1060 L 520 940 L 820 1050 L 1100 980 L 1380 1180 Z" fill="#b8ae9f" />
      <path d="M -300 1180 L 1380 1180 L 1380 1520 L -300 1520 Z" fill="#9b9183" />
      <path d="M -300 1300 L 1380 1300 L 1380 1520 L -300 1520 Z" fill="#8f8577" />
      <rect x={-300} y={1520} width={1680} height={160} fill={luz === "tarde" ? "#3a5b78" : "#4b8fbf"} />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M ${-200 + i * 180} 1580 q 40 -14 80 0`} stroke="rgba(255,255,255,.4)" strokeWidth={5} fill="none" />
      ))}
      <rect x={-300} y={1680} width={1680} height={500} fill="#5f6b5a" />
      <rect x={-300} y={1680} width={1680} height={22} fill="#4b5547" />
    </g>
  );
};

/** Grupo de macacos chiquitos y lejanos sobre las rocas. */
const MONOS_LEJOS: [number, number, number, boolean][] = [
  [120, 1000, 0.32, false], [300, 960, 0.3, true], [470, 900, 0.28, false], [640, 990, 0.33, true], [820, 1010, 0.3, false], [960, 1080, 0.34, true],
  [40, 1210, 0.4, true], [230, 1250, 0.42, false], [760, 1230, 0.42, true], [930, 1270, 0.44, false], [380, 760, 0.24, false], [770, 790, 0.24, true],
];
const MonosLejos: React.FC<{ hasta?: number; aparece?: number }> = ({ hasta = MONOS_LEJOS.length, aparece = 1 }) => (
  <g>
    {MONOS_LEJOS.slice(0, hasta).map(([x, y, k, f], i) => (
      <g key={i} opacity={Math.max(0, Math.min(1, aparece * MONOS_LEJOS.length - i))}>
        <Macaco x={x} y={y} k={k} flip={f} bebe={false} semilla={`l${i}`} />
      </g>
    ))}
  </g>
);

/** Cuidador del zoológico: uniforme verde y gorra. (0,0) son los pies, mira a la derecha. */
const Cuidador: React.FC<{ x: number; y: number; k?: number; flip?: boolean; pelo?: string; brazo?: P2; gorra?: string }> = ({ x, y, k = 1, flip = false, pelo = "#2b1d14", brazo = [120, -420], gorra = "#2f5d3c" }) => (
  <g transform={`translate(${x}, ${y}) scale(${flip ? -k : k}, ${k})`}>
    <rect x={-60} y={-330} width={50} height={330} rx={20} fill="#3c4a3a" />
    <rect x={10} y={-330} width={50} height={330} rx={20} fill="#3c4a3a" />
    <path d="M -95 -330 Q -100 -620 0 -640 Q 100 -620 95 -330 Z" fill="#3f7a52" />
    <rect x={-20} y={-600} width={40} height={60} rx={6} fill="#f6e7c9" opacity={0.85} />
    <Brazo de={[-70, -580]} a={[-90, -360]} codo={-20} color="#3f7a52" ancho={44} mano="#f1c7a3" />
    <Brazo de={[70, -580]} a={brazo} codo={30} color="#3f7a52" ancho={44} mano="#f1c7a3" />
    <rect x={-22} y={-680} width={44} height={50} fill="#f1c7a3" />
    <circle cx={0} cy={-740} r={72} fill="#f1c7a3" />
    <path d="M -72 -748 Q -70 -820 0 -822 Q 70 -820 72 -748 Q 40 -790 -72 -748 Z" fill={pelo} />
    <path d="M -76 -770 Q 0 -850 76 -770 L 76 -762 L -76 -762 Z" fill={gorra} />
    <path d="M 20 -768 L 130 -760 L 130 -750 L 20 -755 Z" fill={gorra} />
    <circle cx={30} cy={-740} r={7} fill={OJO_OSC} />
    <path d="M 20 -700 Q 40 -690 54 -704" stroke="#a5654a" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

/** Mamadera. */
const Mamadera: React.FC<{ x: number; y: number; rot?: number; k?: number }> = ({ x, y, rot = 0, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
    <rect x={-26} y={-40} width={52} height={110} rx={14} fill="rgba(255,255,255,.85)" stroke="#9fc6e6" strokeWidth={5} />
    <rect x={-22} y={0} width={44} height={66} rx={10} fill="#fffaf0" />
    <rect x={-30} y={-56} width={60} height={20} rx={6} fill="#7fb3dd" />
    <path d="M -12 -56 Q 0 -96 12 -56 Z" fill="#e9b97a" />
  </g>
);

/** Celular con Punch y su peluche en la pantalla. */
const Celular: React.FC<{ x: number; y: number; k?: number; rot?: number; likes?: string; corazones?: number; semilla?: string }> = ({ x, y, k = 1, rot = 0, likes = "", corazones = 0, semilla = "c" }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${k})`}>
    <rect x={-170} y={-330} width={340} height={660} rx={48} fill="#111" />
    <rect x={-152} y={-306} width={304} height={612} rx={34} fill="#cfe9ff" />
    <clipPath id={`pant${semilla}`}><rect x={-152} y={-306} width={304} height={612} rx={34} /></clipPath>
    <g clipPath={`url(#pant${semilla})`}>
      <rect x={-152} y={60} width={304} height={260} fill="#a49a8c" />
      <Abrazo x={-20} y={180} k={0.62} />
      {Array.from({ length: Math.floor(corazones) }, (_, i) => {
        const fx = 90 + (random(`${semilla}h${i}`) - 0.5) * 60;
        const fy = 200 - ((i * 37) % 420);
        return <path key={i} d={corazon(fx, fy, 16)} fill={MAGENTA} opacity={0.9 - ((i * 37) % 420) / 600} />;
      })}
    </g>
    <rect x={-50} y={-296} width={100} height={22} rx={11} fill="#111" />
    {likes && (
      <g>
        <rect x={-120} y={-250} width={240} height={64} rx={32} fill="rgba(0,0,0,.65)" />
        <path d={corazon(-80, -218, 16)} fill={MAGENTA} />
        <text x={-52} y={-204} fontFamily={TITULO} fontSize={40} fill="white">{likes}</text>
      </g>
    )}
  </g>
);

/** Corazón centrado en (x, y). */
const corazon = (x: number, y: number, r: number) =>
  `M ${x} ${y + r} C ${x - r * 2.2} ${y - r * 0.4} ${x - r * 1.1} ${y - r * 1.9} ${x} ${y - r * 0.6} C ${x + r * 1.1} ${y - r * 1.9} ${x + r * 2.2} ${y - r * 0.4} ${x} ${y + r} Z`;

/** Cuarto del hospital del zoológico, de noche. */
const Hospital: React.FC<{ luz?: number }> = ({ luz = 1 }) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2720} fill="#1d2a33" />
    <rect x={-400} y={1250} width={1880} height={1000} fill="#2b3a44" />
    <rect x={620} y={360} width={360} height={420} rx={10} fill="#0f171d" stroke="#3d4f5c" strokeWidth={10} />
    <line x1={800} y1={360} x2={800} y2={780} stroke="#3d4f5c" strokeWidth={8} />
    <line x1={620} y1={570} x2={980} y2={570} stroke="#3d4f5c" strokeWidth={8} />
    {Array.from({ length: 12 }, (_, i) => (
      <circle key={i} cx={640 + random(`st${i}`) * 320} cy={380 + random(`sy${i}`) * 380} r={2 + random(`sr${i}`) * 2.5} fill="#e8f1ff" opacity={0.7} />
    ))}
    <ellipse cx={540} cy={200} rx={500} ry={420} fill="url(#lampara)" opacity={0.55 * luz} />
    <rect x={60} y={1180} width={960} height={110} rx={30} fill="#d9e2e8" />
    <rect x={60} y={1260} width={960} height={40} rx={10} fill="#9fb0bc" />
    <rect x={100} y={1290} width={30} height={400} fill="#6e7f8a" />
    <rect x={950} y={1290} width={30} height={400} fill="#6e7f8a" />
  </g>
);

/** Suero: bolsa colgada que gotea, con la manguerita que baja. */
const Suero: React.FC<{ x: number; y: number; t: number; hasta: P2 }> = ({ x, y, t, hasta }) => {
  const gota = (t * 1.6) % 1;
  return (
    <g>
      <rect x={x - 6} y={y - 260} width={12} height={980} fill="#8c9aa4" />
      <line x1={x - 70} y1={y - 250} x2={x + 70} y2={y - 250} stroke="#8c9aa4" strokeWidth={10} strokeLinecap="round" />
      <path d={`M ${x - 70} ${y - 250} L ${x - 70} ${y - 220}`} stroke="#8c9aa4" strokeWidth={6} />
      <rect x={x - 140} y={y - 220} width={140} height={200} rx={26} fill="rgba(210,235,255,.55)" stroke="#e6f3ff" strokeWidth={6} />
      <rect x={x - 132} y={y - 140} width={124} height={112} rx={20} fill="rgba(160,215,255,.6)" />
      <rect x={x - 82} y={y - 20} width={24} height={60} rx={8} fill="rgba(220,240,255,.8)" />
      <circle cx={x - 70} cy={y + 2 + gota * 30} r={6} fill="#bfe3ff" opacity={1 - gota * 0.6} />
      <path d={`M ${x - 70} ${y + 40} C ${x - 70} ${y + 300}, ${hasta[0] + 200} ${hasta[1] - 120}, ${hasta[0]} ${hasta[1]}`} stroke="rgba(220,240,255,.85)" strokeWidth={8} fill="none" />
    </g>
  );
};

/** Bichito del microscopio (Balantidium coli): óvalo con pelitos que se mueven. */
const Bichito: React.FC<{ x: number; y: number; k?: number; t: number; rot?: number }> = ({ x, y, k = 1, t, rot = 0 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${rot + 8 * Math.sin(t * 2)}) scale(${k})`}>
    {Array.from({ length: 36 }, (_, i) => {
      const a = (i / 36) * Math.PI * 2;
      const ex = Math.cos(a) * 110, ey = Math.sin(a) * 160;
      const w = Math.sin(t * 14 + i * 0.7) * 12;
      return <line key={i} x1={ex} y1={ey} x2={ex * 1.18 + w * Math.sin(a)} y2={ey * 1.13 - w * Math.cos(a)} stroke="#6a8f3a" strokeWidth={4} strokeLinecap="round" />;
    })}
    <ellipse cx={0} cy={0} rx={110} ry={160} fill="rgba(180,214,120,.85)" stroke="#6a8f3a" strokeWidth={6} />
    <path d="M -30 -120 Q -60 -150 -20 -158" stroke="#4d6b28" strokeWidth={8} fill="none" />
    <ellipse cx={10} cy={10} rx={46} ry={70} fill="rgba(110,150,60,.65)" />
    <circle cx={-50} cy={70} r={16} fill="rgba(255,255,255,.4)" />
    <circle cx={50} cy={-60} r={12} fill="rgba(255,255,255,.4)" />
  </g>
);

/** Estrellas para el cielo de noche. */
const Estrellas: React.FC<{ n?: number; t: number }> = ({ n = 60, t }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <circle key={i} cx={random(`ex${i}`) * 1080} cy={random(`ey${i}`) * 1100} r={1.5 + random(`er${i}`) * 3} fill="#fff8e1" opacity={0.35 + 0.5 * Math.abs(Math.sin(t * (0.6 + random(`ev${i}`)) + i))} />
    ))}
  </g>
);

/** Sol que late, con ondas de calor. */
const Sol: React.FC<{ x: number; y: number; t: number; fuerza?: number }> = ({ x, y, t, fuerza = 1 }) => (
  <g>
    <circle cx={x} cy={y} r={260 + 30 * Math.sin(t * 3) * fuerza} fill="#fff1a8" opacity={0.25 * fuerza} />
    <circle cx={x} cy={y} r={170 + 14 * Math.sin(t * 3) * fuerza} fill="#fff1a8" opacity={0.45} />
    <circle cx={x} cy={y} r={110} fill="#fff6c9" />
  </g>
);

const Mirada: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; color?: string }> = ({ x1, y1, x2, y2, p, color = MAGENTA }) => {
  const f = useCurrentFrame();
  if (p <= 0) return null;
  return (
    <g opacity={Math.min(1, p * 1.5)}>
      <line x1={x1} y1={y1} x2={lerp(x1, x2, p)} y2={lerp(y1, y2, p)} stroke={color} strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" strokeDashoffset={-f * 2} />
      {p >= 1 && <circle cx={x2} cy={y2} r={56 + 6 * Math.sin(f / 5)} fill="none" stroke={color} strokeWidth={7} />}
    </g>
  );
};

/** Flecha curva magenta. */
const Flecha: React.FC<{ d: string; p: number; color?: string; ancho?: number }> = ({ d, p, color = MAGENTA, ancho = 12 }) => {
  if (p <= 0) return null;
  return (
    <g>
      <defs><marker id={`punta${color.slice(1)}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={color} /></marker></defs>
      <path d={d} stroke="#000" strokeWidth={ancho + 8} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.5} />
      <path d={d} stroke={color} strokeWidth={ancho} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} markerEnd={p > 0.95 ? `url(#punta${color.slice(1)})` : undefined} />
    </g>
  );
};

/** Barra de pasos: `n` de `total`, con un título chiquito. */
const Pasos: React.FC<{ n: number; total?: number; titulo: string; color?: string }> = ({ n, total = 3, titulo, color = MAGENTA }) => (
  <div style={{ position: "absolute", left: 0, top: 322, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
    <div style={{ display: "flex", gap: 18 }}>
      {Array.from({ length: total }, (_, k) => k + 1).map((i) => (
        <div key={i} style={{ width: i === n ? 160 : 80, height: 18, borderRadius: 9, background: i < n ? "rgba(255,255,255,.8)" : i === n ? color : "rgba(255,255,255,.25)", boxShadow: "0 0 0 3px #000" }} />
      ))}
    </div>
    <div style={{ fontFamily: TITULO, fontSize: 34, color: "white", letterSpacing: 2, textShadow: contorno(3) }}>{titulo}</div>
  </div>
);

/** Cámara: centra el punto (cx, cy) del dibujo en (540, cyPantalla) con zoom z. */
const Camara: React.FC<{ cx: number; cy: number; z: number; cyPantalla?: number; children: React.ReactNode }> = ({ cx, cy, z, cyPantalla = 900, children }) => (
  <g transform={`translate(540, ${cyPantalla}) scale(${z}) translate(${-cx}, ${-cy})`}>{children}</g>
);

const T = () => useAbs() / FPS;


// ---------------------------------------------------------------- 1. gancho
const Gancho: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const vaMama = at(M.mamá1 - 0.2, 2.2);
  const pel = useEntrada(M.peluche2 - 0.15, { damping: 9, stiffness: 160 });
  const abraza = at(M.peluche2 + 0.4, 0.7);
  const solo = abraza < 0.5;
  const z = interpolate(t, [0, M.punch3, M.año4], [1.25, 1.0, 1.12], clamp);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1, 1.03]}>
        <Lienzo>
          <rect width={1080} height={1920} fill="#0b0d14" />
          <ellipse cx={540} cy={1050} rx={460} ry={620} fill="url(#lampara)" opacity={0.6} />
          <Camara cx={540} cy={1000} z={z} cyPantalla={1000}>
            {/* la mamá que se va, en silueta */}
            <g opacity={1 - vaMama * 0.95}>
              <Macaco x={lerp(760, 1180, vaMama)} y={1120} k={0.95} bebe={false} flip semilla="mama" pelaje="#3a342f" />
            </g>
            <ellipse cx={540} cy={1130} rx={260} ry={40} fill="rgba(255,231,168,.12)" />
            {solo ? (
              <Macaco x={500} y={1120} k={0.85} triste={1 - abraza} mira={vaMama > 0.1 ? 1 : 0} manos={[[-60, -40], [60, -40]]} semilla="g" />
            ) : null}
            {pel > 0 && solo && <Peluche x={720} y={lerp(400, 1120, Math.min(1, pel))} k={0.7} rot={(1 - pel) * 30} />}
            {!solo && <Abrazo x={520} y={1120} k={0.95} p={Math.min(1, (abraza - 0.5) * 2 + 0.5)} ojos={1} />}
          </Camara>
        </Lienzo>
      </Escenario>
      <Texto en={M.quiere - 0.1} hasta={M.peluche2 - 0.2} top={420} tam={104}>TU MAMÁ<br /><Caja>NO TE QUIERE</Caja></Texto>
      <Texto en={M.punch3 - 0.05} hasta={M.año4 - 0.3} top={420} tam={150}>PUNCH</Texto>
      <Chip en={M.llorar} hasta={M.año4 - 0.3} x={540} y={600} tam={50}>EL MONITO QUE HIZO LLORAR AL MUNDO</Chip>
      <Chip en={M.año4} x={540} y={430} fondo={ORO} color="#111" tam={54}>JAPÓN · 2025 – 2026</Chip>
      {abs < s(0.4) && <AbsoluteFill style={{ background: "#000", opacity: 1 - abs / s(0.4) }} />}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. nace
const Nace: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const acerca = at(M.macaco6 - 0.3, 0.9);
  const aleja = at(M.grupos - 0.2, 0.9);
  const calor = at(M.calor - 0.4, 0.8);
  const vaMama = at(M.mamá8 + 0.2, 2.4);
  const zoom = lerp(lerp(1, 2.2, acerca), 1, aleja);
  const cy = lerp(lerp(1000, 1010, acerca), 1000, aleja);
  const cx = lerp(lerp(540, 540, acerca), 540, aleja);
  const temblorCalor = calor * Math.sin(t * 9) * 3;
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.02, 1.08]}>
        <Lienzo>
          <Camara cx={cx} cy={cy} z={zoom} cyPantalla={1000}>
            <Montana luz={calor > 0.5 ? "calor" : "dia"} />
            <Sol x={860} y={520} t={t} fuerza={calor} />
            <MonosLejos aparece={aleja > 0 ? aleja : 0} />
            <g transform={`translate(${temblorCalor}, 0)`}>
              {/* la mamá y el bebé */}
              <g opacity={1 - vaMama}>
                <Macaco x={lerp(560, 900, vaMama)} y={1130} k={0.5} bebe={false} flip={vaMama > 0} semilla="mama2" />
              </g>
              <Macaco x={430} y={1140} k={0.3} triste={vaMama} mira={vaMama > 0 ? 1 : 0} semilla="b2" />
            </g>
          </Camara>
          {calor > 0 && (
            <g opacity={calor * 0.35}>
              {Array.from({ length: 6 }, (_, i) => (
                <path key={i} d={`M ${80 + i * 180} ${1500 - ((t * 120 + i * 90) % 700)} q 20 -40 0 -80 q -20 -40 0 -80`} stroke="#fff6c9" strokeWidth={6} fill="none" strokeLinecap="round" />
              ))}
            </g>
          )}
          {acerca > 0.6 && aleja < 0.4 && (
            <g opacity={Math.min(1, (acerca - 0.6) * 3) * (1 - aleja * 2.5)}>
              <Flecha d="M 800 640 Q 720 820 625 975" p={at(M.rosada - 0.2, 0.4)} color={PIEL} />
              <Flecha d="M 260 800 Q 320 1000 465 1120" p={at(M.gris - 0.2, 0.4)} color="#e5e1db" />
            </g>
          )}
        </Lienzo>
      </Escenario>
      <Chip en={M.japón - 0.1} hasta={M.macaco6 - 0.3} x={540} y={420} fondo={ORO} color="#111" tam={50}>ZOOLÓGICO DE ICHIKAWA · JAPÓN</Chip>
      <Chip en={M.verano5} hasta={M.macaco6 - 0.3} x={540} y={510} tam={48}>26 DE JULIO DE 2025</Chip>
      <Chip en={M.macaco6} hasta={M.grupos - 0.2} x={540} y={420} tam={50}>MACACO JAPONÉS</Chip>
      <Chip en={M.rosada} hasta={M.grupos - 0.2} x={810} y={560} tam={44} fondo={PIEL} color="#3b1512">CARA ROSADA</Chip>
      <Chip en={M.gris} hasta={M.grupos - 0.2} x={250} y={720} tam={44} fondo="#e5e1db" color="#222">PELO GRIS</Chip>
      <Chip en={M.grupos} hasta={M.calor - 0.3} x={540} y={420} tam={50}>VIVEN EN GRUPOS GRANDES</Chip>
      <Chip en={M.calor} hasta={M.mamá8} x={540} y={420} fondo={ROJO} tam={54}>☀ OLA DE CALOR</Chip>
      <Texto en={M.solo8 - 0.05} top={440} tam={110}>LO DEJÓ <Caja>SOLO</Caja></Texto>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. cuidadores
const Cuidadores: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const toma = at(M.mamadera - 0.3, 0.6) * (1 - at(M.problema - 0.2, 0.5));
  const busca = at(M.problema, 0.5);
  const manoso = busca * Math.sin(t * 7) * 18;
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.0, 1.08]}>
        <Lienzo>
          <rect width={1080} height={1920} fill="#f4dfb8" />
          <rect y={1250} width={1080} height={670} fill="#c9a77a" />
          <rect x={90} y={380} width={330} height={260} rx={14} fill="#a9d6f2" stroke="#fff" strokeWidth={14} />
          <line x1={255} y1={380} x2={255} y2={640} stroke="#fff" strokeWidth={10} />
          <ellipse cx={540} cy={1250} rx={520} ry={70} fill="rgba(0,0,0,.12)" />
          <Cuidador x={250} y={1500} k={1.15} brazo={[lerp(110, 260, toma), lerp(-420, -560, toma)]} />
          <Cuidador x={880} y={1500} k={1.1} flip pelo="#7a4a2b" brazo={[150, -440]} gorra="#2a5236" />
          {/* mantita */}
          <ellipse cx={560} cy={1255} rx={210} ry={60} fill="#f6b2c4" />
          <Macaco x={560} y={1240} k={0.75} ojos={toma > 0.5 ? 0.4 : 1} mira={busca > 0 ? Math.sin(t * 2) : 0}
            manos={busca > 0 ? [[-110 - manoso, -260 + manoso], [110 + manoso, -270 - manoso]] : [[-30, -170], [30, -175]]} semilla="cu" />
          {toma > 0.05 && <Mamadera x={lerp(420, 520, toma)} y={lerp(900, 1010, toma)} rot={lerp(-20, 60, toma)} k={1.1} />}
          {busca > 0.3 && (
            <text x={760} y={860} fontFamily={TITULO} fontSize={170} fill={MAGENTA} stroke="#000" strokeWidth={6} opacity={busca} transform={`rotate(${10 * Math.sin(t * 3)}, 760, 800)`}>?</text>
          )}
        </Lienzo>
      </Escenario>
      <Chip en={M.cuidadores} hasta={M.problema - 0.2} x={540} y={420} fondo={ORO} color="#111" tam={52}>LO CRÍAN DOS CUIDADORES</Chip>
      <Chip en={M.mamadera} hasta={M.problema - 0.2} x={540} y={510} tam={48}>LECHE CON MAMADERA</Chip>
      <Texto en={M.agarrarse11 - 0.1} top={430} tam={96}>NECESITA ALGO<br />PARA <Caja>AGARRARSE</Caja></Texto>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. el peluche (pasos)
const PelucheEsc: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const paso = t < M.calma - 0.3 ? 1 : t < M.peluche14 - 0.3 ? 2 : 3;
  const llega = useEntrada(M.peluche14 - 0.1, { damping: 10, stiffness: 140 });
  const abraza = at(M.nunca15 - 0.6, 0.6);
  const balanceo = Math.sin(t * 1.4) * 4;
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.0, 1.06]}>
        <Lienzo>
          <rect width={1080} height={1920} fill={paso === 3 ? "#f4dfb8" : "#e6d4b2"} />
          <rect y={1250} width={1080} height={670} fill={paso === 3 ? "#c9a77a" : "#bfa07a"} />
          {paso === 1 && (
            <g>
              {/* mamá macaco con el bebé colgado de la panza */}
              <g transform={`rotate(${balanceo}, 540, 1250)`}>
                <Macaco x={540} y={1250} k={1.5} bebe={false} manos={[[-90, -40], [90, -40]]} semilla="mp" />
                <g transform="translate(540, 1130) rotate(180) scale(-1, 1)">
                  <Macaco x={0} y={0} k={0.62} manos={[[-80, -270], [80, -270]]} ojos={0} semilla="bp" />
                </g>
              </g>
            </g>
          )}
          {paso === 2 && (
            <g>
              <Macaco x={540} y={1250} k={1.15} manos={[[-150 + 30 * Math.sin(t * 6), -300], [150 - 30 * Math.sin(t * 6), -300]]} semilla="p2" />
              <path d={corazon(260, 760, 70 + 8 * Math.sin(t * 5))} fill={MAGENTA} opacity={at(M.calma - 0.2, 0.4)} />
              <g opacity={at(M.fuertes - 0.2, 0.4)} transform="translate(790, 780)">
                <circle r={110} fill="rgba(47,209,122,.25)" />
                <path d="M -60 50 L 10 50 Q 40 -10 20 -60" stroke={PELAJE_OSC} strokeWidth={40} strokeLinecap="round" fill="none" />
                <ellipse cx={-10} cy={30} rx={40} ry={30} fill={PELAJE_OSC} />
                <circle cx={20} cy={-66} r={22} fill={PIEL} />
              </g>
            </g>
          )}
          {paso === 3 && (
            <g>
              {abraza < 0.5 ? (
                <>
                  <Macaco x={390} y={1250} k={1.0} mira={1} manos={[[-60, -60], [lerp(60, 160, llega), lerp(-60, -160, llega)]]} semilla="p3" />
                  {llega > 0 && <Peluche x={760} y={lerp(500, 1250, Math.min(1, llega))} k={0.95} rot={(1 - Math.min(1, llega)) * -25} />}
                </>
              ) : (
                <Abrazo x={520} y={1250} k={1.35} p={Math.min(1, (abraza - 0.5) * 2 + 0.4)} ojos={0.5 + 0.5 * Math.cos(t)} />
              )}
            </g>
          )}
        </Lienzo>
      </Escenario>
      <Pasos n={paso} titulo={paso === 1 ? "VIVEN COLGADOS DE MAMÁ" : paso === 2 ? "AGARRARSE: CALMA Y DA FUERZA" : "EL PELUCHE"} />
      <Chip en={M.calma} hasta={M.fuertes - 0.1} x={260} y={940} fondo={MAGENTA} tam={46}>LOS CALMA</Chip>
      <Chip en={M.fuertes} hasta={M.peluche14 - 0.3} x={790} y={940} fondo={VERDE} color="#06210f" tam={46}>BRAZOS FUERTES</Chip>
      <Chip en={M.orangután} hasta={M.nunca15 - 0.3} x={540} y={520} fondo={NARANJA} tam={50}>UN ORANGUTÁN DE PELUCHE</Chip>
      <Chip en={M.muebles} hasta={M.nunca15 - 0.3} x={540} y={610} tam={44}>DE IKEA</Chip>
      <Sello en={M.nunca15 + 0.2} texto="INSEPARABLES" x={540} y={560} rot={-6} tam={90} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. la montaña de los monos
const MontanaEsc: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const empuja = at(M.empujaban - 0.1, 0.35);
  const vuelve = at(M.empujaban + 0.9, 0.5);
  const corre = at(M.corría - 0.1, 1.2);
  const px = lerp(lerp(540, 380, empuja), 380, vuelve);
  const pr = empuja * (1 - vuelve) * -35;
  const zoom = interpolate(t, [ESC.montana.inicio, M.sesenta, M.extraño + 0.4], [1.0, 1.0, 1.6], clamp);
  const corriendo = corre > 0 && corre < 1;
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.0, 1.04]}>
        <Lienzo>
          <Camara cx={lerp(540, 500, at(M.extraño, 0.4)) + 200 * at(M.corría - 0.2, 1.2)} cy={lerp(1000, 1120, at(M.extraño, 0.4))} z={zoom}>
            <Montana />
            <MonosLejos aparece={at(M.sesenta - 0.3, 1.2)} />
            {/* dos grandes que lo miran mal */}
            <Macaco x={lerp(700, 610, empuja) - 30 * vuelve} y={1240} k={0.5} bebe={false} flip manos={[[-74, -58], [lerp(74, 150, empuja * (1 - vuelve)), lerp(-58, -120, empuja * (1 - vuelve))]]} semilla="g1" />
            <Macaco x={260} y={1250} k={0.48} bebe={false} semilla="g2" />
            {corre === 0 && <Macaco x={px} y={1250} k={0.3} rot={pr} triste={Math.max(empuja, at(M.extraño, 0.4))} mira={1} semilla="pm" />}
            {corriendo && <Macaco x={lerp(380, 690, corre)} y={1250 - Math.abs(Math.sin(t * 14)) * 14} k={0.3} triste={0.6} flip={false} manos={[[-80, -120], [90, -130]]} semilla="pm" />}
            {corre < 1 && <Peluche x={760} y={1260} k={0.28} rot={-10} />}
            {corre >= 1 && <Abrazo x={720} y={1258} k={0.34} p={1} ojos={0.3} triste={0.5} />}
          </Camara>
        </Lienzo>
      </Escenario>
      <Chip en={M.seis - 0.1} hasta={M.extraño} x={540} y={420} fondo={ORO} color="#111" tam={50}>A LOS 6 MESES · ENERO 2026</Chip>
      <Chip en={M.sesenta} hasta={M.extraño} x={540} y={510} tam={50}>≈ 60 MONOS</Chip>
      <Texto en={M.extraño - 0.05} hasta={M.empujaban - 0.2} top={430} tam={110}>UN <Caja>EXTRAÑO</Caja></Texto>
      <Chip en={M.empujaban} hasta={M.corría - 0.2} x={540} y={430} fondo={ROJO} tam={52}>LO EMPUJABAN</Chip>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. viral
const Viral: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const exp = at(M.explotó - 0.1, 0.4);
  const mill = at(M.millones - 0.2, 1.5);
  const cuenta = Math.round(lerp(12, 999, Math.pow(at(M.explotó, 4), 1.4)));
  const celulares: [number, number, number, number][] = [[540, 1000, 1.25, 0], [200, 860, 0.7, -14], [880, 860, 0.7, 12], [180, 1300, 0.62, 8], [900, 1320, 0.62, -9]];
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.0, 1.05]}>
        <Lienzo>
          <rect width={1080} height={1920} fill="#14121f" />
          <circle cx={540} cy={1000} r={700 * exp} fill="url(#brilloMagenta)" opacity={0.6} />
          {celulares.map(([x, y, k, r], i) =>
            i === 0 || mill > i * 0.2 ? (
              <g key={i} opacity={i === 0 ? 1 : Math.min(1, (mill - i * 0.2) * 4)}>
                <Celular x={x} y={y + Math.sin(t * 1.5 + i) * 10} k={i === 0 ? k : k * (0.8 + 0.2 * Math.min(1, (mill - i * 0.2) * 4))} rot={r} likes={i === 0 && exp > 0 ? `${cuenta}K` : ""} corazones={i === 0 ? exp * 14 : 6} semilla={`v${i}`} />
              </g>
            ) : null,
          )}
          {exp > 0 &&
            Array.from({ length: 22 }, (_, i) => {
              const a = (i / 22) * Math.PI * 2;
              const d = 300 + 700 * ((t - M.explotó) * 0.5 + random(`hd${i}`) * 0.3);
              const o = Math.max(0, 1 - (t - M.explotó) / 2.2);
              return <path key={i} d={corazon(540 + Math.cos(a) * d, 1000 + Math.sin(a) * d, 26 + random(`hr${i}`) * 20)} fill={i % 3 ? MAGENTA : ORO} opacity={o} />;
            })}
        </Lienzo>
      </Escenario>
      <Chip en={M.internet - 0.1} hasta={M.millones - 0.2} x={540} y={420} fondo={ORO} color="#111" tam={50}>5 DE FEBRERO DE 2026</Chip>
      <Chip en={M.millones} hasta={M.solos - 0.4} x={540} y={420} tam={50}>#HANGINTHEREPUNCH</Chip>
      <Chip en={M.arrastrar} hasta={M.solos - 0.4} x={540} y={510} tam={44} fondo={MAGENTA}>EL DOBLE DE VISITAS AL ZOO</Chip>
      <Texto en={M.solos - 0.3} top={430} tam={94}>EL MONITO DE<br />LOS QUE SE SIENTEN <Caja>SOLOS</Caja></Texto>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. amigos
const Amigos: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const juega = at(M.jugar - 0.2, 0.4);
  const come = at(M.comer26 - 0.2, 0.4);
  const fase = t * 1.6;
  const px = 540 + Math.sin(fase) * 220 * juega;
  const salto = Math.abs(Math.sin(fase * 3)) * 26 * juega;
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.0, 1.1]}>
        <Lienzo>
          <Camara cx={540} cy={1140} z={1.75}>
            <Montana luz="dia" />
            <MonosLejos />
            <Peluche x={lerp(500, 820, come)} y={1250} k={0.3} rot={-12} />
            {juega > 0 ? (
              <>
                <Macaco x={px - 140} y={1250 - Math.abs(Math.sin(fase * 3 + 1)) * 22} k={0.4} bebe={false} flip={Math.cos(fase) < 0} manos={[[-90, -120], [90, -120]]} semilla="a1" />
                <Macaco x={px + 150} y={1250 - Math.abs(Math.sin(fase * 3 + 2)) * 22} k={0.38} bebe={false} flip={Math.cos(fase) < 0} manos={[[-90, -120], [90, -120]]} semilla="a2" />
                <Macaco x={px} y={1250 - salto} k={0.36} flip={Math.cos(fase) < 0} manos={come > 0.5 ? [[-30, -190], [40, -190]] : [[-90, -130], [90, -130]]} semilla="pa" />
                {come > 0.5 && <circle cx={px + 3} cy={1250 - salto - 62} r={12} fill="#d7263d" />}
              </>
            ) : (
              <Abrazo x={520} y={1250} k={0.38} p={1} />
            )}
          </Camara>
        </Lienzo>
      </Escenario>
      <Chip en={M.lindo - 0.1} hasta={M.lugar - 0.3} x={540} y={420} fondo={ORO} color="#111" tam={50}>FEBRERO Y MARZO 2026</Chip>
      <Chip en={M.jugar} hasta={M.lugar - 0.3} x={540} y={510} tam={48}>JUEGA CON OTROS MONOS</Chip>
      <Chip en={M.comer26} hasta={M.lugar - 0.3} x={540} y={600} tam={44}>COME SOLO</Chip>
      <Sello en={M.lugar - 0.05} texto="ENCONTRÓ SU LUGAR" x={540} y={560} rot={-5} tam={84} color={VERDE} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8–10. se enferma (pasos)
const Enfermo: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const oscuro = at(M.cambió - 0.2, 1.2);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.0, 1.12]}>
        <Lienzo>
          <Camara cx={540} cy={1100} z={1.6}>
            <Montana luz="tarde" />
          </Camara>
          <rect width={1080} height={1920} fill="#0d1630" opacity={0.35 * oscuro} />
          <Macaco x={540} y={1330} k={0.95} triste={1} ojos={0.45 + 0.1 * Math.sin(t)} manos={[[-40, -110], [40, -110]]} semilla="en" />
          <Peluche x={820} y={1340} k={0.55} rot={-14} />
          <circle cx={290} cy={1310} r={34} fill="#d7263d" />
          <path d="M 290 1278 q 6 -18 18 -22" stroke="#3a6b2a" strokeWidth={6} fill="none" />
          {at(M.comer29 - 0.2, 0.3) > 0 && <Marca tipo="no" x={290} y={1210} tam={70} p={at(M.comer29 - 0.2, 0.4)} />}
        </Lienzo>
      </Escenario>
      <Pasos n={1} titulo="DECAÍDO Y SIN HAMBRE" />
      <Chip en={M.diciembre - 0.1} hasta={M.miércoles - 0.2} x={540} y={520} fondo={ORO} color="#111" tam={50}>DICIEMBRE 2026</Chip>
      <Chip en={M.miércoles} x={540} y={520} fondo={ORO} color="#111" tam={50}>MIÉRCOLES 9</Chip>
    </AbsoluteFill>
  );
};

const Parasito: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const lente = at(M.parásito30 - 0.4, 0.6);
  const chico = at(M.bichito - 0.2, 0.8);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.0, 1.06]}>
        <Lienzo>
          <rect width={1080} height={1920} fill="#101820" />
          {/* microscopio */}
          <g opacity={1 - lente * 0.85}>
            <rect x={470} y={1300} width={140} height={60} rx={10} fill="#c9d3da" />
            <rect x={380} y={1360} width={320} height={40} rx={12} fill="#9aa7b0" />
            <path d="M 600 1300 Q 700 1100 600 900" stroke="#c9d3da" strokeWidth={50} fill="none" strokeLinecap="round" />
            <rect x={470} y={760} width={90} height={260} rx={20} fill="#e6edf2" transform="rotate(-20, 515, 890)" />
            <rect x={430} y={1180} width={220} height={22} rx={6} fill="#7d8b95" />
          </g>
          <g opacity={lente}>
            <circle cx={540} cy={980} r={420} fill="#e9f3d6" />
            <circle cx={540} cy={980} r={420} fill="none" stroke="#000" strokeWidth={40} />
            <clipPath id="lente"><circle cx={540} cy={980} r={400} /></clipPath>
            <g clipPath="url(#lente)">
              {Array.from({ length: 14 }, (_, i) => (
                <circle key={i} cx={200 + random(`pz${i}`) * 680} cy={620 + random(`py${i}`) * 720} r={8 + random(`pr${i}`) * 22} fill="rgba(170,150,90,.25)" />
              ))}
              <Bichito x={540 + 30 * Math.sin(t)} y={980 + 20 * Math.cos(t * 0.8)} k={lerp(1.6, 0.9, chico)} t={t} rot={20} />
              {chico > 0.5 && <Bichito x={300} y={760} k={0.5} t={t + 1} rot={-30} />}
              {chico > 0.5 && <Bichito x={790} y={1220} k={0.45} t={t + 2} rot={60} />}
            </g>
          </g>
        </Lienzo>
      </Escenario>
      <Pasos n={2} titulo="UN PARÁSITO EN LA PANZA" />
      <Chip en={M.caca - 0.1} hasta={M.bichito - 0.2} x={540} y={520} tam={46}>ANÁLISIS DE CACA</Chip>
      <Chip en={M.parásito30} hasta={M.bichito - 0.2} x={540} y={1440} fondo="#6a8f3a" tam={52}>BALANTIDIUM COLI</Chip>
      <Chip en={M.bichito} x={540} y={520} tam={44} fondo="#6a8f3a">TAN CHIQUITO QUE NO SE VE A SIMPLE VISTA</Chip>
    </AbsoluteFill>
  );
};

const SueroEsc: React.FC = () => {
  const abs = useAbs();
  const t = abs / FPS;
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.05, 1.15]} origen="50% 60%">
        <Lienzo>
          <Hospital />
          <Suero x={860} y={700} t={t} hasta={[470, 1110]} />
          <ellipse cx={500} cy={1190} rx={300} ry={40} fill="#f6b2c4" />
          <g transform="translate(470, 1180) rotate(-80)">
            <Macaco x={0} y={0} k={0.7} ojos={0} triste={0.6} manos={[[-40, -90], [60, -120]]} semilla="su" />
          </g>
          <Peluche x={760} y={1185} k={0.48} rot={-10} />
        </Lienzo>
      </Escenario>
      <Pasos n={3} titulo="SUERO EN EL HOSPITAL DEL ZOO" />
      <Chip en={M.suero - 0.1} x={540} y={520} fondo={ORO} color="#111" tam={50}>JUEVES 10 · DOS SUEROS</Chip>
      <Chip en={M.sangre - 0.2} x={540} y={610} tam={44}>AGUA + REMEDIOS → SANGRE</Chip>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 11. el corazón
const LATIDOS = (LT as unknown as { latidos: number[] }).latidos;
const Monitor: React.FC<{ t: number; x: number; y: number; w: number; h: number }> = ({ t, x, y, w, h }) => {
  const ventana = 4;
  const puntos: string[] = [];
  for (let i = 0; i <= 200; i++) {
    const tt = t - ventana + (i / 200) * ventana;
    let v = 0;
    for (const l of LATIDOS) {
      const d = tt - l;
      if (d > -0.05 && d < 0.25) v += d < 0.03 ? -0.2 : d < 0.07 ? 1 : d < 0.11 ? -0.45 : 0.1 * Math.sin((d - 0.11) * 25);
    }
    puntos.push(`${x + 20 + (i / 200) * (w - 40)},${y + h * 0.55 - v * h * 0.35}`);
  }
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={24} fill="#061a12" stroke="#3d4f5c" strokeWidth={14} />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1={x + (i * w) / 8} y1={y} x2={x + (i * w) / 8} y2={y + h} stroke="#0f3324" strokeWidth={2} />)}
      <polyline points={puntos.join(" ")} fill="none" stroke="#38f28a" strokeWidth={7} strokeLinejoin="round" />
    </g>
  );
};

const Corazon: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const apaga = at(M.alcanzó, 1.6);
  const ultimo = [...LATIDOS].reverse().find((l) => t >= l) ?? -10;
  const late = Math.max(0, 1 - (t - ultimo) / 0.3);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.0, 1.1]}>
        <Lienzo>
          <Hospital luz={1 - apaga * 0.6} />
          <Monitor t={t} x={140} y={600} w={800} h={380} />
          <path d={corazon(540, 1170, 80 + late * 14)} fill={MAGENTA} opacity={(0.5 + late * 0.5) * (1 - apaga * 0.7)} />
          <rect width={1080} height={1920} fill="#000" opacity={apaga * 0.45} />
        </Lienzo>
      </Escenario>
      <Chip en={M.viernes - 0.1} hasta={M.alcanzó - 0.2} x={540} y={420} fondo={ORO} color="#111" tam={50}>VIERNES 11 DE DICIEMBRE</Chip>
      <Chip en={M.masajes} hasta={M.alcanzó - 0.2} x={540} y={1010} tam={44}>MASAJES Y REMEDIOS PARA EL CORAZÓN</Chip>
      <Texto en={M.alcanzó - 0.1} hasta={M.murió - 0.2} top={430} tam={130}>NO <Caja>ALCANZÓ</Caja></Texto>
      <Chip en={M.murió} x={540} y={420} tam={56}>MURIÓ A LAS 12:10</Chip>
      <Chip en={M.año36} x={540} y={520} fondo={ORO} color="#111" tam={50}>1 AÑO Y 4 MESES</Chip>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 12. por qué
const Porque: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const lupa = at(M.sospechan - 0.2, 1.0);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.0, 1.08]}>
        <Lienzo>
          <rect width={1080} height={1920} fill="#14121f" />
          <text x={540} y={1180} textAnchor="middle" fontFamily={TITULO} fontSize={620} fill={MAGENTA} opacity={0.22}>?</text>
          <Bichito x={540} y={960} k={1.1} t={t} rot={10} />
          <g transform={`translate(${lerp(820, 560, lupa)}, ${lerp(1300, 980, lupa)}) rotate(-30)`} opacity={lupa}>
            <circle r={190} fill="rgba(200,230,255,.15)" stroke="#e6edf2" strokeWidth={26} />
            <rect x={-26} y={200} width={52} height={260} rx={20} fill="#6b4a2b" />
          </g>
        </Lienzo>
      </Escenario>
      <Texto en={M.sabe37 - 0.2} hasta={M.sospechan - 0.3} top={430} tam={110}>TODAVÍA<br /><Caja>NO SE SABE</Caja></Texto>
      <Chip en={M.sospechan} x={540} y={430} tam={50}>SOSPECHA: EL PARÁSITO</Chip>
      <Chip en={M.investigando - 0.2} x={540} y={520} fondo={ORO} color="#111" tam={48}>EL ZOO SIGUE INVESTIGANDO</Chip>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 13. final
const Final: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const llega = at(M.peluche40 - 0.4, 1.0);
  const brillo = at(M.mamá41 - 0.2, 0.8);
  const recuerdo = at(M.mundo - 0.3, 0.6) * (1 - at(M.abrazo - 0.4, 0.6));
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.0, 1.18]} origen="50% 60%">
        <Lienzo>
          <rect width={1080} height={1920} fill="#0b1026" />
          <Estrellas t={t} />
          <circle cx={820} cy={330} r={90} fill="#fff4cf" opacity={0.9} />
          <circle cx={850} cy={310} r={80} fill="#0b1026" />
          <ellipse cx={540} cy={1200} rx={520} ry={500} fill="url(#lampara)" opacity={0.35 + 0.25 * brillo} />
          <Camara cx={450} cy={1170} z={1.55} cyPantalla={1060}>
            <ellipse cx={450} cy={1262} rx={330} ry={56} fill="#3b3550" />
            {/* Punch dormido, acurrucado */}
            <g transform="translate(470, 1250) rotate(-78)">
              <Macaco x={0} y={0} k={0.85} ojos={0} manos={[[40, -150], [90, -110]]} semilla="fi" />
            </g>
            <g opacity={llega}>
              <Peluche x={lerp(800, 540, llega)} y={1262} k={0.7} rot={-22} brazos={0.9} />
            </g>
          </Camara>
          {brillo > 0 && <path d={corazon(470, 760 - brillo * 40, 50)} fill={MAGENTA} opacity={brillo * 0.9 * (1 - recuerdo)} />}
          {recuerdo > 0 && (
            <g opacity={recuerdo}>
              <rect width={1080} height={1920} fill="#000" opacity={0.88} />
              <Macaco x={540} y={1250} k={0.8} triste={1} semilla="re" />
            </g>
          )}
        </Lienzo>
      </Escenario>
      <Chip en={M.peluche40 - 0.1} hasta={M.mundo - 0.3} x={540} y={430} fondo={NARANJA} tam={50}>SU PELUCHE, AL LADO</Chip>
      <Texto en={M.abrazara - 0.3} hasta={M.abrazo - 0.4} top={430} tam={100}>LLEGÓ <Caja>SIN</Caja><br />UN ABRAZO</Texto>
      <Texto en={M.abrazo - 0.1} hasta={LT.finVoz + 0.3} top={430} tam={100}>SE FUE CON<br />SU <Caja>ABRAZO</Caja></Texto>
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
      <AbsoluteFill style={{ background: "rgba(0,0,0,.4)" }} />
      <div style={{ position: "absolute", left: 40, top: 380, width: 1000, textAlign: "center", fontFamily: TITULO, color: "white" }}>
        <div style={{ fontSize: 66, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>PUNCH · 2025 – 2026</div>
        <div style={{ fontSize: 112, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          ¿QUÉ PELUCHE
          <br />
          TE ACOMPAÑÓ <Caja>A VOS?</Caja>
        </div>
        <div style={{ fontSize: 58, marginTop: 40, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>CONTAME EN LOS COMENTARIOS ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const CAPITULOS: Record<string, string> = {
  gancho: "EL MONITO DEL PELUCHE", nace: "UN BEBÉ SOLO", cuidadores: "LOS CUIDADORES", peluche: "POR QUÉ UN PELUCHE", montana: "LA MONTAÑA DE LOS MONOS",
  viral: "EL MUNDO LO CONOCE", amigos: "SU LUGAR", enfermo: "SE ENFERMA · PASO 1", parasito: "SE ENFERMA · PASO 2", suero: "SE ENFERMA · PASO 3",
  corazon: "EL ÚLTIMO DÍA", porque: "¿DE QUÉ MURIÓ?", final: "LA DESPEDIDA",
};
type Pastilla = [string, string, string];
const OK: Pastilla = ["✓ COMPROBADO", VERDE, "#06210f"];
const TEORIA: Pastilla = ["⚠ TEORÍA · EL CALOR, SEGÚN EL ZOO", ORO, "#111"];
const SOSPECHA: Pastilla = ["⚠ SOSPECHA DE LOS VETERINARIOS", ORO, "#111"];
const DUDOSO: Pastilla = ["⚠ DUDOSO · CAUSA EN ESTUDIO", ROJO, "#fff"];
const CERTEZA: Record<string, Pastilla | undefined> = {
  nace: OK, cuidadores: OK, peluche: OK, montana: OK, viral: OK, amigos: OK, enfermo: OK, parasito: SOSPECHA, suero: OK, corazon: OK, porque: DUDOSO, final: OK,
};
const Etiqueta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const esc = [...LT.escenas].reverse().find((e) => t >= e.inicio) ?? LT.escenas[0];
  const p = spring({ frame: f - s(esc.inicio), fps, config: { damping: 14, stiffness: 200 } });
  const q = spring({ frame: f - s(esc.inicio + 0.35), fps, config: { damping: 14, stiffness: 200 } });
  const capitulo = esc.id !== "gancho";
  const cert = t < LT.finVoz + 0.3 ? (esc.id === "nace" && t >= M.nadie8 - 0.3 ? TEORIA : CERTEZA[esc.id]) : undefined;
  return (
    <div style={{ position: "absolute", left: 0, top: 40, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div style={{ fontFamily: TITULO, fontSize: 72, lineHeight: 1, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2, boxShadow: "0 8px 24px rgba(0,0,0,.45)", textShadow: "0 2px 6px rgba(0,0,0,.35)" }}>
        HISTORIA REAL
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
    return d < 0 || d > 8 ? acc : Math.max(acc, 0.25 * (1 - d / 8));
  }, 0);
  return <AbsoluteFill style={{ background: "#fff", opacity: o, mixBlendMode: "screen" }} />;
};

const ESCENAS: Record<string, React.FC> = {
  gancho: Gancho, nace: Nace, cuidadores: Cuidadores, peluche: PelucheEsc, montana: MontanaEsc, viral: Viral, amigos: Amigos,
  enfermo: Enfermo, parasito: Parasito, suero: SueroEsc, corazon: Corazon, porque: Porque, final: Final,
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

/** Portada (un solo cuadro): Punch abrazado a su peluche en la montaña de los monos. */
export const Portada: React.FC = () => {
  useFuentes();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{fuentesCss}</style>
      <Lienzo>
        <Camara cx={500} cy={1150} z={3.4} cyPantalla={1270}>
          <Montana luz="tarde" />
          <Abrazo x={520} y={1250} k={0.42} p={1} ojos={1} triste={0.3} />
        </Camara>
      </Lienzo>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 900, background: "linear-gradient(180deg, rgba(0,0,0,.88), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 500, background: "linear-gradient(0deg, rgba(0,0,0,.75), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, top: 60, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 72, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2 }}>HISTORIA REAL</div>
      </div>
      <div style={{ position: "absolute", left: 30, top: 200, width: 1020, textAlign: "center", fontFamily: TITULO, color: "white", lineHeight: 1.2 }}>
        <div style={{ fontSize: 96, textShadow: contorno(6) }}>EL MONITO QUE SOLO</div>
        <div style={{ fontSize: 96, textShadow: contorno(6) }}>TENÍA UN PELUCHE</div>
        <div style={{ fontSize: 76, marginTop: 14, textShadow: contorno(5) }}>Y CÓMO SE NOS FUE</div>
        <div style={{ fontSize: 150, marginTop: 34 }}><Caja>PUNCH</Caja></div>
      </div>
      <Firma />
    </AbsoluteFill>
  );
};
