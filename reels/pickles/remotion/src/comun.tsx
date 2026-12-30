/** Piezas comunes del estilo "Misterio" (copiadas del reel de Aratasaurus para que esta carpeta sea independiente). */
import React, { useState } from "react";
import { AbsoluteFill, Easing, continueRender, delayRender, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export const FPS = 30;
export const MAGENTA = "#e0245e";
export const VERDE = "#2fd17a";
export const ORO = "#ffc857";
export const SANGRE = "#d7263d";
export const NARANJA = "#ff8a3d";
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


export const Fundido: React.FC<{ entrada?: number }> = ({ entrada = 10 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, entrada], [1, 0], clamp);
  return <AbsoluteFill style={{ background: "#000", opacity: o }} />;
};


export const Sello: React.FC<{ en: number; texto: React.ReactNode; x: number; y: number; rot?: number; color?: string; tam?: number; hasta?: number }> = ({ en, texto, x, y, rot = -8, color = MAGENTA, tam = 92, hasta }) => {
  const f = useAbs();
  const p = useEntrada(en, { damping: 10, stiffness: 300 });
  if (p === 0 || (hasta !== undefined && f >= s(hasta))) return null;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: Math.min(1, p * 2),
        fontFamily: TITULO, fontSize: tam, lineHeight: 1.05, color, border: `8px solid ${color}`, borderRadius: 16, padding: "10px 26px 6px",
        letterSpacing: 3, whiteSpace: "nowrap", textAlign: "center", background: "rgba(0,0,0,.72)", boxShadow: "0 12px 40px rgba(0,0,0,.55)",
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

export const Defs: React.FC = () => (
  <defs>
    <filter id="brilloHueso"><feGaussianBlur stdDeviation="14" /></filter>
    <filter id="blurLlama"><feGaussianBlur stdDeviation="3" /></filter>
    <filter id="blurSuave"><feGaussianBlur stdDeviation="8" /></filter>
    <filter id="blurHumo"><feGaussianBlur stdDeviation="30" /></filter>
    
    <radialGradient id="brilloRojo"><stop offset="0" stopColor="#ff3048" stopOpacity="0.9" /><stop offset="1" stopColor="#ff3048" stopOpacity="0" /></radialGradient>
    <filter id="blurFuerte"><feGaussianBlur stdDeviation="22" /></filter>
    <radialGradient id="brilloMagenta"><stop offset="0" stopColor={MAGENTA} stopOpacity="0.85" /><stop offset="1" stopColor={MAGENTA} stopOpacity="0" /></radialGradient>
    <radialGradient id="lampara" cx="50%" cy="0%" r="90%"><stop offset="0" stopColor="#ffe7a8" stopOpacity="0.75" /><stop offset="1" stopColor="#ffe7a8" stopOpacity="0" /></radialGradient>
    <radialGradient id="brilloAzul"><stop offset="0" stopColor="#6fa0ff" stopOpacity="0.8" /><stop offset="1" stopColor="#6fa0ff" stopOpacity="0" /></radialGradient>
    <radialGradient id="farol"><stop offset="0" stopColor="#ffd98a" stopOpacity="0.8" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
    <radialGradient id="faro"><stop offset="0" stopColor="#fffbe6" stopOpacity="1" /><stop offset="0.3" stopColor="#fff3b8" stopOpacity="0.7" /><stop offset="1" stopColor="#fff3b8" stopOpacity="0" /></radialGradient>
    <radialGradient id="brilloOro"><stop offset="0" stopColor={ORO} stopOpacity="0.9" /><stop offset="1" stopColor={ORO} stopOpacity="0" /></radialGradient>
    
  </defs>
);

export const Lienzo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
    <Defs />
    {children}
  </svg>
);

// ---------------------------------------------------------------- 1. gancho
export const Caja: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ background: MAGENTA, borderRadius: 14, padding: "0 18px", boxShadow: "0 0 0 5px #000, 0 10px 24px rgba(0,0,0,.5)", textShadow: "0 4px 14px rgba(0,0,0,.45)" }}>{children}</span>
);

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

