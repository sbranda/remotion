/**
 * Reel "Pasco Sur: la estación fantasma de la línea A" (Buenos Aires, 1913 / años 50).
 * Estilo "Misterio": etiqueta magenta arriba, subtítulos grandes en mayúsculas condensadas
 * con la palabra que suena en caja magenta, y "@sebranda" abajo al centro.
 * Todo está dibujado en SVG (no hay fotos): la pared del andén con azulejos, molinetes,
 * boletería y carteles; la ventanilla del tren; el esquema de andenes; el incendio; el túnel.
 * Debajo del capítulo, una pastilla dice si lo que se cuenta está comprobado, es teoría o es leyenda.
 */
import React, { useState } from "react";
import {
  AbsoluteFill, Audio, Easing, Img, Sequence, continueRender, delayRender, interpolate, random,
  spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import lt from "./linea-de-tiempo.json";

export const LT = lt;
export const FPS = lt.fps;
const M = lt.marcas;
const ESC = Object.fromEntries(lt.escenas.map((e) => [e.id, e])) as Record<string, (typeof lt.escenas)[number]>;
const MAGENTA = "#e0245e";
const VERDE = "#2fd17a";
const ORO = "#ffc857";
const PAPEL = "linear-gradient(170deg, #f3ead2, #d9c8a0)";
const TITULO = "'Reel Anton', sans-serif";
const MAQUINA = "'Reel Elite', monospace";
const MANO = "'Reel Caveat', cursive";
const s = (seg: number) => Math.round(seg * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const FUENTES: [string, string, number][] = [
  ["Reel Anton", "anton-latin-400-normal.woff2", 400],
  ["Reel Elite", "special-elite-latin-400-normal.woff2", 400],
  ["Reel Caveat", "caveat-latin-700-normal.woff2", 700],
];
const fuentesCss = FUENTES.map(
  ([fam, archivo, w]) => `@font-face { font-family: "${fam}"; font-weight: ${w}; src: url("${staticFile(`fuentes/${archivo}`)}") format("woff2"); }`,
).join("\n");
const useFuentes = () => {
  const [handle] = useState(() => delayRender("Cargando fuentes"));
  React.useEffect(() => {
    Promise.all(FUENTES.map(([fam, , w]) => document.fonts.load(`${w} 10px '${fam}'`))).then(() => continueRender(handle));
  }, [handle]);
};

/** Contorno negro grueso como en los subtítulos de TikTok. */
const contorno = (px: number) =>
  [
    `${px}px 0 0 #000`, `-${px}px 0 0 #000`, `0 ${px}px 0 #000`, `0 -${px}px 0 #000`,
    `${px}px ${px}px 0 #000`, `-${px}px ${px}px 0 #000`, `${px}px -${px}px 0 #000`, `-${px}px -${px}px 0 #000`,
    `0 6px 18px rgba(0,0,0,.7)`,
  ].join(", ");

/** Frame de inicio de la escena actual, para trabajar con segundos absolutos del reel. */
const Desfase = React.createContext(0);
const useAbs = () => useCurrentFrame() + React.useContext(Desfase);

/** Entrada con resorte a partir de un segundo absoluto del reel. */
const useEntrada = (en: number, config = { damping: 12, stiffness: 220 }) => {
  const f = useAbs();
  const { fps } = useVideoConfig();
  return f < s(en) ? 0 : spring({ frame: f - s(en), fps, config });
};

/** Zoom rápido que vuelve solo, en las palabras clave. */
const golpe = (f: number) =>
  LT.golpes.reduce((acc, g) => {
    const d = f - s(g);
    return d < 0 || d > 14 ? acc : acc + 0.06 * Math.exp(-d / 4);
  }, 0);
const temblor = (f: number) =>
  LT.golpes.reduce(
    (acc, g) => {
      const d = f - s(g);
      if (d < 0 || d > 10) return acc;
      const k = (1 - d / 10) * 14;
      return { x: acc.x + (random(`tx${f}`) - 0.5) * k, y: acc.y + (random(`ty${f}`) - 0.5) * k };
    },
    { x: 0, y: 0 },
  );


const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
// ---------------------------------------------------------------- piezas comunes
const Foto: React.FC<{ src: string; escala: [number, number]; origen: string; x?: [number, number]; y?: [number, number]; filtro?: string; inicio: number }> = ({ src, escala, origen, x = [0, 0], y = [0, 0], filtro, inicio }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const abs = f + s(inicio);
  const p = interpolate(f, [0, durationInFrames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const t = temblor(abs);
  const sc = lerp(escala[0], escala[1], p) + golpe(abs);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%", height: "100%", objectFit: "cover", transformOrigin: origen, filter: filtro,
          transform: `translate(${lerp(x[0], x[1], p) + t.x}px, ${lerp(y[0], y[1], p) + t.y}px) scale(${sc})`,
        }}
      />
    </AbsoluteFill>
  );
};

const Fundido: React.FC<{ entrada?: number; salida?: number }> = ({ entrada = 10, salida = 0 }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const o = Math.max(
    entrada ? interpolate(f, [0, entrada], [1, 0], clamp) : 0,
    salida ? interpolate(f, [durationInFrames - salida, durationInFrames], [0, 1], clamp) : 0,
  );
  return <AbsoluteFill style={{ background: "#000", opacity: o }} />;
};

/** Sello de goma que cae de golpe. */
const Sello: React.FC<{ en: number; texto: React.ReactNode; x: number; y: number; rot?: number; color?: string; tam?: number; hasta?: number }> = ({ en, texto, x, y, rot = -8, color = MAGENTA, tam = 92, hasta }) => {
  const f = useAbs();
  const p = useEntrada(en, { damping: 10, stiffness: 300 });
  if (p === 0 || (hasta !== undefined && f >= s(hasta))) return null;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: Math.min(1, p * 2),
        fontFamily: TITULO, fontSize: tam, lineHeight: 1.05, color, border: `8px solid ${color}`, borderRadius: 16, padding: "10px 26px 6px",
        letterSpacing: 3, whiteSpace: "nowrap", textAlign: "center", background: "rgba(0,0,0,.35)", boxShadow: "0 12px 40px rgba(0,0,0,.55)",
        textShadow: "0 2px 10px rgba(0,0,0,.5)",
      }}
    >
      {texto}
    </div>
  );
};

/** Ficha de papel con texto a máquina de escribir que se va tipeando. */
const Ficha: React.FC<{ en: number; lineas: string[]; x: number; y: number; ancho: number; rot?: number; hasta?: number; tam?: number }> = ({ en, lineas, x, y, ancho, rot = -2, hasta, tam = 44 }) => {
  const f = useAbs();
  const p = useEntrada(en, { damping: 14, stiffness: 180 });
  if (p === 0 || (hasta !== undefined && f >= s(hasta) + 8)) return null;
  const sale = hasta !== undefined ? interpolate(f, [s(hasta), s(hasta) + 8], [1, 0], clamp) : 1;
  const letras = Math.floor((f - s(en)) * 1.6);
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
const Chip: React.FC<{ en: number; hasta?: number; x: number; y: number; children: React.ReactNode; fondo?: string; tam?: number }> = ({ en, hasta, x, y, children, fondo = "rgba(10,12,18,.82)", tam = 58 }) => {
  const f = useAbs();
  const p = useEntrada(en);
  if (p === 0) return null;
  const sale = hasta !== undefined ? interpolate(f, [s(hasta), s(hasta) + 8], [1, 0], clamp) : 1;
  if (sale <= 0) return null;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, transform: `translate(-50%, 0) scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 1.5) * sale,
        fontFamily: TITULO, fontSize: tam, lineHeight: 1.1, color: "white", background: fondo, borderRadius: 18, padding: "16px 30px 12px",
        border: "3px solid rgba(255,255,255,.18)", boxShadow: "0 16px 40px rgba(0,0,0,.55)", whiteSpace: "nowrap", letterSpacing: 1.5,
      }}
    >
      {children}
    </div>
  );
};

const CELESTE = "#3fc3e8";
const ROJO = "#ff4d5e";
const VIOLETA = "#a77bff";
const AZULEJO = "#e6dfcc";

// ---------------------------------------------------------------- la estación dibujada (vista de frente, desde las vías)
/**
 * Pared del andén de Pasco Sur, vista de frente como desde la ventanilla del tren.
 * Coordenadas propias: 2400 x 700. Se ubica con un <g transform> dentro de un <svg>.
 */
type Resalte = { azulejos?: number; molinetes?: number; boleteria?: number; cartel?: number };
const ANCHO_EST = 2400;
const ALTO_EST = 700;
const COLUMNAS = [180, 680, 1180, 1580, 2080];
const LAMPARAS = [90, 390, 690, 990, 1290, 1590, 1890, 2190];
const CARTELES = [520, 1640];
const ParedEstacion: React.FC<{ id: string; luz?: number; titila?: boolean; resalte?: Resalte; giro?: number }> = ({ id, luz = 1, titila = false, resalte = {}, giro = 0 }) => {
  const f = useCurrentFrame();
  const parpadeo = titila ? (random(`p${Math.floor(f / 3)}`) > 0.86 ? 0.45 : 1) : 1;
  const l = luz * parpadeo;
  const marco = (x: number, y: number, w: number, h: number, r?: number) =>
    r ? <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} rx={16} fill="none" stroke={ORO} strokeWidth={8} opacity={r} style={{ filter: "drop-shadow(0 0 14px #ffc857)" }} /> : null;
  return (
    <g>
      <defs>
        <pattern id={`az${id}`} width={48} height={24} patternUnits="userSpaceOnUse">
          <rect width={48} height={24} fill={AZULEJO} />
          <rect x={1} y={1} width={46} height={22} fill="none" stroke="#b8ad94" strokeWidth={1.6} />
          <line x1={3} y1={3} x2={45} y2={3} stroke="#fffaf0" strokeWidth={1.4} opacity={0.8} />
        </pattern>
        <pattern id={`zo${id}`} width={48} height={24} patternUnits="userSpaceOnUse">
          <rect width={48} height={24} fill="#c4b392" />
          <rect x={1} y={1} width={46} height={22} fill="none" stroke="#8f7f63" strokeWidth={1.6} />
        </pattern>
        <radialGradient id={`lu${id}`}>
          <stop offset="0" stopColor="#fff1c8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* techo con vigas */}
      <rect x={0} y={0} width={ANCHO_EST} height={70} fill="#1d1b18" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 160} y={0} width={20} height={70} fill="#0f0e0c" />)}
      {/* pared de azulejos */}
      <rect x={0} y={70} width={ANCHO_EST} height={380} fill={`url(#az${id})`} />
      <rect x={0} y={150} width={ANCHO_EST} height={30} fill="#2f6f86" />
      {Array.from({ length: 80 }, (_, i) => <rect key={i} x={i * 30 + 8} y={158} width={14} height={14} fill="#d9b35a" transform={`rotate(45 ${i * 30 + 15} 165)`} />)}
      <rect x={0} y={450} width={ANCHO_EST} height={70} fill={`url(#zo${id})`} />
      {/* manchas de humedad y mugre */}
      {Array.from({ length: 22 }, (_, i) => (
        <ellipse key={i} cx={random(`mx${i}`) * ANCHO_EST} cy={90 + random(`my${i}`) * 400} rx={30 + random(`mr${i}`) * 110} ry={20 + random(`mq${i}`) * 70} fill="#5b4a33" opacity={0.08 + random(`mo${i}`) * 0.12} />
      ))}
      {resalte.azulejos ? <rect x={0} y={70} width={ANCHO_EST} height={450} fill="none" stroke={ORO} strokeWidth={10} opacity={resalte.azulejos} /> : null}
      {/* carteles esmaltados */}
      {CARTELES.map((x, i) => (
        <g key={i}>
          <rect x={x} y={212} width={380} height={100} rx={12} fill="#1d3d6b" stroke="#f1ead8" strokeWidth={7} />
          <text x={x + 190} y={286} textAnchor="middle" fontFamily="Reel Anton" fontSize={74} letterSpacing={14} fill="#f6f1e2">PASCO</text>
          {marco(x, 212, 380, 100, resalte.cartel)}
        </g>
      ))}
      <rect x={2140} y={230} width={170} height={60} rx={8} fill="#7a1f1f" stroke="#f1ead8" strokeWidth={4} />
      <text x={2225} y={272} textAnchor="middle" fontFamily="Reel Anton" fontSize={36} letterSpacing={4} fill="#f6f1e2">SALIDA</text>
      {/* banco */}
      <rect x={330} y={470} width={150} height={14} fill="#6b4626" />
      <rect x={340} y={484} width={10} height={36} fill="#3a2717" />
      <rect x={460} y={484} width={10} height={36} fill="#3a2717" />
      {/* molinetes */}
      {[860, 960].map((x, i) => (
        <g key={i}>
          <rect x={x} y={430} width={56} height={90} rx={6} fill="#5d5a55" stroke="#2a2826" strokeWidth={4} />
          <g transform={`translate(${x + 28}, 440) rotate(${giro + i * 20})`}>
            {[0, 120, 240].map((a) => <line key={a} x1={0} y1={0} x2={Math.cos((a * Math.PI) / 180) * 52} y2={Math.sin((a * Math.PI) / 180) * 18} stroke="#b9b5ad" strokeWidth={7} strokeLinecap="round" />)}
          </g>
        </g>
      ))}
      {marco(840, 380, 200, 140, resalte.molinetes)}
      {/* boletería */}
      <rect x={1240} y={360} width={230} height={160} fill="#6b3b1f" stroke="#3a1f10" strokeWidth={6} />
      <rect x={1270} y={395} width={170} height={70} fill="#2a2420" />
      <rect x={1270} y={395} width={170} height={70} fill="url(#lu${id})" opacity={0.25 * l} />
      <rect x={1255} y={330} width={200} height={34} fill="#3a1f10" />
      <text x={1355} y={356} textAnchor="middle" fontFamily="Reel Anton" fontSize={26} letterSpacing={3} fill="#e8d9b0">BOLETERÍA</text>
      {marco(1240, 330, 230, 190, resalte.boleteria)}
      {/* columnas de hierro */}
      {COLUMNAS.map((x, i) => (
        <g key={i}>
          <rect x={x} y={70} width={28} height={518} fill="#2b2724" />
          <rect x={x - 10} y={70} width={48} height={22} fill="#1c1a18" />
          <rect x={x - 8} y={570} width={44} height={18} fill="#1c1a18" />
        </g>
      ))}
      {/* andén y vías */}
      <rect x={0} y={520} width={ANCHO_EST} height={66} fill="#6d6457" />
      {Array.from({ length: 50 }, (_, i) => <line key={i} x1={i * 48} y1={520} x2={i * 48} y2={586} stroke="#5a5247" strokeWidth={2} />)}
      <rect x={0} y={586} width={ANCHO_EST} height={10} fill="#d8cfb8" />
      <rect x={0} y={596} width={ANCHO_EST} height={104} fill="#0d0c0b" />
      <rect x={0} y={636} width={ANCHO_EST} height={7} fill="#5f5f5f" />
      <rect x={0} y={676} width={ANCHO_EST} height={7} fill="#5f5f5f" />
      {/* lámparas */}
      {LAMPARAS.map((x, i) => (
        <g key={i}>
          <circle cx={x} cy={90} r={110} fill={`url(#lu${id})`} opacity={0.55 * l} />
          <circle cx={x} cy={84} r={11} fill={l > 0.3 ? "#fff4d0" : "#5a5040"} />
        </g>
      ))}
      {/* oscuridad general */}
      <rect x={0} y={0} width={ANCHO_EST} height={ALTO_EST} fill="#000" opacity={Math.max(0, Math.min(0.92, (1 - l) * 0.9))} />
    </g>
  );
};

// ---------------------------------------------------------------- la ventanilla del tren
/** Vagón por dentro con una ventanilla; detrás pasa el túnel y, en algún momento, la estación. */
const VENT = { x: 80, y: 300, w: 920, h: 860, r: 70 };
const Ventanilla: React.FC<{ xEst: number; luzEst?: number; velocidad?: number; children?: React.ReactNode }> = ({ xEst, luzEst = 0.75, velocidad = 1, children }) => {
  const f = useCurrentFrame();
  const vaiven = Math.sin(f / 4.2) * 3 + Math.sin(f / 1.7) * 1.2;
  const escala = VENT.h / ALTO_EST;
  const marcoPath = `M0 0 H1080 V1920 H0 Z M${VENT.x + VENT.r} ${VENT.y} H${VENT.x + VENT.w - VENT.r} A${VENT.r} ${VENT.r} 0 0 1 ${VENT.x + VENT.w} ${VENT.y + VENT.r} V${VENT.y + VENT.h - VENT.r} A${VENT.r} ${VENT.r} 0 0 1 ${VENT.x + VENT.w - VENT.r} ${VENT.y + VENT.h} H${VENT.x + VENT.r} A${VENT.r} ${VENT.r} 0 0 1 ${VENT.x} ${VENT.y + VENT.h - VENT.r} V${VENT.y + VENT.r} A${VENT.r} ${VENT.r} 0 0 1 ${VENT.x + VENT.r} ${VENT.y} Z`;
  return (
    <AbsoluteFill style={{ transform: `translateY(${vaiven}px)` }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="vagon" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#30363d" />
            <stop offset="0.5" stopColor="#1f2328" />
            <stop offset="1" stopColor="#111316" />
          </linearGradient>
          <linearGradient id="reflejo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0.2" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0.09" />
            <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <filter id="estela"><feGaussianBlur stdDeviation="3 1" /></filter>
        </defs>
        <rect x={VENT.x} y={VENT.y} width={VENT.w} height={VENT.h} fill="#060607" />
        {/* luces del túnel que pasan */}
        {Array.from({ length: 10 }, (_, i) => {
          const x = ((i * 337 - f * 95 * velocidad) % 2200 + 2200) % 2200 - 400;
          const y = VENT.y + 120 + random(`ly${i}`) * (VENT.h - 240);
          return <rect key={i} x={x} y={y} width={180 + random(`lw${i}`) * 140} height={5} fill="#ffd9a0" opacity={0.5} filter="url(#estela)" />;
        })}
        <g transform={`translate(${xEst}, ${VENT.y}) scale(${escala})`}>
          <ParedEstacion id="vent" luz={luzEst} titila />
        </g>
        {/* reflejo del vidrio y marco del vagón */}
        <rect x={VENT.x} y={VENT.y} width={VENT.w} height={VENT.h} fill="url(#reflejo)" />
        <path d={marcoPath} fill="url(#vagon)" fillRule="evenodd" />
        <rect x={VENT.x - 8} y={VENT.y - 8} width={VENT.w + 16} height={VENT.h + 16} rx={VENT.r + 8} fill="none" stroke="#0a0b0d" strokeWidth={18} />
        <rect x={0} y={VENT.y + VENT.h + 60} width={1080} height={14} fill="#3a4048" />
        <rect x={0} y={VENT.y - 90} width={1080} height={10} fill="#3a4048" />
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/** Posición x de la estación que pasa por la ventanilla, con frenada suave en el medio. */
const pasoEstacion = (abs: number, t0: number, t1: number) => {
  const escala = VENT.h / ALTO_EST;
  return interpolate(abs, [s(t0), s(t1)], [1100, -ANCHO_EST * escala + 0], { ...clamp, easing: Easing.bezier(0.2, 0.75, 0.8, 0.25) });
};

const Insignia: React.FC<{ tam?: number }> = ({ tam = 110 }) => (
  <div style={{ width: tam, height: tam, borderRadius: "50%", background: CELESTE, border: `${tam * 0.06}px solid white`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TITULO, fontSize: tam * 0.62, color: "white", boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>A</div>
);

// ---------------------------------------------------------------- 1. gancho: la estación que pasa por la ventanilla
const Gancho: React.FC = () => {
  const abs = useAbs();
  const x = pasoEstacion(abs, 0.2, 11.8);
  const titulo = useEntrada(M.pasco2 - 0.1, { damping: 11, stiffness: 200 });
  return (
    <AbsoluteFill>
      <Ventanilla xEst={x} velocidad={1.4} />
      <Sello en={M.setenta} hasta={M.pasco2 - 0.15} texto={<>CERRADA<br />HACE 70 AÑOS</>} x={540} y={700} rot={-7} tam={110} />
      {titulo > 0 && (
        <div style={{ position: "absolute", left: 140, top: 520, width: 800, transform: `scale(${1.8 - 0.8 * titulo}) rotate(-2deg)`, opacity: Math.min(1, titulo * 1.5) }}>
          <div style={{ background: "#1d3d6b", border: "10px solid #f1ead8", borderRadius: 22, padding: "18px 0 8px", textAlign: "center", fontFamily: TITULO, fontSize: 150, letterSpacing: 18, color: "#f6f1e2", boxShadow: "0 30px 80px rgba(0,0,0,.8)" }}>
            PASCO SUR
          </div>
        </div>
      )}
      <Chip en={M.verdad - 0.05} x={330} y={800} fondo={VERDE} tam={60}><span style={{ color: "#06210f" }}>✓ VERDAD</span></Chip>
      <Chip en={M.leyenda2 - 0.05} x={760} y={800} fondo={VIOLETA} tam={60}>👻 LEYENDA</Chip>
      <Fundido entrada={0} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. 1913: el primer subte
const Vagon: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    <path d="M0 40 Q 0 0 60 0 H 700 Q 760 0 760 40 V 250 H 0 Z" fill="#7a4421" stroke="#2e170a" strokeWidth={6} />
    <rect x={0} y={60} width={760} height={10} fill="#d9b35a" />
    <rect x={0} y={200} width={760} height={10} fill="#d9b35a" />
    {Array.from({ length: 7 }, (_, i) => <rect key={i} x={40 + i * 100} y={85} width={70} height={95} rx={8} fill="#f7dfa0" stroke="#2e170a" strokeWidth={5} />)}
    <text x={380} y={243} textAnchor="middle" fontFamily="Reel Anton" fontSize={30} letterSpacing={6} fill="#f1ead8">ANGLO ARGENTINO</text>
    {[120, 210, 550, 640].map((cx) => <circle key={cx} cx={cx} cy={268} r={34} fill="#1b1714" stroke="#555" strokeWidth={6} />)}
  </g>
);

const Inicio: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const n = useEntrada(M["1913"] - 0.1, { damping: 11, stiffness: 200 });
  const x = interpolate(abs, [s(ESC.inicio.inicio + 0.3), s(M["1913"] + 1.6)], [1150, 160], { ...clamp, easing: Easing.out(Easing.cubic) });
  const insignia = useEntrada(ESC.inicio.inicio + 0.3);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #2b2118, #120d09)" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", filter: "sepia(.85) contrast(1.05) brightness(.9)" }}>
        <g transform="translate(-160, 360) scale(1.25)">
          <ParedEstacion id="ini" luz={0.95} />
        </g>
        <Vagon x={x} y={830 + Math.sin(f / 3) * 1.5} />
      </svg>
      {n > 0 && (
        <div style={{ position: "absolute", left: 0, top: 260, width: 1080, textAlign: "center", fontFamily: TITULO, fontSize: 300, color: "#f6e7c4", letterSpacing: 10, transform: `scale(${1.6 - 0.6 * n})`, opacity: Math.min(1, n), textShadow: "0 14px 50px rgba(0,0,0,.8)" }}>
          1913
        </div>
      )}
      {insignia > 0 && (
        <div style={{ position: "absolute", left: 80, top: 300, transform: `scale(${insignia})` }}>
          <Insignia />
        </div>
      )}
      <Chip en={M.primer - 0.1} x={540} y={1150} fondo={ORO} tam={56}><span style={{ color: "#111" }}>🚇 EL PRIMER SUBTE DE LATINOAMÉRICA</span></Chip>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,.6) 100%)" }} />
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3 y 4. el esquema de los andenes (y el cierre)
type Anden = { nombre: string; x: number; arriba: boolean; aparece: number; cierra?: number };
const MAPA_Y = 300;
const PISTA_ARRIBA = 330;
const PISTA_ABAJO = 440;
const Mapa: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const p = useEntrada(ESC.andenes.inicio + 0.2);
  // Pasco Sur primero aparece enfrentado (no entra) y después se corre
  const corrido = interpolate(abs, [s(M.separadas - 0.1), s(M.separadas + 0.5)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ANDENES: Anden[] = [
    { nombre: "PASCO", x: 560, arriba: true, aparece: M.rivadavia + 0.6 },
    { nombre: "PASCO SUR", x: lerp(560, 730, corrido), arriba: false, aparece: M.enfrentados - 0.2, cierra: M.cerraron },
    { nombre: "ALBERTI NORTE", x: 110, arriba: true, aparece: M.alberti5, cierra: M.alberti7 },
    { nombre: "ALBERTI", x: 280, arriba: false, aparece: M.alberti5 + 0.25 },
  ];
  const noEntra = abs >= s(M.enfrentados) && abs < s(M.separadas);
  const tren = (t0: number, t1: number, haciaDerecha: boolean) => {
    if (abs < s(t0) || abs > s(t1)) return null;
    const x = interpolate(abs, [s(t0), s(t1)], haciaDerecha ? [-200, 1100] : [1100, -200], clamp);
    const y = haciaDerecha ? PISTA_ARRIBA : PISTA_ABAJO;
    return <rect x={x} y={y - 20} width={200} height={40} rx={14} fill={CELESTE} stroke="#fff" strokeWidth={4} />;
  };
  const resaltaArriba = abs >= s(M.plaza - 0.1) && abs < s(M.sur5 - 0.1);
  const resaltaAbajo = abs >= s(M.sur5 - 0.1) && abs < s(M.alberti5 - 0.1);
  if (p === 0) return null;
  return (
    <div style={{ position: "absolute", left: 30, top: MAPA_Y, width: 1020, height: 640, borderRadius: 26, background: "rgba(12,12,16,.9)", border: "3px solid rgba(63,195,232,.45)", opacity: Math.min(1, p * 1.5), transform: `scale(${0.92 + 0.08 * p})`, overflow: "hidden" }}>
      <svg width={1020} height={640} viewBox="0 0 1020 640">
        <defs>
          <pattern id="rayado" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={16} height={16} fill="#3a1d22" />
            <rect width={6} height={16} fill="#6b2a33" />
          </pattern>
        </defs>
        {/* la avenida, arriba del túnel */}
        {abs >= s(M.rivadavia - 0.15) && (
          <g opacity={interpolate(abs, [s(M.rivadavia - 0.15), s(M.rivadavia + 0.3)], [0, 1], clamp)}>
            <rect x={0} y={235} width={1020} height={300} fill="rgba(255,255,255,.06)" />
            <line x1={0} y1={235} x2={1020} y2={235} stroke="rgba(255,255,255,.35)" strokeWidth={4} strokeDasharray="18 12" />
            <line x1={0} y1={535} x2={1020} y2={535} stroke="rgba(255,255,255,.35)" strokeWidth={4} strokeDasharray="18 12" />
            <text x={510} y={130} textAnchor="middle" fontFamily="Reel Elite" fontSize={34} fill="rgba(255,255,255,.75)" letterSpacing={3}>(arriba) AV. RIVADAVIA, ANGOSTA</text>
          </g>
        )}
        {/* vías */}
        {[PISTA_ARRIBA, PISTA_ABAJO].map((y) => (
          <g key={y}>
            <line x1={0} y1={y - 10} x2={1020} y2={y - 10} stroke="#7d7d7d" strokeWidth={4} />
            <line x1={0} y1={y + 10} x2={1020} y2={y + 10} stroke="#7d7d7d" strokeWidth={4} />
          </g>
        ))}
        {tren(M.plaza - 0.2, M.plaza + 2.4, true)}
        {tren(M.sur5 - 0.2, M.sur5 + 2.4, false)}
        {/* andenes */}
        {ANDENES.map((a) => {
          const o = interpolate(abs, [s(a.aparece), s(a.aparece) + 8], [0, 1], clamp);
          if (o === 0) return null;
          const cerrado = a.cierra !== undefined && abs >= s(a.cierra);
          const pc = a.cierra !== undefined ? interpolate(abs, [s(a.cierra), s(a.cierra) + 10], [0, 1], clamp) : 0;
          const y = a.arriba ? PISTA_ARRIBA - 80 : PISTA_ABAJO + 28;
          const resaltado = (a.arriba && a.nombre === "PASCO" && resaltaArriba) || (!a.arriba && a.nombre === "PASCO SUR" && resaltaAbajo);
          const fallido = noEntra && a.nombre === "PASCO SUR";
          return (
            <g key={a.nombre} opacity={o}>
              <rect x={a.x} y={y} width={220} height={52} rx={8} fill={cerrado ? "url(#rayado)" : fallido ? "rgba(255,77,94,.35)" : AZULEJO} stroke={resaltado ? ORO : cerrado ? ROJO : "#fff"} strokeWidth={resaltado ? 8 : 3} />
              <text x={a.x + 110} y={a.arriba ? y - 16 : y + 96} textAnchor="middle" fontFamily="Reel Anton" fontSize={a.nombre.length > 10 ? 34 : 40} letterSpacing={2} fill={cerrado ? ROJO : resaltado ? ORO : "white"}>
                {a.nombre}
              </text>
              {cerrado && (
                <text x={a.x + 110} y={y + 40} textAnchor="middle" fontFamily="Reel Anton" fontSize={36} fill="white" opacity={pc} letterSpacing={3}>CERRADA</text>
              )}
            </g>
          );
        })}
        {noEntra && (
          <g transform={`translate(670, 470) scale(${0.8 + 0.2 * Math.abs(Math.sin(f / 4))})`}>
            <text x={0} y={0} textAnchor="middle" fontFamily="Reel Anton" fontSize={90} fill={ROJO}>✗</text>
          </g>
        )}
        {/* destinos */}
        {abs >= s(M.plaza - 0.2) && <text x={1000} y={PISTA_ARRIBA - 22} textAnchor="end" fontFamily="Reel Anton" fontSize={30} fill={CELESTE}>PLAZA DE MAYO →</text>}
        {abs >= s(M.sur5 - 0.2) && <text x={20} y={PISTA_ABAJO + 48} textAnchor="start" fontFamily="Reel Anton" fontSize={30} fill={CELESTE}>← PRIMERA JUNTA</text>}
      </svg>
      <div style={{ position: "absolute", left: 0, top: 22, width: 1020, textAlign: "center", fontFamily: TITULO, fontSize: 54, color: "white" }}>
        {abs < s(M.separadas - 0.1) ? (
          <>¿DOS ANDENES <span style={{ background: ROJO, borderRadius: 10, padding: "0 12px" }}>ENFRENTADOS</span>?</>
        ) : (
          <>DOS ESTACIONES, <span style={{ background: MAGENTA, borderRadius: 10, padding: "0 12px" }}>UNA POR SENTIDO</span></>
        )}
      </div>
      <div style={{ position: "absolute", right: 24, bottom: 14, fontFamily: MANO, fontSize: 30, color: "rgba(255,255,255,.55)" }}>esquema, no a escala</div>
    </div>
  );
};

const Andenes: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #17222b, #050608)" }}>
    <Mapa />
    <Fundido entrada={10} />
  </AbsoluteFill>
);

const ElCierre: React.FC = () => {
  const abs = useAbs();
  const ok = useEntrada(M.comprobado - 0.1);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #2a1419, #050608)" }}>
      <Mapa />
      {ok > 0 && abs < s(M.misterio + 0.6) && (
        <div style={{ position: "absolute", left: 0, top: 975, width: 1080, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: TITULO, fontSize: 62, color: "#06210f", background: VERDE, borderRadius: 16, padding: "10px 28px 6px", transform: `scale(${0.6 + 0.4 * ok})`, boxShadow: "0 0 0 5px #000" }}>✓ HASTA ACÁ: COMPROBADO</div>
        </div>
      )}
      <Sello en={M.misterio} hasta={M.cerraron - 0.2} texto="?" x={540} y={560} rot={-6} tam={260} />
      <Sello en={M.oficial} hasta={M.fecha - 0.25} texto={<>SIN EXPLICACIÓN<br />OFICIAL</>} x={540} y={1020} rot={-5} tam={84} />
      <Ficha en={M.fecha - 0.1} x={170} y={970} ancho={740} rot={-2} tam={56} lineas={["FECHA DE CIERRE", `¿1951?   ¿1953?`]} />
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. teoría 1: los frenos
type Parada = { nombre: string; cerrada?: boolean };
const IDA: Parada[] = [{ nombre: "CONGRESO" }, { nombre: "PASCO SUR", cerrada: true }, { nombre: "ALBERTI" }, { nombre: "ONCE" }];
const VUELTA: Parada[] = [{ nombre: "CONGRESO" }, { nombre: "PASCO" }, { nombre: "ALBERTI NORTE", cerrada: true }, { nombre: "ONCE" }];
const XS = [120, 370, 640, 900];
/** x del tren que para en cada estación: viaja 40% del tramo, para 60% */
const recorrido = (abs: number, t0: number, t1: number, paradas: number[], salteadas: boolean[]) => {
  const tramos = paradas.length - 1;
  const p = interpolate(abs, [s(t0), s(t1)], [0, tramos], clamp);
  const i = Math.min(tramos - 1, Math.floor(p));
  const u = p - i;
  const para = !salteadas[i + 1] && i + 1 < tramos;
  const mov = para ? Math.min(1, u / 0.65) : u;
  const e = para ? Easing.inOut(Easing.cubic)(mov) : mov;
  return { x: lerp(paradas[i], paradas[i + 1], e), frenado: para && u > 0.55 && u < 1 };
};

const Teoria1: React.FC = () => {
  const abs = useAbs();
  const p = useEntrada(ESC.teoria1.inicio + 0.3);
  const cerradas = interpolate(abs, [s(M.cerrando - 0.1), s(M.cerrando + 0.4)], [0, 1], clamp);
  const fila = (y: number, titulo: string, paradas: Parada[], invertir: boolean) => {
    const xs = invertir ? [...XS].reverse() : XS;
    const sinCerrar = recorrido(abs, M.frenaba - 0.3, M.cerrando - 0.2, xs, paradas.map(() => false));
    const conCierre = recorrido(abs, M.cerrando + 0.3, M.rapido + 0.6, xs, paradas.map((q) => !!q.cerrada && cerradas > 0.5));
    const t = abs < s(M.cerrando) ? sinCerrar : conCierre;
    return (
      <g>
        <text x={30} y={y - 70} fontFamily="Reel Anton" fontSize={36} fill={CELESTE}>{titulo}</text>
        <line x1={XS[0]} y1={y} x2={XS[3]} y2={y} stroke="#888" strokeWidth={8} />
        {paradas.map((q, i) => {
          const x = xs[i];
          const tachada = q.cerrada ? cerradas : 0;
          return (
            <g key={q.nombre} opacity={1 - 0.55 * tachada}>
              <circle cx={x} cy={y} r={22} fill={q.cerrada && tachada > 0.5 ? "#3a1d22" : "white"} stroke="#000" strokeWidth={4} />
              <text x={x} y={y + 64} textAnchor="middle" fontFamily="Reel Anton" fontSize={q.nombre.length > 9 ? 28 : 32} fill="white">{q.nombre}</text>
              {tachada > 0 && <text x={x} y={y + 22} textAnchor="middle" fontFamily="Reel Anton" fontSize={90 * tachada} fill={ROJO}>✗</text>}
            </g>
          );
        })}
        <g transform={`translate(${t.x}, ${y - 34})`}>
          <rect x={-60} y={-24} width={120} height={44} rx={14} fill={CELESTE} stroke="#fff" strokeWidth={4} />
          {t.frenado && <text x={0} y={-40} textAnchor="middle" fontFamily="Reel Anton" fontSize={30} fill={ROJO}>FRENA</text>}
        </g>
      </g>
    );
  };
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #172a22, #050608)" }}>
      {p > 0 && (
        <div style={{ position: "absolute", left: 30, top: 300, width: 1020, height: 700, borderRadius: 26, background: "rgba(12,12,16,.9)", border: "3px solid rgba(255,200,87,.4)", opacity: Math.min(1, p * 1.5) }}>
          <div style={{ position: "absolute", left: 0, top: 24, width: 1020, textAlign: "center", fontFamily: TITULO, fontSize: 56, color: "white" }}>
            {abs < s(M.cerrando - 0.1) ? <>FRENA, ARRANCA, <span style={{ background: ROJO, borderRadius: 10, padding: "0 12px" }}>FRENA…</span></> : <>CERRANDO DOS: <span style={{ background: VERDE, color: "#06210f", borderRadius: 10, padding: "0 12px" }}>MENOS FRENOS</span></>}
          </div>
          <svg width={1020} height={700} viewBox="0 0 1020 700">
            {fila(270, "IDA →", IDA, false)}
            {fila(540, "← VUELTA", VUELTA, true)}
          </svg>
        </div>
      )}
      <Chip en={M.rapido - 0.1} x={540} y={1035} fondo={ORO} tam={64}><span style={{ color: "#111" }}>⚡ VIAJE MÁS RÁPIDO</span></Chip>
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. teoría 2: el incendio de la Casa del Pueblo
const Teoria2: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const fuego = interpolate(abs, [s(M.incendiaron - 0.1), s(M.incendiaron + 1.2)], [0, 1], clamp) * interpolate(abs, [s(M.problema - 0.4), s(M.problema + 0.6)], [1, 0.35], clamp);
  const abajo = useEntrada(M.arriba - 0.1);
  const apagada = interpolate(abs, [s(M.meses), s(M.meses + 0.8)], [0, 1], clamp);
  const VENTANAS = Array.from({ length: 3 }, (_, piso) => Array.from({ length: 5 }, (_, c) => ({ x: 250 + c * 120, y: 540 + piso * 120 }))).flat();
  return (
    <AbsoluteFill style={{ background: "#07080c" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="noche" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b0f1e" />
            <stop offset="1" stopColor={fuego > 0 ? "#4a1c0c" : "#1a1d2c"} />
          </linearGradient>
          <filter id="humo"><feGaussianBlur stdDeviation="18" /></filter>
          <filter id="llama"><feGaussianBlur stdDeviation="4" /></filter>
        </defs>
        <rect x={0} y={0} width={1080} height={900} fill="url(#noche)" />
        {/* humo */}
        {fuego > 0 && Array.from({ length: 9 }, (_, i) => {
          const ciclo = ((f + i * 17) % 90) / 90;
          return <circle key={i} cx={300 + i * 60 + Math.sin(f / 20 + i) * 30} cy={450 - ciclo * 260} r={50 + ciclo * 90} fill="#2a2a2e" opacity={fuego * (1 - ciclo) * 0.8} filter="url(#humo)" />;
        })}
        {/* edificio */}
        <rect x={210} y={480} width={660} height={420} fill="#3b3430" stroke="#1d1916" strokeWidth={6} />
        <rect x={190} y={450} width={700} height={50} fill="#2a2420" />
        <text x={540} y={487} textAnchor="middle" fontFamily="Reel Anton" fontSize={36} letterSpacing={8} fill="#e8d9b0">CASA DEL PUEBLO</text>
        {VENTANAS.map((v, i) => {
          const fl = fuego * (0.65 + 0.35 * random(`v${i}${Math.floor(f / 3)}`));
          return <rect key={i} x={v.x} y={v.y} width={70} height={90} fill={fuego > 0 ? `rgb(${Math.round(lerp(40, 255, fl))}, ${Math.round(lerp(40, 140, fl))}, ${Math.round(lerp(50, 40, fl))})` : "#e8c27a"} opacity={fuego > 0 ? 1 : 0.35} />;
        })}
        {/* llamas */}
        {fuego > 0 && Array.from({ length: 12 }, (_, i) => {
          const h = (60 + 70 * random(`fh${i}${Math.floor(f / 2)}`)) * fuego;
          const x = 230 + i * 55;
          return <path key={i} d={`M${x - 30} 455 Q ${x - 10} ${455 - h * 0.6} ${x} ${455 - h} Q ${x + 12} ${455 - h * 0.5} ${x + 30} 455 Z`} fill={i % 2 ? "#ff8a1e" : "#ffcf4a"} opacity={0.9} filter="url(#llama)" />;
        })}
        {/* vereda y corte del subsuelo */}
        <rect x={0} y={900} width={1080} height={16} fill="#5d5a55" />
        <rect x={0} y={916} width={1080} height={20} fill="#2a2420" />
        {abajo > 0 && (
          <g opacity={Math.min(1, abajo * 1.5)}>
            <g transform="translate(0, 940) scale(0.45)">
              <ParedEstacion id="t2" luz={1 - apagada * 0.85} />
            </g>
          </g>
        )}
      </svg>
      {abajo > 0 && (
        <div style={{ position: "absolute", left: 640, top: 960, fontFamily: MANO, fontSize: 44, color: ORO, opacity: Math.min(1, abajo * 1.5), textShadow: contorno(2) }}>
          ↑ justo arriba de<br />la estación
        </div>
      )}
      <Chip en={M.abril - 0.1} hasta={M.meses - 0.3} x={540} y={330} fondo={ROJO} tam={56}>🔥 15 DE ABRIL DE 1953</Chip>
      <Chip en={M.meses - 0.05} hasta={M.problema - 0.2} x={540} y={330} fondo="rgba(10,12,18,.9)" tam={56}>MESES DESPUÉS → <span style={{ color: ROJO }}>CIERRA</span></Chip>
      <Sello en={M.problema} hasta={M.alberti10 - 0.15} texto="PERO…" x={540} y={700} rot={-6} tam={150} color={ORO} />
      <Sello en={M.alberti10} texto={<>¿Y ALBERTI<br />NORTE?</>} x={540} y={700} rot={-6} tam={120} color={ORO} />
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. lo que quedó adentro + la ventanilla
const Adentro: React.FC = () => {
  const abs = useAbs();
  const ESC_E = 1.3;
  const centro = interpolate(
    abs,
    [s(ESC.adentro.inicio), s(M.azulejos), s(M.molinetes - 0.3), s(M.boleterias - 0.3), s(M.carteles - 0.3), s(M.pared)],
    [420, 480, 930, 1355, 1830, 1830],
    { ...clamp, easing: Easing.inOut(Easing.cubic) },
  );
  const tx = 540 - centro * ESC_E;
  const en = (m: number, hasta?: number) => (abs < s(m - 0.1) || (hasta !== undefined && abs > s(hasta)) ? 0 : interpolate(abs, [s(m - 0.1), s(m + 0.3)], [0, 1], clamp));
  const giro = interpolate(abs, [s(M.molinetes), s(M.molinetes + 0.8)], [0, 120], clamp);
  const ventana = abs >= s(M.primera - 0.3);
  // pared de ladrillos que tapa todo
  const ladrillos = interpolate(abs, [s(M.escondido), s(M.pared + 0.5)], [0, 1], clamp);
  const FILAS = 34;
  if (ventana) {
    const x = pasoEstacion(abs, M.primera + 0.3, M.ve + 2.2);
    return (
      <AbsoluteFill>
        <Ventanilla xEst={x} luzEst={0.7} velocidad={1.2} />
        <Chip en={M.primera - 0.2} x={540} y={340} fondo={CELESTE} tam={54}>🚇 HACIA PRIMERA JUNTA</Chip>
        <Chip en={M.primera + 0.6} x={540} y={1040} fondo="rgba(10,12,18,.92)" tam={50}>ENTRE CONGRESO Y ALBERTI</Chip>
        <Sello en={M.segundos} texto="👀 UNOS SEGUNDOS" x={540} y={560} rot={-6} tam={96} color={ORO} hasta={M.ve + 2.0} />
        <Fundido entrada={8} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(${tx}, 300) scale(${ESC_E})`}>
          <ParedEstacion id="ad" luz={0.85} titila resalte={{ azulejos: en(M.azulejos, M.molinetes - 0.3), molinetes: en(M.molinetes, M.boleterias - 0.3), boleteria: en(M.boleterias, M.carteles - 0.3), cartel: en(M.carteles, M.escondido) }} giro={giro} />
        </g>
        {ladrillos > 0 &&
          Array.from({ length: FILAS }, (_, r) => {
            const pr = interpolate(ladrillos * FILAS, [r, r + 1], [0, 1], clamp);
            if (pr === 0) return null;
            const y = 1920 - (r + 1) * 56;
            return (
              <g key={r} transform={`translate(0, ${(1 - pr) * -80})`} opacity={pr}>
                {Array.from({ length: 10 }, (_, c) => (
                  <rect key={c} x={c * 120 - (r % 2 ? 60 : 0)} y={y} width={116} height={52} rx={4} fill={`rgb(${150 + random(`b${r}${c}`) * 40}, ${70 + random(`c${r}${c}`) * 25}, ${50 + random(`d${r}${c}`) * 15})`} stroke="#5a4a40" strokeWidth={4} />
                ))}
              </g>
            );
          })}
      </svg>
      <Chip en={M.azulejos - 0.1} hasta={M.molinetes - 0.4} x={540} y={310} fondo={ORO} tam={58}><span style={{ color: "#111" }}>AZULEJOS ORIGINALES</span></Chip>
      <Chip en={M.molinetes - 0.1} hasta={M.boleterias - 0.4} x={540} y={310} fondo={ORO} tam={58}><span style={{ color: "#111" }}>MOLINETES</span></Chip>
      <Chip en={M.boleterias - 0.1} hasta={M.carteles - 0.4} x={540} y={310} fondo={ORO} tam={58}><span style={{ color: "#111" }}>BOLETERÍAS</span></Chip>
      <Chip en={M.carteles - 0.1} hasta={M.escondido - 0.2} x={540} y={310} fondo={ORO} tam={58}><span style={{ color: "#111" }}>CARTELES DE 1913</span></Chip>
      <Sello en={M.pared} texto={<>DETRÁS DE UNA<br />PARED</>} x={540} y={700} rot={-6} tam={110} />
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. leyendas: el túnel
const Leyendas: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const PF = { x: 540, y: 720 };
  const novia = interpolate(abs, [s(M.novia), s(M.novia + 0.8), s(M.cruz - 0.2), s(M.cruz + 0.4)], [0, 0.55, 0.45, 0], clamp);
  const cruz = interpolate(abs, [s(M.cruz), s(M.cruz + 0.6)], [0, 1], clamp);
  const parp = random(`lz${Math.floor(f / 4)}`) > 0.85 ? 0.35 : 1;
  const zoom = interpolate(f, [0, 360], [1, 1.12], clamp) + golpe(abs);
  const arcos = Array.from({ length: 9 }, (_, i) => {
    const k = Math.pow(0.72, i);
    return { w: 1500 * k, h: 1300 * k, k };
  });
  return (
    <AbsoluteFill style={{ background: "#020203", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${PF.x}px ${PF.y}px` }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <defs>
            <radialGradient id="foco" cx="0.5" cy="0.4" r="0.6">
              <stop offset="0" stopColor="#7a8fff" stopOpacity="0.28" />
              <stop offset="1" stopColor="#000" stopOpacity="0" />
            </radialGradient>
            <filter id="fantasma"><feGaussianBlur stdDeviation="6" /></filter>
            <filter id="halo"><feGaussianBlur stdDeviation="12" /></filter>
          </defs>
          <rect width={1080} height={1920} fill="url(#foco)" opacity={parp} />
          {[...arcos].reverse().map((a, i) => (
            <path key={i} d={`M ${PF.x - a.w / 2} ${PF.y + a.h * 0.55} V ${PF.y - a.h * 0.1} Q ${PF.x - a.w / 2} ${PF.y - a.h * 0.45} ${PF.x} ${PF.y - a.h * 0.45} Q ${PF.x + a.w / 2} ${PF.y - a.h * 0.45} ${PF.x + a.w / 2} ${PF.y - a.h * 0.1} V ${PF.y + a.h * 0.55}`} fill="none" stroke={`rgba(150,160,200,${0.08 + 0.35 * a.k})`} strokeWidth={4 + 14 * a.k} />
          ))}
          {/* vías */}
          {[-1, 1].map((l) => <line key={l} x1={PF.x + l * 330} y1={1920} x2={PF.x + l * 22} y2={PF.y + 30} stroke="#5d6070" strokeWidth={10} opacity={0.7} />)}
          {Array.from({ length: 14 }, (_, i) => {
            const k = Math.pow(0.8, i);
            const y = PF.y + 30 + 1170 * k;
            return <line key={i} x1={PF.x - 420 * k} y1={y} x2={PF.x + 420 * k} y2={y} stroke="#2d2a28" strokeWidth={4 + 22 * k} />;
          })}
          {/* lamparitas del túnel */}
          {Array.from({ length: 6 }, (_, i) => {
            const k = Math.pow(0.7, i + 1);
            return <circle key={i} cx={PF.x - 700 * k} cy={PF.y - 300 * k} r={4 + 14 * k} fill="#ffe0a0" opacity={0.7 * parp} />;
          })}
          {/* la novia: una figura blanca, borrosa, al fondo */}
          {novia > 0 && (
            <g transform={`translate(${PF.x + Math.sin(f / 14) * 10}, ${PF.y + 120}) scale(${1 + (abs - s(M.novia)) / 300})`} opacity={novia} filter="url(#fantasma)">
              <path d="M0 -150 C 30 -150 36 -110 30 -90 C 70 -60 80 40 95 150 L -95 150 C -80 40 -70 -60 -30 -90 C -36 -110 -30 -150 0 -150 Z" fill="#eef0ff" />
              <path d="M-40 -130 C -120 -40 -110 80 -140 150 L -95 150 Z" fill="#eef0ff" opacity={0.6} />
            </g>
          )}
          {/* la cruz blanca en la pared */}
          {cruz > 0 && (
            <g transform="translate(250, 640)" opacity={cruz}>
              <g filter="url(#halo)"><rect x={-14} y={-90} width={28} height={180} fill="#fff" /><rect x={-60} y={-50} width={120} height={26} fill="#fff" /></g>
              <rect x={-11} y={-90} width={22} height={180} fill="#fff" />
              <rect x={-58} y={-48} width={116} height={22} fill="#fff" />
            </g>
          )}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: VIOLETA, mixBlendMode: "color", opacity: 0.25 }} />
      <Chip en={M.novia - 0.1} hasta={M.cruz - 0.3} x={540} y={1060} fondo="rgba(30,20,50,.9)" tam={52}>“UNA NOVIA ABANDONADA…”</Chip>
      <Chip en={M.cruz - 0.1} hasta={M.eso - 0.3} x={540} y={1060} fondo="rgba(30,20,50,.9)" tam={52}>“UNA CRUZ BLANCA EN EL TÚNEL”</Chip>
      <Sello en={M.eso} hasta={M.prueba - 0.15} texto="👻 LEYENDA" x={540} y={560} rot={-6} tam={130} color={VIOLETA} />
      <Sello en={M.prueba} texto={<>SIN NINGUNA<br />PRUEBA</>} x={540} y={560} rot={6} tam={120} color={VIOLETA} />
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9. hoy: monumento, museo, oscuridad
const Final: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const apagon = interpolate(abs, [s(M.oscuras - 0.1), s(M.oscuras + 0.6)], [0, 1], clamp);
  const parp = apagon > 0 && apagon < 1 ? (random(`ap${f}`) > 0.5 ? 1 : 0.2) : 1;
  const luz = lerp(0.8, 0.06, apagon) * parp;
  const escala = 1.45 + interpolate(f, [0, 300], [0, 0.15], clamp);
  const cartel = interpolate(abs, [s(M.esperando - 0.1), s(M.esperando + 0.6)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(${540 - 1830 * escala}, ${330}) scale(${escala})`}>
          <ParedEstacion id="fin" luz={luz} titila={apagon === 0} />
          {cartel > 0 && (
            <g opacity={cartel * (0.75 + 0.25 * Math.sin(f / 6))}>
              <rect x={1640} y={212} width={380} height={100} rx={12} fill="none" stroke="#9fd8ff" strokeWidth={6} style={{ filter: "drop-shadow(0 0 18px #9fd8ff)" }} />
              <text x={1830} y={286} textAnchor="middle" fontFamily="Reel Anton" fontSize={74} letterSpacing={14} fill="#cfe9ff" style={{ filter: "drop-shadow(0 0 10px #9fd8ff)" }}>PASCO</text>
            </g>
          )}
        </g>
      </svg>
      <Ficha en={M.monumento - 0.1} hasta={M.museo - 0.3} x={120} y={330} ancho={840} rot={-2} tam={52} lineas={["DECRETO 437 · 1997", "MONUMENTO HISTÓRICO", "NACIONAL"]} />
      <Chip en={M.museo - 0.1} hasta={M.oscuras - 0.2} x={540} y={340} fondo={ORO} tam={60}><span style={{ color: "#111" }}>🏛 PROYECTO: MUSEO</span></Chip>
      <Chip en={M.ahora - 0.1} hasta={M.oscuras - 0.2} x={540} y={460} fondo="rgba(10,12,18,.92)" tam={56}>¿CUÁNDO? <span style={{ color: ROJO }}>SIN FECHA</span></Chip>
      <Fundido entrada={10} />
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
  return (
    <div style={{ position: "absolute", left: 60, top: 1270, width: 960, display: "flex", justifyContent: "center", alignItems: "center", flexWrap: "wrap", gap: "0 26px", transform: `scale(${0.85 + 0.15 * pop})` }}>
      {g.palabras.map((p, i) => {
        const on = i === activa;
        return (
          <span
            key={i}
            style={{
              fontFamily: TITULO, fontSize: 118, lineHeight: 1.15, textTransform: "uppercase", color: "white",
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
const Caja: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ background: MAGENTA, borderRadius: 14, padding: "0 18px", boxShadow: "0 0 0 5px #000, 0 10px 24px rgba(0,0,0,.5)", textShadow: "0 4px 14px rgba(0,0,0,.45)" }}>{children}</span>
);

const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const entra = (desde: number) => spring({ frame: f - desde, fps, config: { damping: 12, stiffness: 200 } });
  const a = entra(0);
  const b = entra(10);
  const c = entra(30);
  const oscuro = interpolate(f, [0, 16], [0, 0.35], clamp);
  const negro = interpolate(f, [durationInFrames - 10, durationInFrames - 1], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#000", opacity: oscuro }} />
      <div style={{ position: "absolute", left: 40, top: 960, width: 1000, textAlign: "center", fontFamily: TITULO, color: "white" }}>
        <div style={{ fontSize: 70, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>LÍNEA A · BUENOS AIRES</div>
        <div style={{ fontSize: 124, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          LA ESTACIÓN
          <br />
          <Caja>FANTASMA</Caja>
        </div>
        <div style={{ fontSize: 56, marginTop: 40, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>¿LA VISTE ALGUNA VEZ? COMENTÁ ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const CAPITULOS: Record<string, string> = {
  gancho: "LÍNEA A · BUENOS AIRES", inicio: "1913 · EL PRIMER SUBTE", andenes: "DOS ESTACIONES EN UNA", cierre: "EL CIERRE",
  teoria1: "TEORÍA 1 · LOS FRENOS", teoria2: "TEORÍA 2 · EL INCENDIO", adentro: "LO QUE QUEDÓ ADENTRO", leyendas: "LAS LEYENDAS", final: "HOY",
};
/** Qué tan seguro es lo que se cuenta en cada escena. */
const CERTEZA: Record<string, [string, string, string] | undefined> = {
  inicio: ["✓ COMPROBADO", VERDE, "#06210f"], andenes: ["✓ COMPROBADO", VERDE, "#06210f"], cierre: ["✓ COMPROBADO · LA CAUSA NO", VERDE, "#06210f"],
  teoria1: ["? TEORÍA · LA MÁS PROBABLE", ORO, "#111"], teoria2: ["? TEORÍA", ORO, "#111"], adentro: ["✓ COMPROBADO", VERDE, "#06210f"],
  leyendas: ["👻 LEYENDA · SIN PRUEBAS", VIOLETA, "white"], final: ["✓ COMPROBADO", VERDE, "#06210f"],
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
        MISTERIO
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

const Firma: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 1735, width: 1080, textAlign: "center", fontFamily: TITULO, fontSize: 62, color: "rgba(255,255,255,.9)", textShadow: contorno(3), letterSpacing: 1 }}>
    @sebranda
  </div>
);

const Grano: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity: 0.13, mixBlendMode: "overlay", backgroundPosition: `${Math.floor(random(`gx${f}`) * 200)}px ${Math.floor(random(`gy${f}`) * 200)}px`,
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
    return d < 0 || d > 8 ? acc : Math.max(acc, 0.4 * (1 - d / 8));
  }, 0);
  return <AbsoluteFill style={{ background: "#fff", opacity: o, mixBlendMode: "screen" }} />;
};

const ESCENAS: Record<string, React.FC> = { gancho: Gancho, inicio: Inicio, andenes: Andenes, cierre: ElCierre, teoria1: Teoria1, teoria2: Teoria2, adentro: Adentro, leyendas: Leyendas, final: Final };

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
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 820, background: "linear-gradient(0deg, rgba(0,0,0,.6), rgba(0,0,0,0))" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)" }} />
      <Grano />
      <Destellos />
      {conVoz && <Subtitulos />}
      <Sequence name="outro" from={s(LT.finVoz + 0.3)}>
        <Outro />
      </Sequence>
      <Etiqueta />
      <Firma />
      <Audio src={staticFile("audio/ambiente.wav")} volume={0.6} />
      {LT.voces.map((v) => (
        <Sequence key={v.id} name={`voz ${v.id}`} from={s(v.inicio)} durationInFrames={Math.ceil(v.duracion * FPS)} layout="none">
          <Audio src={staticFile(v.src)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
