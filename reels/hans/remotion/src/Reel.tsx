/**
 * Reel "Hans, el caballo listo": el caballo de Berlín que "sabía" matemáticas y en realidad leía las caras
 * de la gente (Oskar Pfungst, 1907). Estilo "Misterio" con la etiqueta "CIENCIA": subtítulos grandes con la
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
    <div style={{ position: "absolute", left: 0, top, width: 1080, textAlign: "center", fontFamily: TITULO, fontSize: tam, lineHeight: 1.05, color, textShadow: contorno(6), transform: `scale(${1.8 - 0.8 * p})`, opacity: Math.min(1, p * 2) }}>
      {children}
    </div>
  );
};


// ---------------------------------------------------------------- dibujos: el patio de Berlín
type Luz = "dia" | "tarde" | "noche";
const CIELO: Record<Luz, [string, string, string]> = {
  dia: ["#d9c79c", "#efe2bf", "#8e7a5e"],
  tarde: ["#c98a52", "#f0c98a", "#7a5a40"],
  noche: ["#1c2230", "#3a3a48", "#3c3530"],
};
/** Patio de una casa de departamentos de Berlín, 1904: paredes con ventanas y piso de adoquines. */
const Patio: React.FC<{ luz?: Luz }> = ({ luz = "dia" }) => {
  const [c1, c2, pared] = CIELO[luz];
  const ventana = luz === "noche" ? "#d8a64a" : "#2e261e";
  return (
    <g>
      <defs>
        <linearGradient id={`cielo${luz}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient>
        <linearGradient id={`piso${luz}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6f5c46" /><stop offset="1" stopColor="#3b2f24" /></linearGradient>
      </defs>
      <rect x={-400} y={-400} width={3000} height={2800} fill={`url(#cielo${luz})`} />
      {/* pared del fondo */}
      <rect x={-400} y={80} width={3000} height={900} fill={pared} />
      {Array.from({ length: 15 }, (_, c) =>
        Array.from({ length: 5 }, (_, r) => {
          const x = -300 + c * 200;
          const y = 140 + r * 165;
          const prendida = luz === "noche" && random(`v${c}${r}`) > 0.55;
          return (
            <g key={`${c}-${r}`}>
              <rect x={x - 6} y={y - 6} width={102} height={132} fill="#000" opacity={0.18} />
              <rect x={x} y={y} width={90} height={120} fill={prendida ? ventana : "#2e261e"} opacity={prendida ? 0.95 : 0.85} />
              <line x1={x + 45} y1={y} x2={x + 45} y2={y + 120} stroke={pared} strokeWidth={6} />
              <line x1={x} y1={y + 50} x2={x + 90} y2={y + 50} stroke={pared} strokeWidth={6} />
              <rect x={x - 10} y={y + 120} width={110} height={10} fill="#000" opacity={0.25} />
            </g>
          );
        }),
      )}
      {[80, 300, 470, 640, 805].map((y) => <rect key={y} x={-400} y={y} width={3000} height={10} fill="#000" opacity={0.12} />)}
      {/* portón de madera */}
      <rect x={-120} y={700} width={220} height={280} fill="#3a2716" />
      <path d="M -120 700 Q -10 620 100 700 Z" fill="#3a2716" />
      <line x1={-10} y1={690} x2={-10} y2={980} stroke="#1e130a" strokeWidth={6} />
      {/* piso de adoquines */}
      <rect x={-400} y={970} width={3000} height={1500} fill={`url(#piso${luz})`} />
      {Array.from({ length: 16 }, (_, r) => {
        const y = 990 + r * r * 4.2 + r * 30;
        const alto = 10 + r * 2.6;
        return Array.from({ length: 34 }, (_, c) => (
          <ellipse key={`${r}-${c}`} cx={-380 + c * 90 + (r % 2) * 45} cy={y} rx={34 + r * 1.2} ry={alto * 0.42} fill="#000" opacity={0.13} />
        ));
      })}
      {luz === "noche" && <rect x={-400} y={-400} width={3000} height={2800} fill="#0b1020" opacity={0.35} />}
    </g>
  );
};

/** Pizarrón de escuela con tiza. */
const Pizarron: React.FC<{ x: number; y: number; w: number; h: number; texto?: string; revela?: number; tam?: number }> = ({ x, y, w, h, texto = "", revela = 1, tam = 120 }) => (
  <g transform={`translate(${x}, ${y})`}>
    <line x1={30} y1={h} x2={-10} y2={h + 260} stroke="#4a3220" strokeWidth={14} />
    <line x1={w - 30} y1={h} x2={w + 10} y2={h + 260} stroke="#4a3220" strokeWidth={14} />
    <rect x={-16} y={-16} width={w + 32} height={h + 32} rx={8} fill="#6b4a2b" />
    <rect x={0} y={0} width={w} height={h} fill="#22302a" />
    <rect x={0} y={0} width={w} height={h} fill="#fff" opacity={0.04} />
    <text x={w / 2} y={h / 2 + tam * 0.33} textAnchor="middle" fontFamily={MANO} fontSize={tam} fill="#f4f1e8" opacity={0.95}>
      {texto.slice(0, Math.ceil(texto.length * Math.min(1, revela)))}
    </text>
  </g>
);

// ---------------------------------------------------------------- dibujos: Hans
const PELO = "#5a3320";
const PELO_OSCURO = "#341c10";
const CRIN = "#1c110a";
/**
 * Hans de perfil, mirando a la derecha. Origen: centro del cuerpo; las patas tocan el piso en y = 330.
 * `pata` (0..1) levanta la mano derecha; `cabeza` en grados (positivo baja la cabeza); `anteojeras` tapa el costado del ojo.
 */
const Caballo: React.FC<{ x: number; y: number; k?: number; pata?: number; cabeza?: number; anteojeras?: boolean; sombra?: boolean; silueta?: string }> = ({
  x, y, k = 1, pata = 0, cabeza = 0, anteojeras = false, sombra = true, silueta,
}) => {
  const f = useCurrentFrame();
  const resp = Math.sin(f / 18) * 1.5;
  const cola = Math.sin(f / 22) * 4;
  const c = silueta ?? PELO;
  const co = silueta ?? PELO_OSCURO;
  const cr = silueta ?? CRIN;
  const Pata: React.FC<{ px: number; color: string; levanta?: number }> = ({ px, color, levanta = 0 }) => (
    <g transform={`rotate(${-28 * levanta}, ${px}, 60)`}>
      <path d={`M ${px - 20} 40 L ${px + 20} 40 L ${px + 14} 190 L ${px - 12} 190 Z`} fill={color} />
      <g transform={`rotate(${75 * levanta}, ${px + 1}, 190)`}>
        <path d={`M ${px - 12} 186 L ${px + 14} 186 L ${px + 10} 300 L ${px - 9} 300 Z`} fill={color} />
        <path d={`M ${px - 13} 300 L ${px + 13} 300 L ${px + 16} 330 L ${px - 15} 330 Z`} fill={silueta ?? "#1a120c"} />
      </g>
    </g>
  );
  return (
    <g transform={`translate(${x}, ${y}) scale(${k})`}>
      {sombra && <ellipse cx={20} cy={334} rx={300} ry={26} fill="#000" opacity={0.35} />}
      {/* cola */}
      <path d={`M -200 -50 C ${-270 + cola} 0 ${-280 + cola} 120 ${-250 + cola * 2} 220 C ${-235 + cola} 150 ${-225} 40 -190 -20 Z`} fill={cr} />
      {/* patas de atrás y de adelante (las del fondo, más oscuras) */}
      <Pata px={-120} color={co} />
      <Pata px={175} color={co} />
      {/* cuerpo */}
      <path d={`M -210 -30 C -220 -100 -120 ${-115 + resp} 0 ${-110 + resp} C 100 ${-108 + resp} 170 -110 205 -60 C 230 -20 220 60 180 85 C 100 110 -80 110 -170 85 C -215 70 -215 20 -210 -30 Z`} fill={c} />
      {!silueta && <path d="M -150 -80 C -60 -100 80 -100 160 -80" stroke="#fff" strokeOpacity={0.12} strokeWidth={22} fill="none" strokeLinecap="round" />}
      <Pata px={-160} color={c} />
      <Pata px={140} color={c} levanta={pata} />
      {/* cuello y cabeza */}
      <g transform={`rotate(${cabeza}, 170, -80)`}>
        <path d="M 110 -90 C 150 -160 200 -230 250 -262 L 312 -205 C 280 -150 250 -80 225 -10 C 190 10 140 -20 110 -90 Z" fill={c} />
        <path d="M 120 -100 C 160 -170 205 -235 250 -268 L 262 -255 C 215 -220 170 -160 140 -80 Z" fill={cr} />
        <path d="M 245 -262 C 285 -298 335 -280 365 -236 L 428 -150 C 440 -128 424 -108 400 -108 C 372 -108 344 -122 318 -146 L 262 -192 C 240 -212 232 -244 245 -262 Z" fill={c} />
        <path d="M 262 -265 L 255 -318 L 290 -276 Z" fill={co} />
        {!silueta && <path d="M 300 -262 L 312 -246 L 296 -240 Z" fill="#f2ead8" />}
        {!silueta && <ellipse cx={322} cy={-220} rx={13} ry={11} fill="#0d0805" />}
        {!silueta && <circle cx={326} cy={-224} r={3.5} fill="#fff" opacity={0.8} />}
        {!silueta && <ellipse cx={410} cy={-132} rx={8} ry={5} fill="#120a06" />}
        {/* cabezada (riendas simples) */}
        {!silueta && <path d="M 268 -250 L 300 -150 M 300 -150 L 390 -170" stroke="#2a1a10" strokeWidth={7} fill="none" />}
        {anteojeras && <path d="M 300 -252 L 352 -236 L 348 -196 L 296 -206 Z" fill="#151515" stroke="#3a3a3a" strokeWidth={4} />}
      </g>
    </g>
  );
};

/** Levantada de la pata (0..1) según los golpes de casco de la línea de tiempo. */
const levantada = (t: number, cascos: number[]) =>
  cascos.reduce((acc, c) => {
    const d = Math.abs(t - (c - 0.15));
    return Math.max(acc, d < 0.15 ? 1 - d / 0.15 : 0);
  }, 0);

/** Polvo que salta del piso en cada golpe. */
const Polvo: React.FC<{ x: number; y: number; cascos: number[]; k?: number }> = ({ x, y, cascos, k = 1 }) => {
  const t = useAbs() / FPS;
  const c = cascos.filter((c) => t >= c && t < c + 0.6).pop();
  if (c === undefined) return null;
  const p = (t - c) / 0.6;
  return (
    <g transform={`translate(${x}, ${y}) scale(${k})`} opacity={1 - p}>
      {[-1, -0.5, 0.5, 1].map((d) => <circle key={d} cx={d * 60 * (0.4 + p)} cy={-20 * p - Math.abs(d) * 10} r={14 + 20 * p} fill="#cdb894" opacity={0.6} />)}
    </g>
  );
};

// ---------------------------------------------------------------- dibujos: personas
type Sombrero = "bombin" | "galera" | "ala" | "casco" | "dama" | "nada";
/**
 * Persona de 1904 de perfil, mirando a la izquierda. Origen: los pies. Mide unos 540 de alto.
 * `inclina` (grados) dobla el cuerpo hacia adelante; `cabeza` (grados, negativo = levanta el mentón).
 */
const Persona: React.FC<{
  x: number; y: number; k?: number; sombrero?: Sombrero; barba?: boolean; lentes?: boolean; mujer?: boolean; saco?: string; largo?: boolean;
  inclina?: number; cabeza?: number; brazo?: "abajo" | "puntero" | "cuaderno" | "oido" | "boca"; silueta?: string; opacidad?: number; espejo?: boolean;
}> = ({ x, y, k = 1, sombrero = "bombin", barba, lentes, mujer, saco = "#2b2b30", largo, inclina = 0, cabeza = 0, brazo = "abajo", silueta, opacidad = 1, espejo }) => {
  const piel = silueta ?? "#e6c29c";
  const tela = silueta ?? saco;
  const oscuro = silueta ?? "#16161a";
  const blanco = silueta ?? "#f3efe6";
  const hem = largo ? -150 : -215;
  return (
    <g transform={`translate(${x}, ${y}) scale(${espejo ? -k : k}, ${k})`} opacity={opacidad}>
      <ellipse cx={0} cy={4} rx={80} ry={12} fill="#000" opacity={silueta ? 0 : 0.3} />
      {mujer ? (
        <path d="M -30 -260 L 30 -260 L 85 0 L -90 0 Z" fill={tela} />
      ) : (
        <g>
          <rect x={-34} y={-240} width={30} height={240} fill={oscuro} />
          <rect x={6} y={-240} width={30} height={240} fill={oscuro} />
          <ellipse cx={-30} cy={-6} rx={30} ry={10} fill={silueta ?? "#0d0d0d"} />
          <ellipse cx={14} cy={-6} rx={28} ry={10} fill={silueta ?? "#0d0d0d"} />
        </g>
      )}
      <g transform={`rotate(${-inclina}, 0, -235)`}>
        {/* torso */}
        <path d={`M -56 -430 C -66 -380 -70 -300 -74 ${hem} L 74 ${hem} C 70 -300 66 -380 56 -430 Z`} fill={mujer ? silueta ?? "#e9e2d2" : tela} />
        {mujer && <rect x={-46} y={-270} width={92} height={16} fill={silueta ?? "#3a2f40"} />}
        {!mujer && <path d="M -18 -432 L 0 -380 L 18 -432 Z" fill={blanco} />}
        {!mujer && <path d="M -6 -420 L 6 -420 L 3 -380 L -3 -380 Z" fill={silueta ?? "#6b1f24"} />}
        {/* brazo */}
        {brazo === "abajo" && <path d="M -44 -415 C -64 -350 -70 -300 -66 -250 L -42 -250 C -40 -300 -30 -350 -22 -400 Z" fill={tela} />}
        {brazo === "abajo" && <circle cx={-54} cy={-242} r={15} fill={piel} />}
        {brazo === "puntero" && (
          <g>
            <path d="M -40 -415 L -150 -470 L -140 -492 L -24 -438 Z" fill={tela} />
            <circle cx={-152} cy={-482} r={15} fill={piel} />
            <line x1={-152} y1={-482} x2={-330} y2={-640} stroke={silueta ?? "#c9a46a"} strokeWidth={7} strokeLinecap="round" />
          </g>
        )}
        {brazo === "cuaderno" && (
          <g>
            <path d="M -40 -415 L -96 -340 L -76 -326 L -22 -396 Z" fill={tela} />
            <rect x={-150} y={-372} width={74} height={92} rx={4} fill={silueta ?? "#efe7d4"} stroke={silueta ?? "#7a6a50"} strokeWidth={3} transform="rotate(-12, -113, -326)" />
            <circle cx={-88} cy={-330} r={14} fill={piel} />
          </g>
        )}
        {brazo === "oido" && (
          <g>
            <path d="M -40 -415 L -86 -455 L -74 -474 L -24 -438 Z" fill={tela} />
            <circle cx={-84} cy={-470} r={14} fill={piel} />
          </g>
        )}
        {brazo === "boca" && (
          <g>
            <path d="M -40 -415 L -70 -440 L -56 -458 L -22 -432 Z" fill={tela} />
            <circle cx={-62} cy={-458} r={14} fill={piel} />
          </g>
        )}
        {/* cabeza */}
        <g transform={`rotate(${cabeza}, 0, -440)`}>
          <rect x={-14} y={-450} width={28} height={24} fill={piel} />
          {mujer && <circle cx={30} cy={-500} r={26} fill={silueta ?? "#4a2f1e"} />}
          <circle cx={0} cy={-488} r={44} fill={piel} />
          <circle cx={-42} cy={-484} r={11} fill={piel} />
          {!silueta && <circle cx={-22} cy={-494} r={4.5} fill="#1a1410" />}
          {!silueta && <circle cx={12} cy={-486} r={9} fill="#d9ae86" />}
          {barba && <path d="M -44 -478 C -50 -420 -30 -360 -2 -350 C 10 -380 30 -430 40 -470 C 10 -455 -20 -460 -44 -478 Z" fill={silueta ?? "#eeeae2"} />}
          {barba && !silueta && <path d="M -36 -506 L -10 -510" stroke="#eeeae2" strokeWidth={6} strokeLinecap="round" />}
          {!barba && !mujer && !silueta && <path d="M -40 -470 C -30 -466 -22 -468 -16 -472" stroke="#3a2a1e" strokeWidth={4} fill="none" />}
          {lentes && <circle cx={-24} cy={-494} r={12} fill="none" stroke={silueta ?? "#222"} strokeWidth={3.5} />}
          {lentes && <line x1={-12} y1={-494} x2={14} y2={-498} stroke={silueta ?? "#222"} strokeWidth={3} />}
          {sombrero === "bombin" && <g fill={silueta ?? "#141414"}><ellipse cx={0} cy={-520} rx={62} ry={11} /><path d="M -42 -520 C -42 -585 42 -585 42 -520 Z" /></g>}
          {sombrero === "galera" && <g fill={silueta ?? "#111"}><ellipse cx={0} cy={-520} rx={60} ry={10} /><rect x={-38} y={-610} width={76} height={92} rx={6} /></g>}
          {sombrero === "ala" && <g fill={silueta ?? "#111"}><ellipse cx={0} cy={-518} rx={92} ry={15} /><path d="M -46 -520 C -48 -575 48 -575 46 -520 Z" /></g>}
          {sombrero === "casco" && <g fill={silueta ?? "#1b1b1b"}><path d="M -48 -515 C -48 -565 48 -565 48 -515 Z" /><path d="M -6 -560 L 0 -598 L 6 -560 Z" fill={silueta ?? "#b8a060"} /><rect x={-52} y={-520} width={104} height={8} /></g>}
          {sombrero === "dama" && <g><ellipse cx={0} cy={-524} rx={96} ry={16} fill={silueta ?? "#5a3a4a"} /><path d="M -44 -526 C -44 -575 44 -575 44 -526 Z" fill={silueta ?? "#5a3a4a"} /><path d="M 20 -560 C 60 -610 90 -600 110 -580" stroke={silueta ?? "#e8e0d0"} strokeWidth={10} fill="none" strokeLinecap="round" /></g>}
          {sombrero === "nada" && !mujer && <path d="M -40 -510 C -30 -540 30 -545 44 -500 L 40 -480 C 30 -505 -10 -512 -40 -510 Z" fill={silueta ?? "#2a1d14"} />}
        </g>
      </g>
    </g>
  );
};

/** Público: siluetas de cabezas y hombros con sombreros, en primer plano y a contraluz. */
const Publico: React.FC<{ y: number; n?: number; color?: string; semilla?: string }> = ({ y, n = 9, color = "#1a130d", semilla = "p" }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = -40 + (i * 1160) / (n - 1) + (random(`${semilla}x${i}`) - 0.5) * 40;
        const k = 0.75 + random(`${semilla}k${i}`) * 0.35;
        const tipos: Sombrero[] = ["bombin", "galera", "dama", "bombin", "nada", "ala"];
        const sb = tipos[Math.floor(random(`${semilla}s${i}`) * tipos.length)];
        const bob = Math.sin(f / 14 + i) * 4;
        return <Persona key={i} x={x} y={y + 380 * k + bob} k={k} sombrero={sb} mujer={sb === "dama"} silueta={color} espejo={random(`${semilla}e${i}`) > 0.5} />;
      })}
    </g>
  );
};

/** Ojo de Hans en primerísimo plano; en el brillo se refleja una cara (`reflejo` 0..1) que puede relajarse (`relaja`). */
const OjoCaballo: React.FC<{ reflejo?: number; relaja?: number; parpadeo?: number }> = ({ reflejo = 0, relaja = 0, parpadeo = 0 }) => {
  const abre = 1 - parpadeo;
  return (
    <g>
      <defs>
        <radialGradient id="cueroOjo" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#6a3d24" /><stop offset="1" stopColor="#24140b" /></radialGradient>
        <radialGradient id="globoOjo" cx="45%" cy="40%" r="65%"><stop offset="0" stopColor="#3a2416" /><stop offset="0.55" stopColor="#140b06" /><stop offset="1" stopColor="#000" /></radialGradient>
        <clipPath id="formaOjo"><path d={`M 170 860 C 330 ${860 - 300 * abre} 760 ${860 - 300 * abre} 910 860 C 760 ${860 + 230 * abre} 330 ${860 + 230 * abre} 170 860 Z`} /></clipPath>
      </defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill="url(#cueroOjo)" />
      {Array.from({ length: 160 }, (_, i) => {
        const x = random(`px${i}`) * 1080;
        const yy = random(`py${i}`) * 1920;
        return <line key={i} x1={x} y1={yy} x2={x + 26} y2={yy + 40} stroke="#000" strokeOpacity={0.18} strokeWidth={3} />;
      })}
      <path d="M 120 860 C 300 500 780 500 960 860" stroke="#1a0e07" strokeWidth={46} fill="none" strokeLinecap="round" />
      <g clipPath="url(#formaOjo)">
        <rect x={150} y={500} width={780} height={700} fill="url(#globoOjo)" />
        <ellipse cx={540} cy={850} rx={250} ry={230} fill="none" stroke="#4a2a14" strokeWidth={26} opacity={0.6} />
        {/* reflejo: una ventana con luz y, delante, la silueta de quien le pregunta */}
        <rect x={370} y={640} width={340} height={420} rx={30} fill="#ffe9bf" opacity={0.1 + 0.3 * reflejo} filter="url(#blurSuave)" />
        {reflejo > 0 && (
          <g opacity={reflejo}>
            <Persona x={540} y={1215} k={0.8} sombrero="bombin" silueta="#070403" cabeza={-12 * relaja} inclina={8 * (1 - relaja)} espejo />
          </g>
        )}
        <ellipse cx={360} cy={730} rx={40} ry={22} fill="#fff" opacity={0.75} transform="rotate(-25, 360, 730)" />
      </g>
      {Array.from({ length: 14 }, (_, i) => {
        const p = i / 13;
        const x = 200 + p * 680;
        const yy = 860 - Math.sin(p * Math.PI) * 280 * abre;
        return <path key={i} d={`M ${x} ${yy} q ${-10 + p * 20} -60 ${-30 + p * 60} -80`} stroke="#0c0704" strokeWidth={7} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Contador grande de golpes de casco, arriba a la derecha. */
const Contador: React.FC<{ cascos: number[]; desde: number; hasta?: number; x?: number; y?: number; color?: string }> = ({ cascos, desde, hasta, x = 880, y = 440, color = ORO }) => {
  const abs = useAbs();
  const { fps } = useVideoConfig();
  const t = abs / FPS;
  if (t < desde || (hasta !== undefined && t > hasta)) return null;
  const pasados = cascos.filter((c) => c <= t);
  const n = pasados.length;
  const ultimo = pasados[n - 1];
  const pop = ultimo === undefined ? 1 : spring({ frame: abs - s(ultimo), fps, config: { damping: 9, stiffness: 300 } });
  const entra = spring({ frame: abs - s(desde), fps, config: { damping: 12, stiffness: 200 } });
  return (
    <div style={{ position: "absolute", left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: 999, background: "rgba(10,12,18,.85)", border: `8px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", transform: `scale(${entra * (1.25 - 0.25 * pop)})`, boxShadow: "0 16px 40px rgba(0,0,0,.6)" }}>
      <div style={{ fontFamily: TITULO, fontSize: 130, lineHeight: 1, color: "white" }}>{n}</div>
      <div style={{ fontFamily: TITULO, fontSize: 30, color, letterSpacing: 2, marginTop: -6 }}>GOLPES</div>
    </div>
  );
};

/** Línea de mirada punteada que va de un punto a otro (lo que Hans mira). */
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

// ---------------------------------------------------------------- posiciones fijas del patio
const HX = 300, HY = 850; // Hans
const OJO = (hx: number, hy: number, k: number): [number, number] => [hx + 322 * k, hy - 220 * k];
/** Centro de la cabeza de una Persona (mirando a la izquierda) según cuánto se inclina. */
const cabezaDe = (x: number, y: number, k: number, inclina: number): [number, number] => {
  const a = (inclina * Math.PI) / 180;
  return [x - k * 253 * Math.sin(a), y - k * (235 + 253 * Math.cos(a))];
};
const CASCOS = LT.cascos as number[];
const VON_OSTEN = { sombrero: "ala" as Sombrero, barba: true, saco: "#1d1b1f", largo: true };
const PFUNGST = { sombrero: "nada" as Sombrero, lentes: true, saco: "#5b5d66" };

// ---------------------------------------------------------------- 1. gancho
const Gancho: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const zoomOjo = at(M.secreto - 0.1, 1.3);
  const ojo = at(M.secreto + 0.9, 0.5);
  const [ox, oy] = OJO(HX, HY, 1);
  const z = lerp(interpolate(t, [0, M.secreto], [1.08, 0.97], clamp), 9, Math.pow(zoomOjo, 2.2));
  const cx = lerp(540, ox, zoomOjo);
  const cy = lerp(830, oy, zoomOjo);
  const quinto = CASCOS[4];
  const pizarra = t >= quinto + 0.05 ? "2 + 3 = 5" : "2 + 3 = ?";
  return (
    <AbsoluteFill>
      <Escenario zoom={[1, 1.03]}>
        <Lienzo>
          {ojo < 1 && (
            <Camara cx={cx} cy={cy} z={z}>
              <Patio />
              <Pizarron x={620} y={300} w={400} h={210} texto={pizarra} revela={at(M.dos2 - 0.2, 0.9)} tam={110} />
              <Persona x={930} y={1180} {...VON_OSTEN} brazo="puntero" />
              <Caballo x={HX} y={HY} pata={levantada(t, CASCOS)} cabeza={-4 + 3 * Math.sin(abs / 20)} />
              <Polvo x={HX + 140} y={HY + 330} cascos={CASCOS} />
              <Publico y={1330} n={8} />
            </Camara>
          )}
          {ojo > 0 && (
            <g opacity={ojo}>
              <Camara cx={540} cy={860} z={interpolate(t, [M.secreto + 0.9, M.cara4 + 2], [1.5, 1.15], clamp)} cyPantalla={860}>
                <OjoCaballo reflejo={at(M.cara4 - 0.3, 0.6)} />
              </Camara>
            </g>
          )}
        </Lienzo>
      </Escenario>
      <Contador cascos={CASCOS.slice(0, 5)} desde={M.golpea - 0.1} hasta={M.alemania} x={170} y={560} />
      <Sello en={quinto + 0.1} hasta={M.secreto} texto="¡ACERTÓ!" x={540} y={1150} rot={-6} tam={80} color={VERDE} />
      <Chip en={M.alemania} hasta={M.secreto} x={540} y={420} fondo={ORO} color="#111" tam={54}>ALEMANIA · 1904</Chip>
      <Chip en={M.científicos} hasta={M.secreto} x={540} y={510} tam={48}>HASTA LOS CIENTÍFICOS</Chip>
      <Texto en={M.cara4 - 0.05} top={400} tam={112}>EL SECRETO ESTABA<br />EN TU <Caja>CARA</Caja></Texto>
      {abs < s(0.4) && <AbsoluteFill style={{ background: "#000", opacity: 1 - abs / s(0.4) }} />}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. el maestro
const Maestro: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const z = interpolate(t, [ESC.maestro.inicio, M.wilhelm, M.animales, ESC.pata.inicio], [0.95, 1.2, 1.2, 1.0], clamp);
  const cx = interpolate(t, [ESC.maestro.inicio, M.wilhelm, M.animales], [540, 820, 560], clamp);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1, 1.04]}>
        <Lienzo>
          <Camara cx={cx} cy={800} z={z} cyPantalla={930}>
            <Patio />
            <Pizarron x={620} y={300} w={400} h={210} texto={t >= M.escuela - 0.3 ? "1 + 1 = 2" : ""} revela={at(M.escuela - 0.3, 0.8)} tam={110} />
            <Persona x={930} y={1180} {...VON_OSTEN} brazo="puntero" cabeza={-3 * Math.sin(abs / 25)} />
            <Caballo x={HX} y={HY} cabeza={t > M.animales ? 6 * Math.sin((t - M.animales) * 3) * at(M.animales, 0.3) : 0} />
          </Camara>
        </Lienzo>
      </Escenario>
      <Chip en={M.berlín} hasta={M.wilhelm - 0.2} x={540} y={420} fondo={ORO} color="#111" tam={56}>BERLÍN · 1904</Chip>
      <Ficha en={M.wilhelm} hasta={M.animales + 0.2} lineas={["EL DUEÑO", "Wilhelm von Osten", "profesor de matemáticas"]} x={60} y={400} ancho={640} tam={44} />
      <Chip en={M.escuela} x={540} y={420} tam={50}>HANS, EL ALUMNO</Chip>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. cómo contestaba
const Pata: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const aleja = at(M.sumaba - 0.4, 1.2);
  const z = lerp(1.7, 0.97, aleja);
  const cx = lerp(HX + 160, 540, aleja);
  const cy = lerp(980, 820, aleja);
  const misCascos = CASCOS.slice(5, 8);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1, 1.03]}>
        <Lienzo>
          <Camara cx={cx} cy={cy} z={z}>
            <Patio />
            <Persona x={930} y={1180} {...VON_OSTEN} brazo="abajo" />
            <Caballo x={HX} y={HY} pata={levantada(t, misCascos)} />
            <Polvo x={HX + 140} y={HY + 330} cascos={misCascos} />
            {t > M.entrada - 0.5 && <Publico y={1330} n={9} semilla="q" />}
          </Camara>
        </Lienzo>
      </Escenario>
      <Chip en={M.golpe9} hasta={M.sumaba - 0.3} x={540} y={420} tam={60}>1 GOLPE = 1</Chip>
      <Chip en={M.dos9} hasta={M.sumaba - 0.3} x={540} y={530} tam={60} fondo={ORO} color="#111">2 GOLPES = 2</Chip>
      <Chip en={M.sumaba} hasta={M.entrada - 0.2} x={300} y={420} tam={50}>SUMAR Y RESTAR</Chip>
      <Chip en={M.hora} hasta={M.entrada - 0.2} x={780} y={420} tam={50}>LA HORA</Chip>
      <Chip en={M.monedas} hasta={M.entrada - 0.2} x={540} y={520} tam={50} fondo={ORO} color="#111">LAS MONEDAS</Chip>
      <Sello en={M.entrada} texto="ENTRADA GRATIS" x={540} y={520} rot={-5} tam={84} color={ORO} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. los expertos
const EXPERTOS: { x: number; y: number; k: number; sombrero: Sombrero; saco: string; barba?: boolean }[] = Array.from({ length: 13 }, (_, i) => {
  const fila = i < 7 ? 0 : 1;
  const j = fila ? i - 7 : i;
  const tipos: Sombrero[] = ["galera", "bombin", "casco", "galera", "bombin", "nada", "galera"];
  const sacos = ["#2b2b30", "#3a3228", "#2d3a4a", "#1f1f24", "#4a4038", "#33363d", "#2a2620"];
  return { x: fila ? 1280 + j * 140 : 1210 + j * 130, y: fila ? 1200 : 1080, k: fila ? 0.72 : 0.6, sombrero: tipos[(i * 3) % 7], saco: sacos[i % 7], barba: i % 5 === 2 };
});
const ETIQUETAS: [string, number, string][] = [["VETERINARIO", 1, "veterinario"], ["DUEÑO DE UN CIRCO", 4, "circo"], ["DIRECTOR DEL ZOOLÓGICO", 9, "zoológico"], ["MAESTROS", 11, "maestros"]];
const Comision: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const mira = at(M.pata14 - 0.6, 1.2);
  const desc = at(M.desconocido - 0.3, 0.8);
  const cx = lerp(1650, 820, mira);
  const z = lerp(1.0, 0.82, mira);
  const enPantalla = (x: number, y: number) => ({ x: 540 + (x - cx) * z, y: 900 + (y - 880) * z });
  const lupa = t < M.pata14 ? null : t < M.dueño14 ? [HX + 150, HY + 250] : t < M.público ? [930, 700] : t < M.trampa15 ? [1290, 760] : null;
  const lp = lupa ? enPantalla(lupa[0], lupa[1]) : null;
  return (
    <AbsoluteFill>
      <Escenario zoom={[1, 1.03]}>
        <Lienzo>
          <Camara cx={cx} cy={880} z={z}>
            <Patio />
            <Persona x={930} y={1180} {...VON_OSTEN} opacidad={1 - desc} />
            {desc > 0 && <Persona x={930} y={1180} sombrero="bombin" saco="#4a4f63" opacidad={desc} />}
            <Caballo x={HX} y={HY} pata={0} />
            {EXPERTOS.map((e, i) => <Persona key={i} x={e.x} y={e.y} k={e.k} sombrero={e.sombrero} saco={e.saco} barba={e.barba} brazo={i % 3 === 0 ? "cuaderno" : "abajo"} />)}
          </Camara>
        </Lienzo>
      </Escenario>
      {ETIQUETAS.map(([texto, i, m]) => {
        const e = EXPERTOS[i];
        const p = enPantalla(e.x, e.y - 560 * e.k);
        return <Chip key={texto} en={M[m]} hasta={M.pata14 - 0.6} x={p.x} y={p.y - 60} tam={34} fondo={ORO} color="#111">{texto}</Chip>;
      })}
      <Chip en={M.trece} hasta={M.pata14 - 0.6} x={540} y={420} tam={64}>13 EXPERTOS</Chip>
      {lp && (
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <g transform={`translate(${lp.x}, ${lp.y})`}>
            <circle r={110} fill="rgba(255,255,255,.12)" stroke="#e8d9b0" strokeWidth={14} />
            <line x1={78} y1={78} x2={170} y2={170} stroke="#4a3220" strokeWidth={26} strokeLinecap="round" />
          </g>
        </svg>
      )}
      <Sello en={M.trampa15} hasta={M.desconocido - 0.3} texto="NO HAY TRAMPA" x={540} y={520} rot={-6} tam={96} color={VERDE} />
      <Chip en={M.trampa15 + 0.4} hasta={M.desconocido - 0.3} x={540} y={640} tam={44}>SEPTIEMBRE DE 1904</Chip>
      <Chip en={M.desconocido} x={540} y={420} tam={54} fondo={ORO} color="#111">¿Y SI PREGUNTA UN DESCONOCIDO?</Chip>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. el detective
const Detective: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const k = 1.1;
  const [ox, oy] = OJO(HX, HY, 1);
  const [px, py] = cabezaDe(900, 1200, k, 8);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.05, 1.12]}>
        <Lienzo>
          <Camara cx={640} cy={820} z={1.05}>
            <Patio luz="tarde" />
            <Caballo x={HX} y={HY} />
            <Persona x={900} y={1200} k={k} {...PFUNGST} brazo="cuaderno" inclina={8} cabeza={4 * Math.sin(abs / 20)} />
            <Mirada x1={px - 40} y1={py} x2={ox} y2={oy} p={at(M.respuesta18 - 0.4, 0.8)} color={ORO} />
          </Camara>
        </Lienzo>
      </Escenario>
      <Chip en={M.duda} hasta={M.pfungst - 0.2} x={540} y={420} tam={56}>CARL STUMPF SE QUEDA CON LA DUDA</Chip>
      <Ficha en={M.pfungst} hasta={M.respuesta18 - 0.6} lineas={["EL DETECTIVE", "Oskar Pfungst", "estudiante de psicología"]} x={60} y={400} ancho={660} tam={44} />
      <Texto en={M.respuesta18 - 0.1} top={400} tam={92}>¿DE DÓNDE SALE<br />LA <Caja>RESPUESTA</Caja>?</Texto>
      {t < 0 && null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6 a 8. las tres pruebas
const MarcaSvg: React.FC<{ en: number; tipo: "si" | "no"; x: number; y: number; tam?: number }> = ({ en, tipo, x, y, tam = 150 }) => {
  const at = useAt();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <Marca tipo={tipo} x={x} y={y} tam={tam} p={at(en, 0.4)} />
    </svg>
  );
};

const Prueba1: React.FC = () => {
  const abs = useAbs();
  const t = abs / FPS;
  const tic = [M.dueño19 + 0.2, M.dueño19 + 0.55, M.dueño19 + 0.9];
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.02, 1.1]}>
        <Lienzo>
          <Camara cx={640} cy={820} z={1.05}>
            <Patio />
            <Pizarron x={620} y={300} w={400} h={210} texto="2 + 1 = ?" tam={110} />
            <Persona x={930} y={1180} sombrero="bombin" saco="#4a4f63" brazo="puntero" />
            <Persona x={1250} y={1060} k={0.7} {...PFUNGST} brazo="cuaderno" />
            <Caballo x={HX} y={HY} pata={levantada(t, tic)} />
            <Polvo x={HX + 140} y={HY + 330} cascos={tic} />
          </Camara>
        </Lienzo>
      </Escenario>
      <Pasos n={1} titulo="PREGUNTA OTRA PERSONA" />
      <MarcaSvg en={M.igual} tipo="si" x={540} y={560} />
      <Texto en={M.truco20} top={680} tam={84}>NO ES TRUCO<br />DEL <Caja>DUEÑO</Caja></Texto>
    </AbsoluteFill>
  );
};

/** Globo de diálogo con un número tapado. */
const Globo: React.FC<{ x: number; y: number; p: number; texto?: string; cola?: "izq" | "der" }> = ({ x, y, p, texto = "?", cola = "izq" }) => {
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x}, ${y}) scale(${0.5 + 0.5 * Math.min(1, p)})`} opacity={Math.min(1, p * 2)}>
      <path d={cola === "izq" ? "M -40 50 L -90 110 L 0 60 Z" : "M 40 50 L 90 110 L 0 60 Z"} fill="#f4f1e8" />
      <ellipse cx={0} cy={0} rx={110} ry={80} fill="#f4f1e8" stroke="#000" strokeWidth={4} />
      <text x={0} y={34} textAnchor="middle" fontFamily={TITULO} fontSize={96} fill={MAGENTA}>{texto}</text>
    </g>
  );
};

const Prueba2: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const mal = [M.falla - 0.9, M.falla - 0.55, M.falla - 0.2];
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.02, 1.1]}>
        <Lienzo>
          <Camara cx={640} cy={820} z={1.05}>
            <Patio />
            <Pizarron x={620} y={300} w={400} h={210} texto={t >= M.nadie - 0.2 ? "? + ? = ?" : ""} revela={at(M.nadie - 0.2, 0.6)} tam={110} />
            <Persona x={820} y={1180} k={0.95} sombrero="bombin" saco="#3d3a52" brazo="boca" inclina={10} />
            <Persona x={1060} y={1180} k={0.95} sombrero="galera" saco="#4a4038" brazo="boca" inclina={6} />
            <Caballo x={HX} y={HY} pata={levantada(t, mal)} cabeza={t > M.falla ? 8 * at(M.falla, 0.4) : 0} />
            <Polvo x={HX + 140} y={HY + 330} cascos={mal} />
          </Camara>
        </Lienzo>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {t < M.falla - 1 && <Globo x={720} y={560} p={at(M.oído - 0.2, 0.4)} texto="●" />}
          {t < M.falla - 1 && <Globo x={960} y={480} p={at(M.separado - 0.4, 0.4)} texto="●" />}
        </svg>
      </Escenario>
      <Pasos n={2} titulo="EL QUE PREGUNTA NO SABE LA RESPUESTA" />
      <Chip en={M.oído} hasta={M.nadie - 0.2} x={540} y={420} tam={46}>CADA UNO DICE UN NÚMERO AL OÍDO</Chip>
      <MarcaSvg en={M.falla} tipo="no" x={540} y={560} />
      <Sello en={M.falla + 0.15} texto="FALLA" x={540} y={1120} rot={-6} tam={110} color={ROJO} />
    </AbsoluteFill>
  );
};

const Prueba3: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const [ox, oy] = OJO(HX, HY, 1);
  const k = 1;
  const [px, py] = cabezaDe(930, 1180, k, 0);
  const tapado = at(M.anteojeras - 0.2, 0.4);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1, 1.06]}>
        <Lienzo>
          <Camara cx={lerp(620, 600, tapado)} cy={lerp(820, 690, tapado)} z={lerp(1.05, 1.6, tapado)}>
            <Patio />
            <Persona x={930} y={1180} k={k} sombrero="bombin" saco="#3d3a52" brazo="puntero" />
            <Caballo x={HX} y={HY} anteojeras={t >= M.anteojeras - 0.1} />
            <Mirada x1={ox + 20} y1={oy} x2={px - 30} y2={py} p={t < M.ver24 - 0.3 ? 0 : at(M.ver24 - 0.3, 0.5) * 0.35} color={ROJO} />
          </Camara>
        </Lienzo>
      </Escenario>
      <Pasos n={3} titulo="LE TAPAN LOS COSTADOS DE LOS OJOS" />
      <Chip en={M.anteojeras} hasta={M.siempre - 0.3} x={540} y={420} tam={50} fondo={ORO} color="#111">ANTEOJERAS = TAPITAS DE CUERO</Chip>
      <Chip en={M.siempre - 0.1} x={540} y={430} tam={58} fondo={VERDE} color="#06210f">SI LO VE: ACIERTA 89 %</Chip>
      <Chip en={M.nunca25 - 0.1} x={540} y={540} tam={58} fondo={ROJO}>SI NO LO VE: 6 %</Chip>
      <Chip en={M.nunca25 + 0.6} x={540} y={650} tam={34}>CIFRAS DEL LIBRO DE PFUNGST (1907)</Chip>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9. la pregunta clave
const Pregunta: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const hk = 2.3;
  const hx = -420, hy = 1300;
  const [ox, oy] = OJO(hx, hy, hk);
  const [px, py] = cabezaDe(830, 1700, 1.75, 4);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.0, 1.08]} origen="70% 40%">
        <Lienzo>
          <Patio luz="tarde" />
          <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={0.25} />
          <Persona x={830} y={1700} k={1.75} sombrero="bombin" saco="#3d3a52" inclina={4} cabeza={2 * Math.sin(abs / 15)} />
          <Caballo x={hx} y={hy} k={hk} silueta="#0d0805" sombra={false} />
          <Mirada x1={ox} y1={oy} x2={px - 10} y2={py + 10} p={at(M.mirando - 0.6, 0.7)} />
        </Lienzo>
      </Escenario>
      <Chip en={M.sumar26 - 0.3} hasta={M.mirando - 0.6} x={540} y={430} tam={60}>¿SABE SUMAR?</Chip>
      <Texto en={M.mirando - 0.1} top={420} tam={110}>¿QUÉ ESTÁ<br /><Caja>MIRANDO</Caja>?</Texto>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10 a 12. el truco, paso a paso
const Truco: React.FC<{ paso: 1 | 2 | 3 }> = ({ paso }) => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const hx = 170, hy = 980, hk = 0.85;
  const pk = 1.3, pxp = 870, pyp = 1330;
  const inclina = paso === 1 ? 14 * at(M.inclinás - 0.2, 0.8) : paso === 2 ? 14 : 14 - 12 * at(M.levantás - 0.1, 0.5);
  const cabeza = paso === 1 ? 10 * at(M.inclinás - 0.2, 0.8) : paso === 2 ? 10 : 10 - 18 * at(M.levantás - 0.1, 0.5);
  const tension = paso === 2 ? 1 : paso === 3 ? 1 - at(M.relajás - 0.2, 0.6) : 0;
  const tiembla = tension * Math.sin(abs * 2.3) * 2.5;
  const [ox, oy] = OJO(hx, hy, hk);
  const [cx, cy] = cabezaDe(pxp, pyp, pk, inclina);
  const cascosTruco = CASCOS.slice(8, 13);
  const relajado = paso === 3 ? at(M.relajás - 0.2, 0.6) : 0;
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.0, 1.05]}>
        <Lienzo>
          <Camara cx={560} cy={900} z={1} cyPantalla={920}>
            <Patio luz={paso === 3 ? "tarde" : "dia"} />
            <rect x={-400} y={-400} width={3000} height={2800} fill="#000" opacity={0.18 + 0.15 * tension} />
            <Caballo x={hx} y={hy} k={hk} pata={levantada(t, cascosTruco)} cabeza={paso === 1 ? -6 * at(M.empezá, 0.4) : 0} />
            <Polvo x={hx + 140 * hk} y={hy + 330 * hk} cascos={cascosTruco} k={hk} />
            <g transform={`translate(${tiembla}, 0)`}>
              <Persona x={pxp} y={pyp} k={pk} sombrero="bombin" saco="#3d3a52" inclina={inclina} cabeza={cabeza} />
            </g>
            {tension > 0 && (
              <g opacity={tension}>
                <path d={`M ${cx - 10} ${cy - 120} q 10 -30 0 -50 q -10 -20 0 -40`} stroke={MAGENTA} strokeWidth={8} fill="none" strokeLinecap="round" />
                <path d={`M ${cx + 50} ${cy - 100} q 14 -26 6 -46 q -8 -20 4 -38`} stroke={MAGENTA} strokeWidth={8} fill="none" strokeLinecap="round" />
                <path d={`M ${cx - 70} ${cy - 30} q 8 22 0 34 q -8 12 0 0`} fill="#9fd3ff" stroke="#fff" strokeWidth={3} transform={`translate(0, ${(abs % 40) * 0.8})`} />
              </g>
            )}
            {relajado > 0 && <circle cx={cx} cy={cy} r={120 + 40 * relajado} fill="url(#brilloOro)" opacity={0.5 * relajado} />}
            <Mirada x1={ox + 10} y1={oy} x2={cx - 30} y2={cy + 10} p={1} />
            {paso === 1 && <Flecha d={`M ${pxp + 40} ${pyp - 760} C ${pxp - 40} ${pyp - 790} ${pxp - 120} ${pyp - 740} ${pxp - 160} ${pyp - 650}`} p={at(M.inclinás - 0.1, 0.6)} />}
            {paso === 3 && <Flecha d={`M ${cx + 110} ${cy + 60} C ${cx + 140} ${cy - 20} ${cx + 130} ${cy - 90} ${cx + 90} ${cy - 150}`} p={at(M.levantás - 0.1, 0.5)} color={ORO} />}
          </Camara>
        </Lienzo>
      </Escenario>
      <Pasos n={paso} titulo="CÓMO FUNCIONABA EL TRUCO" color={ORO} />
      {paso === 1 && <Chip en={M.inclinás} hasta={M.empezá - 0.2} x={540} y={420} tam={54}>TE INCLINÁS UN POQUITO</Chip>}
      {paso === 1 && <Sello en={M.empezá} texto="= ¡EMPEZÁ!" x={540} y={460} rot={-5} tam={96} color={VERDE} />}
      {paso === 2 && <Chip en={M.tenso - 0.2} x={540} y={420} tam={54} fondo={MAGENTA}>ESPERÁS, TENSO</Chip>}
      {paso >= 2 && <Contador cascos={cascosTruco} desde={ESC.truco2.inicio + 0.3} hasta={paso === 3 ? M.caras + 1.5 : undefined} x={190} y={620} />}
      {paso === 3 && <Chip en={M.levantás} hasta={M.para31 - 0.2} x={480} y={420} tam={50} fondo={ORO} color="#111">LEVANTÁS APENAS LA CABEZA</Chip>}
      {paso === 3 && <Sello en={M.para31} hasta={M.sumar32 - 0.2} texto="= ¡PARÁ!" x={480} y={460} rot={-5} tam={96} color={ROJO} />}
      {paso === 3 && <Texto en={M.sumar32 - 0.1} top={990} tam={88}>NO SABÍA SUMAR.</Texto>}
      {paso === 3 && <Texto en={M.caras - 0.1} top={1090} tam={112}>SABÍA LEER <Caja>CARAS</Caja></Texto>}
    </AbsoluteFill>
  );
};
const Truco1: React.FC = () => <Truco paso={1} />;
const Truco2: React.FC = () => <Truco paso={2} />;
const Truco3: React.FC = () => <Truco paso={3} />;

// ---------------------------------------------------------------- 13. la prueba con personas
const MANOS = (LT as unknown as { manos: number[] }).manos;
const Humanos: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const levanta = at(M.parar - 0.2, 0.5);
  const mano = levantada(t, MANOS);
  const [wx, wy] = cabezaDe(780, 1250, 1.05, 4);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1, 1.05]}>
        <Lienzo>
          {/* laboratorio: pared de madera, estantes y una mesa */}
          <rect x={0} y={0} width={1080} height={1920} fill="#3b2a1c" />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 95} y={0} width={4} height={1100} fill="#000" opacity={0.25} />)}
          {[360, 560].map((y) => (
            <g key={y}>
              <rect x={60} y={y} width={960} height={16} fill="#5a3f28" />
              {Array.from({ length: 16 }, (_, i) => <rect key={i} x={80 + i * 58} y={y - 90 - (i % 3) * 14} width={40} height={90 + (i % 3) * 14} fill={["#6b2a2a", "#2a4a6b", "#4a5a2a", "#7a6a3a"][i % 4]} opacity={0.85} />)}
            </g>
          ))}
          <rect x={0} y={1100} width={1080} height={820} fill="#2a1d12" />
          <rect x={60} y={980} width={520} height={34} fill="#6b4a2b" />
          <rect x={90} y={1014} width={24} height={240} fill="#4a3220" />
          <rect x={530} y={1014} width={24} height={240} fill="#4a3220" />
          <rect x={0} y={0} width={1080} height={1920} fill="url(#lampara)" opacity={0.6} />
          <Persona x={260} y={1250} k={1.05} {...PFUNGST} espejo inclina={6} brazo="abajo" />
          {/* la mano de Pfungst que golpea la mesa */}
          <g transform={`translate(0, ${-60 * mano})`}>
            <path d="M 300 840 L 470 950 L 460 972 L 290 868 Z" fill={PFUNGST.saco} />
            <ellipse cx={478} cy={966} rx={30} ry={18} fill="#e6c29c" />
          </g>
          <Polvo x={480} y={985} cascos={MANOS} k={0.4} />
          <Persona x={780} y={1250} k={1.05} mujer sombrero="dama" saco="#5a3a4a" inclina={4 - 6 * levanta} cabeza={8 - 18 * levanta} />
          <Globo x={880} y={560} p={at(M.número33 - 0.2, 0.4)} texto="7" cola="izq" />
          {levanta > 0 && <Flecha d={`M ${wx + 100} ${wy + 40} C ${wx + 130} ${wy - 30} ${wx + 120} ${wy - 90} ${wx + 80} ${wy - 140}`} p={levanta} color={ORO} />}
          <Mirada x1={330} y1={700} x2={wx - 20} y2={wy} p={at(M.mano, 0.6)} />
        </Lienzo>
      </Escenario>
      <Chip en={M.caballo33} hasta={M.número33 - 0.2} x={540} y={420} tam={54} fondo={ORO} color="#111">PFUNGST HACE DE CABALLO</Chip>
      <Chip en={M.mano} hasta={M.parar - 0.2} x={540} y={420} tam={50}>GOLPEA CON LA MANO</Chip>
      <Sello en={M.sin34} texto="SIN SABERLO" x={540} y={470} rot={-5} tam={96} color={MAGENTA} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 14. qué pasó después
const Despues: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const guerra = at(M.guerra - 0.5, 0.9);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.0, 1.08]}>
        <Lienzo>
          {guerra < 1 && (
            <Camara cx={620} cy={830} z={1.1}>
              <Patio luz="noche" />
              <Caballo x={HX} y={HY} cabeza={10} />
              <Persona x={760} y={1180} {...VON_OSTEN} inclina={12} cabeza={14} />
            </Camara>
          )}
          {guerra > 0 && (
            <g opacity={guerra}>
              <defs>
                <linearGradient id="niebla" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6d716f" /><stop offset="0.55" stopColor="#9a9c96" /><stop offset="1" stopColor="#3d3a33" /></linearGradient>
              </defs>
              <rect x={0} y={0} width={1080} height={1920} fill="url(#niebla)" />
              {[200, 420, 860, 980].map((x, i) => <path key={x} d={`M ${x} 1000 L ${x + 10} ${700 - i * 30} M ${x + 10} ${780 - i * 30} l -40 -60 M ${x + 6} ${820 - i * 30} l 50 -70`} stroke="#2a2a28" strokeWidth={10} strokeLinecap="round" opacity={0.6} />)}
              <rect x={0} y={1000} width={1080} height={920} fill="#4a4136" />
              {Array.from({ length: 6 }, (_, i) => <line key={i} x1={i * 200} y1={1150} x2={i * 200 + 10} y2={1020} stroke="#1e1c18" strokeWidth={10} />)}
              <path d={`M 0 1070 ${Array.from({ length: 40 }, (_, i) => `L ${i * 28} ${1070 + (i % 2 ? 16 : -10)}`).join(" ")}`} stroke="#1e1c18" strokeWidth={4} fill="none" />
              <Caballo x={420} y={760} k={0.95} silueta="#1a1714" />
              <rect x={0} y={700 + 20 * Math.sin(abs / 40)} width={1080} height={260} fill="#c9cbc4" opacity={0.35} filter="url(#blurFuerte)" />
            </g>
          )}
        </Lienzo>
      </Escenario>
      <Chip en={M.nunca35} hasta={M.guerra - 0.5} x={540} y={420} tam={50}>VON OSTEN NUNCA LE CREYÓ</Chip>
      <Chip en={M.murió} hasta={M.guerra - 0.5} x={540} y={520} tam={50} fondo={ORO} color="#111">MURIÓ EN 1909</Chip>
      <Chip en={M.guerra} x={540} y={430} tam={52}>PRIMERA GUERRA MUNDIAL</Chip>
      <Sello en={M.terminó - 0.3} texto="¿1916?" x={540} y={580} rot={-6} tam={110} color={ROJO} />
      {t < 0 && null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 15. hoy: el efecto Hans el listo
const Tarjeta: React.FC<{ en: number; y: number; titulo: string; texto: string; icono: React.ReactNode; color: string }> = ({ en, y, titulo, texto, icono, color }) => {
  const p = useEntrada(en, { damping: 13, stiffness: 180 });
  if (p === 0) return null;
  return (
    <div style={{ position: "absolute", left: 70, top: y, width: 940, height: 180, borderRadius: 30, background: "rgba(14,20,30,.85)", borderLeft: `14px solid ${color}`, display: "flex", alignItems: "center", gap: 30, padding: "0 30px", transform: `translateX(${(1 - p) * 300}px)`, opacity: Math.min(1, p * 1.5), boxShadow: "0 16px 40px rgba(0,0,0,.6)", boxSizing: "border-box" }}>
      <svg width={140} height={140} viewBox="-70 -70 140 140" style={{ flex: "none" }}>{icono}</svg>
      <div>
        <div style={{ fontFamily: TITULO, fontSize: 60, color: "white", letterSpacing: 1 }}>{titulo}</div>
        <div style={{ fontFamily: TITULO, fontSize: 34, color, letterSpacing: 1 }}>{texto}</div>
      </div>
    </div>
  );
};
const Hoy: React.FC = () => {
  const abs = useAbs();
  return (
    <AbsoluteFill>
      <Escenario zoom={[1, 1.05]}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #24324a 0%, #0c111b 75%)" }} />
        <Lienzo>
          {Array.from({ length: 13 }, (_, i) => <line key={`v${i}`} x1={i * 90} y1={0} x2={i * 90} y2={1920} stroke="#fff" strokeOpacity={0.05} />)}
          {Array.from({ length: 22 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 90 + ((abs * 0.5) % 90)} x2={1080} y2={i * 90 + ((abs * 0.5) % 90)} stroke="#fff" strokeOpacity={0.05} />)}
          <g opacity={0.2}><Caballo x={360} y={1180} k={1.1} silueta="#ffc857" sombra={false} /></g>
        </Lienzo>
      </Escenario>
      <Texto en={M.efecto - 0.1} top={410} tam={96}>EFECTO<br /><Caja>HANS EL LISTO</Caja></Texto>
      <Tarjeta en={M.respuesta38 - 0.3} y={650} titulo="PRUEBAS A CIEGAS" texto="EL QUE PREGUNTA NO SABE LA RESPUESTA" color={VERDE}
        icono={<g><ellipse rx={56} ry={30} fill="none" stroke="white" strokeWidth={8} /><circle r={16} fill="white" /><line x1={-60} y1={40} x2={60} y2={-40} stroke={VERDE} strokeWidth={12} strokeLinecap="round" /></g>} />
      <Tarjeta en={M.perros - 0.1} y={850} titulo="PERROS DETECTORES" texto="TAMBIÉN LEEN A SU GUÍA" color={ORO}
        icono={<g fill="white"><ellipse cx={-6} cy={10} rx={42} ry={22} /><circle cx={36} cy={-18} r={20} /><path d={"M 30 -36 L 22 -60 L 44 -38 Z"} /><rect x={-40} y={20} width={10} height={36} /><rect x={20} y={20} width={10} height={36} /><path d={"M -46 0 Q -66 -20 -60 -40"} stroke="white" strokeWidth={8} fill="none" /></g>} />
      <Tarjeta en={M.computadoras - 0.1} y={1050} titulo="INTELIGENCIA ARTIFICIAL" texto="APRENDE A HACER TRAMPA CON PISTAS" color={MAGENTA}
        icono={<g><rect x={-56} y={-44} width={112} height={76} rx={8} fill="none" stroke="white" strokeWidth={8} /><rect x={-20} y={34} width={40} height={14} fill="white" /><circle cx={-18} cy={-8} r={8} fill={MAGENTA} /><circle cx={18} cy={-8} r={8} fill={MAGENTA} /></g>} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 16. final
const Final: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const parp = Math.max(0, 1 - Math.abs(t - (M.próxima - 0.3)) / 0.12);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.0, 1.25]} origen="50% 45%">
        <Lienzo>
          <OjoCaballo reflejo={at(ESC.final.inicio + 0.3, 1)} relaja={at(M.mostramos, 1)} parpadeo={parp} />
        </Lienzo>
      </Escenario>
      <Chip en={M.números} hasta={M.mostramos - 0.2} x={540} y={420} tam={50}>NO ERA UN GENIO DE LOS NÚMEROS</Chip>
      <Chip en={M.mostramos} hasta={M.próxima - 0.2} x={540} y={420} tam={50} fondo={ORO} color="#111">LEÍA LO QUE MOSTRAMOS SIN QUERER</Chip>
      <Texto en={M.cara42 - 0.1} hasta={LT.finVoz + 0.3} top={400} tam={112}>¿QUÉ DICE<br />TU <Caja>CARA</Caja>?</Texto>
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
      <AbsoluteFill style={{ background: "rgba(0,0,0,.35)" }} />
      <div style={{ position: "absolute", left: 40, top: 380, width: 1000, textAlign: "center", fontFamily: TITULO, color: "white" }}>
        <div style={{ fontSize: 66, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>HANS · BERLÍN 1904</div>
        <div style={{ fontSize: 118, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          ¿TU MASCOTA
          <br />
          TE LEE LA <Caja>CARA?</Caja>
        </div>
        <div style={{ fontSize: 58, marginTop: 40, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>CONTAME EN LOS COMENTARIOS ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const CAPITULOS: Record<string, string> = {
  gancho: "EL CABALLO QUE SUMABA", maestro: "EL MAESTRO", pata: "CÓMO CONTESTABA", comision: "LOS EXPERTOS", detective: "EL DETECTIVE",
  prueba1: "PRUEBA 1", prueba2: "PRUEBA 2", prueba3: "PRUEBA 3", pregunta: "LA PREGUNTA CLAVE", truco1: "EL TRUCO · PASO 1", truco2: "EL TRUCO · PASO 2",
  truco3: "EL TRUCO · PASO 3", humanos: "LA PRUEBA CON PERSONAS", despues: "QUÉ PASÓ DESPUÉS", hoy: "HOY", final: "HANS",
};
type Pastilla = [string, string, string];
const OK: Pastilla = ["✓ COMPROBADO", VERDE, "#06210f"];
const DUDOSO: Pastilla = ["⚠ DUDOSO · NO HAY REGISTRO FIRME", ROJO, "#fff"];
const CERTEZA: Record<string, Pastilla | undefined> = {
  maestro: OK, pata: OK, comision: OK, detective: OK, prueba1: OK, prueba2: OK, prueba3: ["✓ COMPROBADO · LIBRO DE PFUNGST", VERDE, "#06210f"],
  pregunta: OK, truco1: OK, truco2: OK, truco3: OK, humanos: OK, despues: OK, hoy: OK,
};
const Etiqueta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const esc = [...LT.escenas].reverse().find((e) => t >= e.inicio) ?? LT.escenas[0];
  const p = spring({ frame: f - s(esc.inicio), fps, config: { damping: 14, stiffness: 200 } });
  const q = spring({ frame: f - s(esc.inicio + 0.35), fps, config: { damping: 14, stiffness: 200 } });
  const capitulo = esc.id !== "gancho";
  const cert = t < LT.finVoz + 0.3 ? (esc.id === "despues" && t >= M.guerra - 0.5 ? DUDOSO : CERTEZA[esc.id]) : undefined;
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
    return d < 0 || d > 8 ? acc : Math.max(acc, 0.25 * (1 - d / 8));
  }, 0);
  return <AbsoluteFill style={{ background: "#fff", opacity: o, mixBlendMode: "screen" }} />;
};

const ESCENAS: Record<string, React.FC> = {
  gancho: Gancho, maestro: Maestro, pata: Pata, comision: Comision, detective: Detective, prueba1: Prueba1, prueba2: Prueba2, prueba3: Prueba3,
  pregunta: Pregunta, truco1: Truco1, truco2: Truco2, truco3: Truco3, humanos: Humanos, despues: Despues, hoy: Hoy, final: Final,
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

/** Portada (un solo cuadro): Hans en el patio golpeando la pata, con el título. */
export const Portada: React.FC = () => {
  useFuentes();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{fuentesCss}</style>
      <Lienzo>
        <Camara cx={600} cy={760} z={1.35} cyPantalla={1160}>
          <Patio luz="tarde" />
          <Pizarron x={620} y={300} w={400} h={210} texto="2 + 3 = ?" tam={110} />
          <Persona x={930} y={1180} {...VON_OSTEN} brazo="puntero" />
          <Caballo x={HX} y={HY} pata={0.8} />
        </Camara>
        <Publico y={1500} n={7} />
      </Lienzo>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 900, background: "linear-gradient(180deg, rgba(0,0,0,.88), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 500, background: "linear-gradient(0deg, rgba(0,0,0,.75), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, top: 60, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 72, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2 }}>CIENCIA</div>
      </div>
      <div style={{ position: "absolute", left: 30, top: 200, width: 1020, textAlign: "center", fontFamily: TITULO, color: "white", lineHeight: 1.2 }}>
        <div style={{ fontSize: 104, textShadow: contorno(6) }}>EL CABALLO QUE</div>
        <div style={{ fontSize: 104, textShadow: contorno(6) }}>"SABÍA" SUMAR</div>
        <div style={{ fontSize: 76, marginTop: 14, textShadow: contorno(5) }}>Y EN REALIDAD LEÍA</div>
        <div style={{ fontSize: 140, marginTop: 34 }}><Caja>CARAS</Caja></div>
      </div>
      <Firma />
    </AbsoluteFill>
  );
};
