/**
 * Reel "Agloe, el pueblo de papel": el pueblo que dos cartógrafos inventaron como trampa anticopia
 * (General Drafting, Nueva York) y que después apareció en la realidad.
 * Estilo "Misterio" (etiqueta magenta arriba, subtítulos grandes con la palabra en caja magenta,
 * "@sebranda" abajo al centro) con la etiqueta "HISTORIA". Todas las escenas están dibujadas en SVG.
 * Debajo del capítulo, una pastilla dice si lo que se cuenta está comprobado o es dudoso.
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

// ---------------------------------------------------------------- el mapa viejo
/** Punto de Agloe en el mapa (coordenadas del mapa). */
const AG = { x: 540, y: 820 };
type Estilo = "viejo" | "otro";
const COLORES: Record<Estilo, { papel: string; ruta: string; borde: string; tierra: string; agua: string; tinta: string; curvas: string }> = {
  viejo: { papel: PAPEL_C, ruta: "#c8412b", borde: "#6b2a1a", tierra: "#8a6a44", agua: "#6f9fc0", tinta: TINTA, curvas: "#b89a6a" },
  otro: { papel: "#e7edf0", ruta: "#2f7d4f", borde: "#173b27", tierra: "#7a7f86", agua: "#4f86c6", tinta: "#1d2b3a", curvas: "#a8b4bc" },
};
const PUEBLOS: [string, number, number][] = [["ROSCOE", 330, 1360], ["ROCKLAND", 170, 1150], ["BEAVERKILL", 830, 1260], ["DOWNSVILLE", 790, 430], ["WALTON", 250, 300], ["COLCHESTER", 880, 760]];

/**
 * Mapa de rutas antiguo. `camara` = [x, y, zoom]: el punto del mapa que queda en el centro de la pantalla.
 * `punto`, `nombre` y `circulo` (0..1) muestran el pueblo inventado.
 */
const Mapa: React.FC<{ camara?: [number, number, number]; punto?: number; nombre?: number; circulo?: number; estilo?: Estilo; titulo?: string; textoNombre?: string; centroY?: number }> = ({
  camara = [540, 820, 1], punto = 0, nombre = 0, circulo = 0, estilo = "viejo", titulo, textoNombre = "Agloe", centroY = 820,
}) => {
  const f = useCurrentFrame();
  const c = COLORES[estilo];
  const [cx, cy, z] = camara;
  const pulso = 1 + 0.15 * Math.sin(f / 5);
  return (
    <g transform={`translate(540, ${centroY}) scale(${z}) translate(${-cx}, ${-cy})`}>
      <rect x={-700} y={-500} width={2480} height={2900} fill={c.papel} />
      <rect x={-700} y={-500} width={2480} height={2900} filter="url(#papelRuido)" />
      {/* cuadrícula y pliegues del mapa */}
      {Array.from({ length: 14 }, (_, i) => <line key={`v${i}`} x1={-640 + i * 180} y1={-500} x2={-640 + i * 180} y2={2400} stroke={c.curvas} strokeWidth={1.5} opacity={0.5} />)}
      {Array.from({ length: 17 }, (_, i) => <line key={`h${i}`} x1={-700} y1={-460 + i * 180} x2={1780} y2={-460 + i * 180} stroke={c.curvas} strokeWidth={1.5} opacity={0.5} />)}
      {[180, 900].map((x) => <line key={x} x1={x} y1={-500} x2={x} y2={2400} stroke="#000" strokeOpacity={0.08} strokeWidth={10} />)}
      {/* curvas de nivel: las montañas */}
      {[[700, 560], [300, 760], [860, 1000], [420, 520], [150, 900]].map(([mx, my], k) => (
        <g key={k} opacity={0.75}>
          {[1, 0.78, 0.56, 0.34].map((r, i) => (
            <ellipse key={i} cx={mx + i * 6} cy={my - i * 4} rx={150 * r + random(`cr${k}`) * 40} ry={95 * r} fill="none" stroke={c.curvas} strokeWidth={3} transform={`rotate(${random(`ca${k}`) * 60 - 30}, ${mx}, ${my})`} />
          ))}
        </g>
      ))}
      {/* río y lago */}
      <path d="M -200 1500 C 100 1420 200 1300 330 1300 S 600 1360 760 1330 S 1000 1180 1300 1240" stroke={c.agua} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M 760 1330 C 800 1200 760 1080 820 980" stroke={c.agua} strokeWidth={7} fill="none" />
      <ellipse cx={720} cy={420} rx={120} ry={48} fill={c.agua} opacity={0.85} transform="rotate(-15, 720, 420)" />
      {/* rutas pavimentadas */}
      {["M -300 1650 C 100 1500 260 1420 330 1360 C 420 1280 420 1100 380 980 C 330 820 280 520 250 300 L 220 -300",
        "M 330 1360 C 500 1330 700 1290 830 1260 C 1000 1220 1200 1240 1500 1300",
        "M 250 300 C 450 380 620 430 790 430 C 950 430 1200 380 1500 300"].map((d, i) => (
        <g key={i}>
          <path d={d} stroke={c.borde} strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d={d} stroke={c.ruta} strokeWidth={14} fill="none" strokeLinecap="round" />
        </g>
      ))}
      {/* caminos de tierra: se cruzan donde está "Agloe" */}
      <path d={`M 380 980 C 430 920 480 860 ${AG.x} ${AG.y} C 600 780 640 700 700 560 C 740 470 770 450 790 430`} stroke={c.tierra} strokeWidth={6} strokeDasharray="16 10" fill="none" />
      <path d={`M 80 840 C 250 850 400 830 ${AG.x} ${AG.y} C 680 810 780 770 880 760`} stroke={c.tierra} strokeWidth={6} strokeDasharray="16 10" fill="none" />
      {/* pueblos reales */}
      {PUEBLOS.map(([n, x, y]) => (
        <g key={n}>
          <circle cx={x} cy={y} r={11} fill={c.papel} stroke={c.tinta} strokeWidth={5} />
          <text x={x + 20} y={y - 14} fontFamily={MAQUINA} fontSize={34} fill={c.tinta}>{n}</text>
        </g>
      ))}
      {titulo && (
        <g>
          <rect x={-120} y={-80} width={760} height={150} fill={c.papel} stroke={c.tinta} strokeWidth={6} />
          <text x={260} y={20} textAnchor="middle" fontFamily={TITULO} fontSize={72} fill={c.tinta} letterSpacing={3}>{titulo}</text>
        </g>
      )}
      {/* el pueblo inventado */}
      {circulo > 0 && (
        <circle cx={AG.x} cy={AG.y} r={90} fill="none" stroke={MAGENTA} strokeWidth={10} strokeDasharray={2 * Math.PI * 90} strokeDashoffset={2 * Math.PI * 90 * (1 - circulo)} transform={`rotate(-90, ${AG.x}, ${AG.y})`} strokeLinecap="round" />
      )}
      {punto > 0 && (
        <g>
          <circle cx={AG.x} cy={AG.y} r={60 * pulso} fill="url(#brilloMagenta)" opacity={0.5 * punto} />
          <circle cx={AG.x} cy={AG.y} r={13 * Math.min(1, punto * 1.3)} fill={c.tinta} />
        </g>
      )}
      {nombre > 0 && (
        <text x={AG.x + 26} y={AG.y - 22} fontFamily={MAQUINA} fontSize={40} fill={c.tinta} opacity={Math.min(1, nombre * 1.5)}>
          {textoNombre.slice(0, Math.ceil(textoNombre.length * nombre))}
        </text>
      )}
      <rect x={-700} y={-500} width={2480} height={2900} fill="url(#vinetaMapa)" />
    </g>
  );
};

/** Fondo de mesa de madera (para mapas sueltos, fichas y cuadernos). */
const Mesa: React.FC<{ luz?: boolean }> = ({ luz = true }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #5a3d24 0%, #2a1a0e 70%, #120a05 100%)" }}>
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {Array.from({ length: 22 }, (_, i) => (
        <path key={i} d={`M 0 ${i * 92 + 20} C 300 ${i * 92 + 20 + random(`m${i}`) * 30} 700 ${i * 92 + random(`n${i}`) * 30} 1080 ${i * 92 + 30}`} stroke="#000" strokeOpacity={0.18} strokeWidth={3} fill="none" />
      ))}
    </svg>
    {luz && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(255,231,168,.22) 0%, rgba(0,0,0,0) 60%)" }} />}
  </AbsoluteFill>
);

/** Un mapa chico doblado, apoyado en la mesa, con o sin el puntito de Agloe. */
const MapaChico: React.FC<{ x: number; y: number; ancho: number; alto: number; estilo?: Estilo; punto?: number; circulo?: number; titulo: string; rot?: number; opacidad?: number; escala?: number }> = ({
  x, y, ancho, alto, estilo = "viejo", punto = 0, circulo = 0, titulo, rot = 0, opacidad = 1, escala = 1,
}) => {
  const id = `mc${x}${y}${estilo}`;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${escala})`} opacity={opacidad}>
      <clipPath id={id}><rect x={-ancho / 2} y={-alto / 2} width={ancho} height={alto} /></clipPath>
      <rect x={-ancho / 2 + 14} y={-alto / 2 + 18} width={ancho} height={alto} fill="#000" opacity={0.45} filter="url(#blurSuave)" />
      <g clipPath={`url(#${id})`}>
        <g transform="scale(0.5) translate(-540, -820)">
          <Mapa camara={[540, 820, 1]} punto={punto} nombre={punto} circulo={circulo} estilo={estilo} />
        </g>
      </g>
      <rect x={-ancho / 2} y={-alto / 2} width={ancho} height={alto} fill="none" stroke="#000" strokeOpacity={0.4} strokeWidth={4} />
      <rect x={-ancho / 2} y={-alto / 2 - 70} width={ancho} height={64} rx={10} fill="rgba(10,12,18,.88)" />
      <text x={0} y={-alto / 2 - 22} textAnchor="middle" fontFamily={TITULO} fontSize={44} fill="white" letterSpacing={2}>{titulo}</text>
    </g>
  );
};

// ---------------------------------------------------------------- el cruce de caminos (paisaje)
type Hora = "dia" | "tarde" | "noche";
const CIELO: Record<Hora, [string, string, string, string]> = {
  dia: ["#7fb6e0", "#d8ecf5", "#5f8a55", "#466b3f"],
  tarde: ["#3b2a5a", "#f39a5b", "#4a5a3a", "#2f3d27"],
  noche: ["#0b1026", "#2b3a66", "#1d2a22", "#121a15"],
};
/** Paisaje de montaña con dos caminos de tierra que se cruzan. Los edificios se agregan con `children`. */
const Cruce: React.FC<{ hora?: Hora; children?: React.ReactNode }> = ({ hora = "dia", children }) => {
  const f = useCurrentFrame();
  const [c1, c2, p1, p2] = CIELO[hora];
  return (
    <g>
      <defs>
        <linearGradient id={`cielo${hora}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient>
        <linearGradient id={`pasto${hora}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={p1} /><stop offset="1" stopColor={p2} /></linearGradient>
      </defs>
      <rect width={1080} height={1920} fill={`url(#cielo${hora})`} />
      {hora === "noche" && Array.from({ length: 60 }, (_, i) => <circle key={i} cx={random(`es${i}`) * 1080} cy={random(`ey${i}`) * 900} r={1 + random(`er${i}`) * 2.5} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 20 + i))} />)}
      {hora === "tarde" && <circle cx={760} cy={880} r={110} fill="#ffd08a" opacity={0.9} />}
      {hora === "dia" && Array.from({ length: 4 }, (_, i) => {
        const x = ((i * 330 + f * 0.6) % 1500) - 200;
        return <g key={i} opacity={0.85}><ellipse cx={x} cy={300 + i * 110} rx={130} ry={40} fill="#fff" /><ellipse cx={x + 70} cy={280 + i * 110} rx={80} ry={45} fill="#fff" /></g>;
      })}
      {/* montañas lejanas y cercanas */}
      <path d="M 0 960 L 120 780 L 260 880 L 420 700 L 560 860 L 700 720 L 860 870 L 1000 760 L 1080 820 L 1080 1050 L 0 1050 Z" fill={p2} opacity={0.55} />
      <path d="M 0 1000 C 160 880 300 900 420 960 C 560 1030 700 900 860 920 C 960 935 1020 960 1080 990 L 1080 1100 L 0 1100 Z" fill={p2} opacity={0.8} />
      <rect y={1000} width={1080} height={920} fill={`url(#pasto${hora})`} />
      {/* árboles */}
      {Array.from({ length: 18 }, (_, i) => {
        const x = random(`ax${i}`) * 1080;
        const y = 990 + random(`ay${i}`) * 50;
        const h = 40 + random(`ah${i}`) * 40;
        return <path key={i} d={`M ${x} ${y - h} L ${x - h * 0.35} ${y} L ${x + h * 0.35} ${y} Z`} fill={p2} opacity={0.9} />;
      })}
      {/* camino que viene hacia nosotros y camino que cruza */}
      <path d="M 500 1010 L 580 1010 L 1000 1920 L 80 1920 Z" fill="#a8875c" />
      <path d="M 0 1090 C 300 1075 700 1070 1080 1060 L 1080 1110 C 700 1120 300 1125 0 1140 Z" fill="#a8875c" />
      <path d="M 540 1010 L 540 1920" stroke="#8a6a44" strokeWidth={6} strokeDasharray="30 30" opacity={0.5} />
      {children}
    </g>
  );
};

/** Almacén de campo de los años 30 con cartel. `p` lo hace crecer desde el piso. */
const Almacen: React.FC<{ x: number; y: number; k?: number; p: number; cartel?: number; fantasma?: number }> = ({ x, y, k = 1, p, cartel = 1, fantasma = 0 }) => {
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x}, ${y}) scale(${k}) scale(1, ${Math.min(1, p)})`} opacity={1 - fantasma * 0.75}>
      <rect x={-170} y={-200} width={340} height={200} fill="#b5683a" stroke="#4a2410" strokeWidth={6} />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={-170} y1={-180 + i * 20} x2={170} y2={-180 + i * 20} stroke="#4a2410" strokeOpacity={0.35} strokeWidth={3} />)}
      <path d="M -200 -200 L 0 -300 L 200 -200 Z" fill="#5a2b16" stroke="#2a1208" strokeWidth={6} />
      <rect x={-40} y={-110} width={80} height={110} fill="#3a1a0c" />
      <rect x={-140} y={-130} width={70} height={60} fill="#ffe7a8" stroke="#4a2410" strokeWidth={5} />
      <rect x={70} y={-130} width={70} height={60} fill="#ffe7a8" stroke="#4a2410" strokeWidth={5} />
      <rect x={-200} y={-6} width={400} height={14} fill="#4a2410" />
      <g opacity={cartel}>
        <rect x={-150} y={-262} width={300} height={56} fill={PAPEL_C} stroke="#2a1208" strokeWidth={5} />
        <text x={0} y={-243} textAnchor="middle" fontFamily={TITULO} fontSize={22} fill="#2a1208" letterSpacing={2}>GENERAL STORE</text>
        <text x={0} y={-214} textAnchor="middle" fontFamily={TITULO} fontSize={30} fill={ROJO} letterSpacing={4}>AGLOE</text>
      </g>
    </g>
  );
};

/** Cabaña de pesca junto al arroyo. */
const Cabana: React.FC<{ x: number; y: number; k?: number; p: number }> = ({ x, y, k = 1, p }) => {
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x}, ${y}) scale(${k}) scale(1, ${Math.min(1, p)})`}>
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-190} y={-180 + i * 26} width={380} height={24} rx={12} fill={i % 2 ? "#7a4a26" : "#8c5a30"} stroke="#3a1f0c" strokeWidth={3} />)}
      <path d="M -230 -170 L 0 -310 L 230 -170 Z" fill="#3e4a32" stroke="#1d2416" strokeWidth={6} />
      <rect x={-30} y={-110} width={70} height={110} fill="#2a160a" />
      <rect x={-150} y={-130} width={70} height={56} fill="#ffe7a8" stroke="#3a1f0c" strokeWidth={5} />
      <rect x={100} y={-130} width={60} height={56} fill="#ffe7a8" stroke="#3a1f0c" strokeWidth={5} />
      <rect x={110} y={-300} width={34} height={80} fill="#5a3a26" />
      {/* caña de pesca apoyada */}
      <path d="M 200 0 L 300 -260" stroke="#2a160a" strokeWidth={6} />
      <path d="M 300 -260 Q 330 -120 320 20" stroke="#ddd" strokeWidth={2} fill="none" />
    </g>
  );
};

/** Granero rojo. */
const Granero: React.FC<{ x: number; y: number; k?: number; p: number }> = ({ x, y, k = 1, p }) => {
  if (p <= 0) return null;
  return (
    <g transform={`translate(${x}, ${y}) scale(${k}) scale(1, ${Math.min(1, p)})`}>
      <path d="M -170 0 L -170 -190 L -110 -270 L 110 -270 L 170 -190 L 170 0 Z" fill="#8e2a22" stroke="#3a0e0a" strokeWidth={6} />
      <path d="M -60 0 L -60 -120 L 60 -120 L 60 0" fill="#5a1610" stroke="#f1e6d0" strokeWidth={8} />
      <path d="M -60 -120 L 60 0 M 60 -120 L -60 0" stroke="#f1e6d0" strokeWidth={6} />
      <rect x={-30} y={-220} width={60} height={50} fill="#f1e6d0" opacity={0.85} />
    </g>
  );
};

/** Auto de los años 30, mirando a la derecha. */
const Auto: React.FC<{ x: number; y: number; k?: number; color?: string }> = ({ x, y, k = 1, color = "#2c3e50" }) => {
  const f = useCurrentFrame();
  const r = (f * 12) % 360;
  return (
    <g transform={`translate(${x}, ${y}) scale(${k})`}>
      <path d="M -180 -40 L -170 -90 C -150 -100 -110 -100 -90 -100 L -70 -160 L 60 -160 L 100 -100 L 170 -90 C 190 -86 200 -70 200 -40 Z" fill={color} stroke="#000" strokeWidth={5} />
      <path d="M -60 -150 L 50 -150 L 85 -104 L -60 -104 Z" fill="#bfd6e2" stroke="#000" strokeWidth={4} />
      <line x1={-5} y1={-150} x2={-5} y2={-104} stroke="#000" strokeWidth={5} />
      <path d="M -200 -40 L 220 -40" stroke="#000" strokeWidth={8} strokeLinecap="round" />
      {[-120, 130].map((cx) => (
        <g key={cx} transform={`translate(${cx}, -30) rotate(${r})`}>
          <circle r={42} fill="#111" />
          <circle r={20} fill="#999" />
          <line x1={-20} y1={0} x2={20} y2={0} stroke="#333" strokeWidth={5} />
        </g>
      ))}
      <circle cx={190} cy={-70} r={10} fill="#ffe7a8" />
    </g>
  );
};

/** Persona en silueta, de pie. */
const Persona: React.FC<{ x: number; y: number; k?: number; color?: string; mapa?: boolean; paso?: number }> = ({ x, y, k = 1, color = "#1a1410", mapa, paso = 0 }) => {
  const sw = Math.sin(paso) * 14;
  return (
    <g transform={`translate(${x}, ${y}) scale(${k})`} fill={color} stroke={color} strokeLinecap="round">
      <circle cx={0} cy={-230} r={28} stroke="none" />
      <path d="M -36 -262 L 36 -262 L 26 -246 L -26 -246 Z" stroke="none" />
      <path d="M -28 -248 L 28 -248" strokeWidth={10} />
      <rect x={-34} y={-196} width={68} height={110} rx={20} stroke="none" />
      <line x1={-14} y1={-92} x2={-14 - sw} y2={0} strokeWidth={22} />
      <line x1={14} y1={-92} x2={14 + sw} y2={0} strokeWidth={22} />
      {mapa ? (
        <g>
          <line x1={-30} y1={-180} x2={-50} y2={-130} strokeWidth={16} />
          <line x1={30} y1={-180} x2={50} y2={-130} strokeWidth={16} />
          <rect x={-80} y={-170} width={160} height={100} fill={PAPEL_C} stroke={TINTA} strokeWidth={4} transform="rotate(-6)" />
          <path d="M -60 -120 L 60 -130 M -20 -160 L 10 -90" stroke="#c8412b" strokeWidth={5} transform="rotate(-6)" />
        </g>
      ) : (
        <g>
          <line x1={-32} y1={-180} x2={-40 + sw} y2={-100} strokeWidth={16} />
          <line x1={32} y1={-180} x2={40 - sw} y2={-100} strokeWidth={16} />
        </g>
      )}
    </g>
  );
};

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

/** Barra de pasos (1 a 4) que se ve en las escenas de la trampa. */
export const BarraPasos: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ position: "absolute", left: 0, top: 300, width: 1080, display: "flex", justifyContent: "center", gap: 18 }}>
    {[1, 2, 3, 4].map((i) => (
      <div key={i} style={{ width: i === n ? 160 : 80, height: 18, borderRadius: 9, background: i < n ? "rgba(255,255,255,.8)" : i === n ? MAGENTA : "rgba(255,255,255,.25)", boxShadow: "0 0 0 3px #000" }} />
    ))}
  </div>
);

// ---------------------------------------------------------------- 1. gancho
const Gancho: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const punto = at(M.dibujó - 0.1, 0.6);
  const nombre = at(M.dibujó + 0.3, 0.9);
  const real = at(M.apareció - 0.2, 0.7);
  const almacen = useEntrada(M.apareció, { damping: 11, stiffness: 140 });
  const z = interpolate(abs, [0, s(M.apareció)], [1.15, 1.9], clamp);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1, 1.05]}>
        <Lienzo>
          <g opacity={1 - real}>
            <Mapa camara={[AG.x, AG.y, z]} punto={punto} nombre={nombre} circulo={at(M.nunca, 0.8) * (1 - punto)} />
          </g>
          {real > 0 && (
            <g opacity={real}>
              <Cruce hora="tarde">
                <Almacen x={330} y={1085} k={0.95} p={almacen} />
              </Cruce>
            </g>
          )}
        </Lienzo>
      </Escenario>
      <Texto en={M.agloe - 0.05} top={420} tam={190}>AGLOE</Texto>
      <Chip en={M.agloe + 0.4} x={540} y={640} fondo={ORO} color="#111" tam={56}>NUEVA YORK · EE.UU.</Chip>
      <Sello en={M.real} texto="HISTORIA REAL" x={540} y={1170} rot={-6} tam={70} color="#ffffff" />
      {abs < s(0.4) && <AbsoluteFill style={{ background: "#000", opacity: 1 - abs / s(0.4) }} />}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2. los mapas de ruta
const Mapas: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const ax = interpolate(abs, [s(ESC.mapas.inicio), s(M.volante)], [-250, 560], clamp);
  const despliega = at(M.volante - 0.2, 0.8);
  const surtidor = useEntrada(M.esso - 0.1, { damping: 12, stiffness: 160 });
  const gps = at(M.gps, 0.5);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.02, 1.08]}>
        <Lienzo>
          <Cruce hora="dia">
            {surtidor > 0 && (
              <g transform={`translate(820, 1140) scale(${surtidor})`}>
                <rect x={-50} y={-260} width={100} height={260} rx={14} fill={ROJO} stroke="#000" strokeWidth={6} />
                <circle cx={0} cy={-300} r={52} fill="#fff" stroke="#000" strokeWidth={6} />
                <text x={0} y={-290} textAnchor="middle" fontFamily={TITULO} fontSize={26} fill={ROJO}>NAFTA</text>
                <rect x={-34} y={-220} width={68} height={60} fill="#fff" stroke="#000" strokeWidth={4} />
                <path d="M 50 -180 C 90 -170 90 -80 60 -60" stroke="#000" strokeWidth={8} fill="none" />
              </g>
            )}
            <Auto x={ax} y={1170} k={1.1} />
          </Cruce>
          {despliega > 0 && (
            <g transform={`translate(540, 760) scale(${despliega}, 1)`}>
              <MapaChico x={0} y={0} ancho={820} alto={560} titulo="MAPA DE RUTAS · GRATIS" />
            </g>
          )}
          <Marca tipo="no" x={540} y={600} tam={110} p={gps * (1 - despliega)} />
        </Lienzo>
      </Escenario>
      <Chip en={M.cien - 0.1} hasta={M.gps - 0.2} x={540} y={420} fondo={ORO} color="#111">HACE CASI 100 AÑOS</Chip>
      <Chip en={M.gps} hasta={M.volante - 0.2} x={540} y={720} tam={62}>SIN CELULAR · SIN GPS</Chip>
      <Chip en={M.regalaban} x={540} y={1140} fondo={VERDE} color="#06210f" tam={60}>MAPAS GRATIS = MÁS VIAJES</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3. los cartógrafos
const Cartografos: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const trazo = at(M.dibujan - 0.2, 1.6);
  return (
    <AbsoluteFill>
      <Mesa />
      <Escenario zoom={[1.0, 1.07]}>
        <Lienzo>
          <ellipse cx={540} cy={420} rx={520} ry={700} fill="url(#lampara)" />
          {/* lámpara colgante */}
          <line x1={540} y1={0} x2={540} y2={330} stroke="#111" strokeWidth={6} />
          <path d="M 440 400 L 640 400 L 590 320 L 490 320 Z" fill="#2e4a3a" stroke="#000" strokeWidth={5} />
          {/* los dos cartógrafos */}
          <g transform={`translate(0, ${Math.sin(f / 30) * 3})`}>
            <Persona x={290} y={1060} k={1.5} color="#120c08" />
          </g>
          <g transform={`translate(0, ${Math.sin(f / 26 + 1) * 3})`}>
            <Persona x={800} y={1060} k={1.35} color="#120c08" />
          </g>
          {/* mesa de dibujo con un mapa */}
          <g transform="translate(540, 1000)">
            <path d="M -440 -40 L 440 -40 L 500 200 L -500 200 Z" fill="#6b4a2a" stroke="#000" strokeWidth={6} />
            <g transform="translate(0, 60) scale(1, 0.55)">
              <rect x={-330} y={-170} width={660} height={340} fill={PAPEL_C} stroke={TINTA} strokeWidth={6} />
              <path d={`M -300 120 C -100 60 0 40 ${-300 + 600 * trazo} ${120 - 260 * trazo}`} stroke="#c8412b" strokeWidth={12} fill="none" />
              <path d="M -280 -120 C -100 -60 100 -20 280 -40" stroke="#6f9fc0" strokeWidth={9} fill="none" />
              {[[-200, 40], [60, -30], [210, 80]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14} fill={TINTA} />)}
            </g>
            <rect x={-460} y={200} width={30} height={260} fill="#3a2614" />
            <rect x={430} y={200} width={30} height={260} fill="#3a2614" />
          </g>
        </Lienzo>
      </Escenario>
      <Ficha en={M.drafting - 0.2} hasta={M.otto - 0.2} x={150} y={420} ancho={780} rot={-2} tam={56} lineas={["EMPRESA DE MAPAS", "General Drafting Co.", "Nueva York"]} />
      <Chip en={M.otto - 0.05} x={290} y={500} fondo={ORO} color="#111" tam={50} rot={-3}>OTTO LINDBERG</Chip>
      <Chip en={M.otto + 0.4} x={290} y={590} tam={38}>EL JEFE</Chip>
      <Chip en={M.ernest - 0.05} x={790} y={500} fondo={ORO} color="#111" tam={50} rot={3}>ERNEST ALPERS</Chip>
      <Chip en={M.ernest + 0.4} x={790} y={590} tam={38}>SU AYUDANTE</Chip>
      <Chip en={M.cartógrafos - 0.05} x={540} y={1180} fondo={MAGENTA} tam={52}>CARTÓGRAFO = DIBUJA MAPAS</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4. el problema: hacer vs. copiar
const RUTA = "M 140 1100 C 260 900 200 760 360 700 C 520 640 520 900 700 860 C 860 820 820 600 940 520";
const Problema: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const copia = at(M.copiar - 0.2, 0.5);
  const hacer = at(M.recorrer - 0.2, (M.copiar - M.recorrer) * 0.95);
  const hoja = at(M.hoja - 0.1, 0.7);
  const calco = at(M.calcás - 0.1, 1.0);
  const duda = useEntrada(M.demostrás - 0.1, { damping: 9, stiffness: 200 });
  const largo = 1500;
  return (
    <AbsoluteFill>
      <Mesa />
      <Escenario zoom={[1, 1.04]}>
        <Lienzo>
          {/* HACER: la ruta se recorre y se dibuja de a poco */}
          <g opacity={1 - copia}>
            <rect x={90} y={440} width={900} height={760} fill={PAPEL_C} stroke={TINTA} strokeWidth={6} />
            <rect x={90} y={440} width={900} height={760} filter="url(#papelRuido)" />
            <path d={RUTA} stroke="#c8412b" strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray={largo} strokeDashoffset={largo * (1 - hacer)} />
            {[[360, 700], [700, 860], [940, 520]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={16 * at(M.anotar + i * 0.25, 0.3)} fill={TINTA} />
            ))}
            {/* regla para medir */}
            <g transform={`translate(${lerp(200, 520, at(M.medir - 0.2, 1))}, 1120) rotate(-8)`} opacity={at(M.medir - 0.3, 0.3)}>
              <rect x={-200} y={-24} width={400} height={48} fill="#e9c46a" stroke="#000" strokeWidth={4} />
              {Array.from({ length: 21 }, (_, i) => <line key={i} x1={-190 + i * 19} y1={-24} x2={-190 + i * 19} y2={i % 5 ? -10 : 4} stroke="#000" strokeWidth={3} />)}
            </g>
          </g>
          {/* COPIAR: hoja finita encima y calcar */}
          {copia > 0 && (
            <g opacity={copia}>
              <MapaChico x={540} y={820} ancho={860} alto={720} titulo="MAPA AJENO" />
              <g transform={`translate(${lerp(1200, 0, hoja)}, 0)`}>
                <rect x={130} y={480} width={840} height={700} fill="#fff" opacity={0.55} stroke="#888" strokeWidth={3} />
                <g opacity={0.95}>
                  <clipPath id="calco"><rect x={130} y={480} width={840 * calco} height={700} /></clipPath>
                  <g clipPath="url(#calco)" stroke="#222" fill="none" strokeWidth={5}>
                    <path d="M 160 1180 C 300 1040 380 990 420 900 C 460 800 430 700 410 620" />
                    <path d="M 420 1150 C 600 1130 760 1110 900 1100" />
                    <path d="M 300 860 C 450 870 540 840 700 830" strokeDasharray="12 8" />
                    <path d="M 160 1060 C 300 1010 420 990 560 1000 S 820 960 960 990" strokeWidth={8} stroke="#4a7aa0" />
                  </g>
                </g>
                {/* lápiz */}
                {calco > 0 && calco < 1 && <path d={`M ${130 + 840 * calco} ${900 + Math.sin(abs / 2) * 60} l 30 -120 l 30 8 l -30 120 z`} fill="#f4a261" stroke="#000" strokeWidth={4} />}
              </g>
            </g>
          )}
          {duda > 0 && <text x={540} y={1000} textAnchor="middle" fontFamily={TITULO} fontSize={420} fill={ORO} stroke="#000" strokeWidth={12} transform={`translate(540, 860) scale(${duda}) translate(-540, -860)`}>?</text>}
        </Lienzo>
      </Escenario>
      <Chip en={M.hacer - 0.1} hasta={M.copiar - 0.3} x={540} y={330} fondo={ROJO} tam={60}>HACER UN MAPA: MESES</Chip>
      <Chip en={M.copiar - 0.1} x={540} y={330} fondo={VERDE} color="#06210f" tam={60}>COPIARLO: UN RATO</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. la trampa (presentación)
const Trampa: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.3, 1.5]}>
        <Lienzo>
          <Mapa camara={[AG.x, AG.y, 1]} />
          {/* lupa que recorre el mapa */}
          <g transform={`translate(${540 + Math.sin(f / 20) * 160}, ${820 + Math.cos(f / 25) * 120})`}>
            <circle r={150} fill="#fff" opacity={0.15} stroke="#2a1a0e" strokeWidth={22} />
            <line x1={105} y1={105} x2={230} y2={230} stroke="#2a1a0e" strokeWidth={36} strokeLinecap="round" />
          </g>
        </Lienzo>
      </Escenario>
      <Texto en={M.trampa - 0.1} top={430} tam={170}>LA TRAMPA</Texto>
      <div style={{ position: "absolute", left: 0, top: 680, width: 1080, display: "flex", justifyContent: "center", gap: 30 }}>
        {[1, 2, 3, 4].map((i) => {
          const p = at(M.paso - 0.1 + i * 0.15, 0.3);
          return <div key={i} style={{ width: 130, height: 130, borderRadius: 65, background: MAGENTA, border: "6px solid #000", fontFamily: TITULO, fontSize: 84, color: "white", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})` }}>{i}</div>;
        })}
      </div>
      <Chip en={M.paso + 0.6} x={540} y={860} fondo={ORO} color="#111" tam={60}>4 PASOS</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. paso 1: un lugar vacío
const Paso1: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const z = interpolate(abs, [s(ESC.paso1.inicio), s(M.cruce)], [0.9, 2.4], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const paisaje = at(M.montañas - 0.3, 0.6);
  return (
    <AbsoluteFill>
      <Lienzo>
        <g opacity={1 - paisaje}>
          <Mapa camara={[AG.x, AG.y, z]} circulo={at(M.cruce, 0.6)} />
        </g>
      </Lienzo>
      {paisaje > 0 && (
        <AbsoluteFill style={{ opacity: paisaje }}>
          <Escenario zoom={[1, 1.06]}>
            <Lienzo><Cruce hora="dia" /></Lienzo>
          </Escenario>
        </AbsoluteFill>
      )}
      <BarraPasos n={1} />
      <Chip en={M.nada - 0.1} x={540} y={380} fondo={MAGENTA} tam={58}>PASO 1 · UN LUGAR VACÍO</Chip>
      <Chip en={M.cruce + 0.2} x={540} y={1110} tam={50}>CRUCE DE CAMINOS DE TIERRA</Chip>
      <Chip en={M.montañas} x={540} y={520} fondo={ORO} color="#111" tam={50}>MONTAÑAS CATSKILL · NUEVA YORK</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. paso 2: el puntito y el nombre
const LETRAS: { l: string; de: "otto" | "ernest"; ini: number; fin: number; marca: string }[] = [
  { l: "O", de: "otto", ini: 0, fin: 3, marca: "o" },
  { l: "G", de: "otto", ini: 1, fin: 1, marca: "g" },
  { l: "L", de: "otto", ini: 2, fin: 2, marca: "l" },
  { l: "E", de: "ernest", ini: 0, fin: 4, marca: "e" },
  { l: "A", de: "ernest", ini: 1, fin: 0, marca: "a" },
];
const Paso2: React.FC = () => {
  const at = useAt();
  const punto = at(M.puntito - 0.1, 0.5);
  const mezcla = at(M.mezclaron - 0.1, 1.2);
  const nombre = at(M.agloe18 + 0.2, 0.8);
  const fichas = at(M.iniciales - 0.2, 0.5);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1, 1.05]}>
        <Lienzo>
          <Mapa camara={[AG.x, AG.y - 60, 2.2]} centroY={640} punto={punto} nombre={nombre} />
        </Lienzo>
      </Escenario>
      <AbsoluteFill style={{ background: `rgba(10,8,6,${0.55 * fichas})` }} />
      {/* nombres con las iniciales */}
      {fichas > 0 && (
        <div style={{ position: "absolute", left: 0, top: 760, width: 1080, display: "flex", justifyContent: "space-around", opacity: fichas * (1 - mezcla * 0.6), fontFamily: TITULO, fontSize: 50, color: "white", textShadow: contorno(3) }}>
          <div><span style={{ color: ORO }}>O</span>TTO <span style={{ color: ORO }}>G</span>. <span style={{ color: ORO }}>L</span>INDBERG</div>
          <div><span style={{ color: ORO }}>E</span>RNEST <span style={{ color: ORO }}>A</span>LPERS</div>
        </div>
      )}
      {LETRAS.map((x) => {
        const p = at(M[x.marca] - 0.1, 0.35);
        if (p <= 0) return null;
        const desde = x.de === "otto" ? 120 + x.ini * 130 : 700 + x.ini * 130;
        const hasta = 540 - 2 * 150 + x.fin * 150 - 60;
        const left = lerp(desde, hasta, mezcla);
        const top = lerp(880, 960, mezcla) - Math.sin(mezcla * Math.PI) * 160 * (x.fin % 2 ? 1 : -0.6);
        return (
          <div key={x.l} style={{ position: "absolute", left, top, width: 120, height: 140, borderRadius: 16, background: mezcla > 0.99 ? MAGENTA : PAPEL_C, border: "6px solid #000", boxShadow: "0 12px 30px rgba(0,0,0,.6)", fontFamily: TITULO, fontSize: 104, color: mezcla > 0.99 ? "white" : TINTA, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p}) rotate(${(1 - mezcla) * (x.ini % 2 ? 6 : -6)}deg)` }}>
            {x.l}
          </div>
        );
      })}
      <BarraPasos n={2} />
      <Chip en={ESC.paso2.inicio + 0.6} x={540} y={350} fondo={MAGENTA} tam={58}>PASO 2 · UN PUEBLO FALSO</Chip>
      <Chip en={M.existía} hasta={M.iniciales - 0.2} x={540} y={1110} tam={52}>NO EXISTE</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. paso 3: esperar
const Paso3: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const otros = at(M.inventado - 0.1, 0.6);
  const hoja = Math.floor(interpolate(abs, [s(M.esperaron), s(M.inventado)], [0, 6], clamp));
  return (
    <AbsoluteFill>
      <Mesa />
      <Escenario zoom={[1, 1.05]}>
        <Lienzo>
          <g opacity={1 - otros}>
            {/* calendario que pasa hojas */}
            <g transform="translate(540, 780)">
              <rect x={-230} y={-260} width={460} height={520} rx={20} fill="#fff" stroke="#000" strokeWidth={8} />
              <rect x={-230} y={-260} width={460} height={130} rx={20} fill={ROJO} stroke="#000" strokeWidth={8} />
              <text x={0} y={-170} textAnchor="middle" fontFamily={TITULO} fontSize={64} fill="white" letterSpacing={4}>{["ENERO", "MARZO", "JUNIO", "AGOSTO", "OCTUBRE", "DICIEMBRE", "UN AÑO"][hoja]}</text>
              <text x={0} y={120} textAnchor="middle" fontFamily={TITULO} fontSize={240} fill="#222">{["1", "8", "15", "22", "3", "30", "…"][hoja]}</text>
            </g>
          </g>
          {otros > 0 && (
            <g opacity={otros}>
              {[0, 1, 2].map((i) => (
                <g key={i}>
                  <MapaChico x={200 + i * 340} y={760} ancho={300} alto={420} titulo={`MAPA ${i + 1}`} rot={(i - 1) * 4} />
                  <Marca tipo="no" x={200 + i * 340} y={1040} tam={70} p={at(M.ningún + i * 0.25, 0.4)} />
                </g>
              ))}
            </g>
          )}
        </Lienzo>
      </Escenario>
      <BarraPasos n={3} />
      <Chip en={ESC.paso3.inicio + 0.6} x={540} y={350} fondo={MAGENTA} tam={58}>PASO 3 · ESPERAR</Chip>
      <Chip en={M.nadie} x={540} y={1130} fondo={ORO} color="#111" tam={54}>AGLOE NO ESTÁ EN OTROS MAPAS</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9. paso 4: la prueba
const Paso4: React.FC = () => {
  const at = useAt();
  const aparece = at(M.prueba - 0.3, 0.5);
  const tarea = at(M.palabra - 0.3, 0.5);
  const copio = at(M.copió - 0.1, 0.4);
  return (
    <AbsoluteFill>
      <Mesa />
      <Escenario zoom={[1, 1.04]}>
        <Lienzo>
          <g opacity={1 - tarea}>
            <MapaChico x={290} y={790} ancho={430} alto={560} titulo="NUESTRO MAPA" punto={1} rot={-3} />
            <MapaChico x={790} y={790} ancho={430} alto={560} titulo="OTRO MAPA" punto={aparece} circulo={at(M.prueba, 0.6)} rot={3} />
          </g>
          {tarea > 0 && (
            <g opacity={tarea}>
              {[["TU TAREA", 290, -3], ["TU COMPAÑERO", 790, 3]].map(([t, x, r], i) => (
                <g key={i} transform={`translate(${x}, 860) rotate(${r})`}>
                  <rect x={-220} y={-300} width={440} height={600} rx={10} fill="#fdfdf7" stroke="#000" strokeWidth={6} />
                  {Array.from({ length: 11 }, (_, k) => <line key={k} x1={-200} y1={-200 + k * 46} x2={200} y2={-200 + k * 46} stroke="#9ec5e6" strokeWidth={3} />)}
                  <line x1={-150} y1={-300} x2={-150} y2={300} stroke="#e07a7a" strokeWidth={3} />
                  <rect x={-220} y={-370} width={440} height={64} rx={10} fill="rgba(10,12,18,.88)" />
                  <text x={0} y={-322} textAnchor="middle" fontFamily={TITULO} fontSize={42} fill="white" letterSpacing={2}>{t}</text>
                  <text x={-130} y={-120} fontFamily={MANO} fontSize={52} fill="#223">El sol es una</text>
                  <text x={-130} y={-28} fontFamily={MANO} fontSize={52} fill="#223">estrella muy</text>
                  <g>
                    <rect x={-138} y={14} width={230} height={70} rx={10} fill={i === 1 ? `rgba(224,36,94,${0.25 + 0.5 * copio})` : "rgba(255,200,87,.35)"} />
                    <text x={-130} y={64} fontFamily={MANO} fontSize={58} fill="#223">grumplosa.</text>
                  </g>
                </g>
              ))}
            </g>
          )}
        </Lienzo>
      </Escenario>
      <BarraPasos n={4} />
      <Chip en={ESC.paso4.inicio + 0.6} x={540} y={350} fondo={MAGENTA} tam={58}>PASO 4 · LA PRUEBA</Chip>
      <Sello en={M.copiado} hasta={M.palabra - 0.3} texto="¡COPIA!" x={790} y={1120} rot={-8} tam={90} />
      <Chip en={M.palabra + 0.3} hasta={M.copió - 0.1} x={540} y={1150} fondo={ORO} color="#111" tam={50}>"GRUMPLOSA" NO EXISTE</Chip>
      <Sello en={M.copió} hasta={M.trampa23 - 0.2} texto="¡TE COPIÓ!" x={790} y={1150} rot={-8} tam={80} />
      <Chip en={M.trampa23 - 0.05} x={540} y={1130} fondo={MAGENTA} tam={60}>TRAMPA DE COPIA</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10. la sorpresa: otro mapa con Agloe
const Sorpresa: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const punto = at(M.agloe25 - 0.1, 0.5);
  const z = interpolate(abs, [s(ESC.sorpresa.inicio), s(M.agloe25), s(M.mismo)], [0.62, 0.9, 1.9], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const comparar = at(M.mismo - 0.1, 0.5);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1, 1.04]}>
        <Lienzo>
          <Mapa camara={[AG.x, lerp(560, AG.y, Math.min(1, z - 0.6)), z]} estilo="otro" titulo={z < 1 ? "NUEVA YORK" : undefined} punto={punto} nombre={punto} circulo={at(M.agloe25 + 0.3, 0.6)} />
          {comparar > 0 && (
            <g opacity={comparar}>
              <MapaChico x={270} y={1080} ancho={360} alto={260} titulo="NUESTRO" punto={1} rot={-4} escala={0.9} />
            </g>
          )}
        </Lienzo>
      </Escenario>
      <Chip en={M.rand - 0.05} x={540} y={350} fondo="#2f7d4f" tam={56}>OTRA EMPRESA: RAND McNALLY</Chip>
      <Chip en={M.mismo} x={540} y={470} fondo={ORO} color="#111" tam={54}>MISMO LUGAR · MISMO NOMBRE</Chip>
      <Sello en={M.agarramos} texto="¡NOS COPIARON!" x={540} y={1130} rot={-6} tam={84} />
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 11. la respuesta: "Agloe existe"
const Respuesta: React.FC = () => (
  <AbsoluteFill>
    <Mesa />
    <Escenario zoom={[1, 1.06]}>
      <Lienzo>
        <MapaChico x={760} y={1060} ancho={420} alto={300} titulo="SU MAPA" estilo="otro" punto={1} rot={6} />
      </Lienzo>
    </Escenario>
    <Chip en={M.increíble - 0.1} hasta={M.papeles - 0.3} x={540} y={400} fondo="#2f7d4f" tam={56}>RAND McNALLY RESPONDE:</Chip>
    <Texto en={M.copiado29 - 0.1} hasta={M.existía29 - 0.1} top={520} tam={110}>"NO COPIAMOS<br />NADA"</Texto>
    <Ficha en={M.papeles - 0.2} x={90} y={390} ancho={720} rot={-3} tam={50} lineas={["REGISTROS DEL CONDADO", "Delaware, Nueva York", "Lugar: AGLOE", "Estado: existe"]} />
    <Sello en={M.existía29} hasta={M.papeles - 0.2} texto="¡EXISTE!" x={540} y={620} rot={-10} tam={130} color={VERDE} />
    <Sello en={M.papeles + 1.2} texto="✓" x={830} y={720} rot={-10} tam={90} color={VERDE} />
    <Chip en={M.municipio - 0.1} x={540} y={1130} fondo={ORO} color="#111" tam={54}>CONDADO = COMO UN MUNICIPIO</Chip>
    <Fundido />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 12. el almacén (la versión más famosa)
const AlmacenEsc: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const camina = interpolate(abs, [s(M.vio), s(M.abrió)], [-120, 640], clamp);
  const sube = useEntrada(M.abrió - 0.1, { damping: 12, stiffness: 120 });
  const cartel = at(M.almacén33 - 0.3, 0.6);
  const brillo = at(M.existir - 0.2, 0.8);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1, 1.08]} origen="35% 55%">
        <Lienzo>
          <Cruce hora="dia">
            <circle cx={330} cy={950} r={360} fill="url(#brilloOro)" opacity={brillo * 0.6} />
            <Almacen x={330} y={1085} k={1.15} p={sube} cartel={cartel} />
            {abs < s(M.abrió + 0.5) && <Persona x={camina} y={1160} k={0.9} mapa paso={abs / 3} />}
          </Cruce>
          {abs < s(M.fue) && <MapaChico x={540} y={640} ancho={500} alto={360} titulo="EL MAPA DICE: AGLOE" punto={1} rot={-3} opacidad={at(M.vio - 0.2, 0.4)} />}
        </Lienzo>
      </Escenario>
      <Chip en={M.almacén33 + 0.2} x={540} y={430} fondo={ORO} color="#111" tam={60}>ALMACÉN AGLOE</Chip>
      <Texto en={M.decía - 0.1} top={560} tam={92}>EL MAPA LO DIJO…<br />Y PASÓ</Texto>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 13. las dudas
const Dudas: React.FC = () => {
  const at = useAt();
  const fantasma = at(M.nunca36 - 0.2, 0.8);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1.08, 1.12]} origen="35% 55%">
        <Lienzo>
          <Cruce hora="tarde">
            <Almacen x={330} y={1085} k={1.15} p={1} fantasma={fantasma} />
            <Persona x={760} y={1180} k={0.85} color="#2a2018" />
            <Persona x={860} y={1190} k={0.8} color="#2a2018" />
          </Cruce>
          <text x={330} y={960} textAnchor="middle" fontFamily={TITULO} fontSize={300} fill={ORO} stroke="#000" strokeWidth={10} opacity={fantasma}>?</text>
        </Lienzo>
      </Escenario>
      <Chip en={M.vecinos - 0.1} x={540} y={440} fondo={ORO} color="#111" tam={54}>LOS VECINOS MÁS VIEJOS:</Chip>
      <Chip en={M.nunca36 - 0.05} x={540} y={550} fondo={ROJO} tam={58}>"ESE ALMACÉN NUNCA EXISTIÓ"</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 14. la casa de pesca (lo comprobado)
const Lodge: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const sube = at(M.pesca - 0.2, 0.7);
  const flecha = at(M.mapa38 - 0.1, 0.8);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1, 1.06]}>
        <Lienzo>
          <Cruce hora="dia">
            {/* arroyo */}
            <path d={`M 1080 1200 C 800 1180 700 1260 500 1280 S 150 1330 0 1320 L 0 1400 C 200 1400 400 1350 560 1340 S 880 1250 1080 1270 Z`} fill="#5f95c0" />
            {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${((i * 160 + f * 2) % 1200) - 60} ${1300 - i * 6} l 50 0`} stroke="#fff" strokeOpacity={0.6} strokeWidth={4} />)}
            <Cabana x={560} y={1170} k={0.95} p={sube} />
          </Cruce>
          {flecha > 0 && (
            <g opacity={flecha}>
              <MapaChico x={230} y={700} ancho={320} alto={240} titulo="MAPA" punto={1} rot={-5} />
              <path d={`M 330 760 C 450 800 500 880 ${lerp(330, 540, flecha)} ${lerp(760, 950, flecha)}`} stroke={MAGENTA} strokeWidth={14} fill="none" strokeLinecap="round" />
            </g>
          )}
        </Lienzo>
      </Escenario>
      <Ficha en={M.comprobado} hasta={M.mapa38 - 0.4} x={110} y={380} ancho={860} rot={-2} tam={50} lineas={["DIARIO · 1 DE MAYO DE 1930", "Se anota la empresa", "AGLOE LODGE FARMS", "Compra una casa de pesca"]} />
      <Chip en={M.lodge} hasta={M.mapa38 - 0.4} x={540} y={830} fondo={ORO} color="#111" tam={52}>LODGE = CASA DE CAMPO</Chip>
      <Chip en={M.realidad - 0.1} x={680} y={560} fondo={MAGENTA} tam={56}>DEL MAPA A LA REALIDAD</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 15. hoy
const Hoy: React.FC = () => {
  const at = useAt();
  const granero = at(M.granero - 0.2, 0.6);
  return (
    <AbsoluteFill>
      <Escenario zoom={[1, 1.08]}>
        <Lienzo>
          <Cruce hora="tarde">
            <Granero x={260} y={1070} k={0.8} p={granero} />
            {Array.from({ length: 14 }, (_, i) => <line key={i} x1={600 + i * 34} y1={1110} x2={600 + i * 34} y2={1160} stroke="#2a1a0e" strokeWidth={5} opacity={at(M.campo, 0.5)} />)}
            <line x1={590} y1={1125} x2={1080} y2={1125} stroke="#2a1a0e" strokeWidth={4} opacity={at(M.campo, 0.5)} />
          </Cruce>
        </Lienzo>
      </Escenario>
      <Chip en={M.desapareció - 0.1} hasta={M.noventa - 0.3} x={540} y={420} fondo={ROJO} tam={56}>EL ALMACÉN Y LA CASA: YA NO ESTÁN</Chip>
      <Chip en={M.noventa - 0.1} x={540} y={420} tam={56}>EN LOS MAPAS HASTA LOS AÑOS 90</Chip>
      <Ficha en={M["2014"] - 0.2} x={120} y={540} ancho={840} rot={-2} tam={50} lineas={["LISTA OFICIAL DE LUGARES · 2014", "Agloe (Not Official)", "= Agloe, no oficial"]} />
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 16. final
const Final: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const libro = useEntrada(M.novela - 0.1, { damping: 12, stiffness: 160 });
  const mapa = at(M.mapa42 - 0.3, 0.6);
  const real = useEntrada(M.real43 - 0.2, { damping: 11, stiffness: 140 });
  return (
    <AbsoluteFill>
      <Mesa />
      <Escenario zoom={[1, 1.06]}>
        <Lienzo>
          <g opacity={1 - mapa}>
            {libro > 0 && (
              <g transform={`translate(540, 820) scale(${libro}) rotate(-4)`}>
                <rect x={-230} y={-330} width={460} height={660} rx={10} fill="#1f4e79" stroke="#000" strokeWidth={8} />
                <rect x={-230} y={-330} width={40} height={660} fill="#163a5a" />
                {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M ${-150 + i * 70} 140 l 40 -90 l 40 90 z`} fill="#fff" opacity={0.85} />)}
                <text x={20} y={-160} textAnchor="middle" fontFamily={TITULO} fontSize={84} fill="#fff">CIUDADES</text>
                <text x={20} y={-70} textAnchor="middle" fontFamily={TITULO} fontSize={84} fill={ORO}>DE PAPEL</text>
                <text x={20} y={260} textAnchor="middle" fontFamily={MAQUINA} fontSize={34} fill="#fff">JOHN GREEN</text>
              </g>
            )}
          </g>
          {mapa > 0 && (
            <g opacity={mapa}>
              <Mapa camara={[AG.x, AG.y, 1.6 + 0.2 * Math.sin(f / 60)]} punto={1} nombre={1} />
              <g transform={`translate(${AG.x - 110}, ${AG.y - 10})`}>
                <Almacen x={0} y={0} k={0.45 * real} p={real} />
              </g>
            </g>
          )}
        </Lienzo>
      </Escenario>
      <Chip en={M.novela + 0.6} hasta={M.mapa42 - 0.3} x={540} y={1180} fondo={ORO} color="#111" tam={50}>NOVELA 2008 · PELÍCULA 2015</Chip>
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
      <AbsoluteFill style={{ background: "rgba(0,0,0,.35)" }} />
      <div style={{ position: "absolute", left: 40, top: 380, width: 1000, textAlign: "center", fontFamily: TITULO, color: "white" }}>
        <div style={{ fontSize: 66, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>AGLOE · NUEVA YORK</div>
        <div style={{ fontSize: 130, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          ¿UN PUEBLO
          <br />
          <Caja>DE PAPEL?</Caja>
        </div>
        <div style={{ fontSize: 58, marginTop: 40, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>COMENTÁ LO QUE PENSÁS ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const CAPITULOS: Record<string, string> = {
  gancho: "EL PUEBLO QUE NO EXISTÍA", mapas: "LOS MAPAS DE RUTA", cartografos: "LOS QUE DIBUJABAN MAPAS", problema: "EL PROBLEMA", trampa: "LA TRAMPA",
  paso1: "PASO 1", paso2: "PASO 2", paso3: "PASO 3", paso4: "PASO 4", sorpresa: "LA SORPRESA", respuesta: "LA RESPUESTA",
  almacen: "EL ALMACÉN", dudas: "LA PARTE DUDOSA", lodge: "LO QUE SE SABE", hoy: "HOY", final: "AGLOE",
};
type Pastilla = [string, string, string];
const OK: Pastilla = ["✓ COMPROBADO", VERDE, "#06210f"];
const CERTEZA: Record<string, Pastilla | undefined> = {
  mapas: OK, cartografos: OK, trampa: OK, paso1: OK, paso2: OK, paso3: OK, paso4: OK, sorpresa: OK,
  respuesta: ["✓ COMPROBADO · LO QUE DIJO RAND McNALLY", VERDE, "#06210f"], almacen: ["? LA VERSIÓN MÁS CONTADA", ORO, "#111"],
  dudas: ["⚖ DUDOSO", ROJO, "#fff"], lodge: ["✓ COMPROBADO · DIARIO DE 1930", VERDE, "#06210f"], hoy: OK, final: OK,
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
        HISTORIA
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
  gancho: Gancho, mapas: Mapas, cartografos: Cartografos, problema: Problema, trampa: Trampa, paso1: Paso1, paso2: Paso2, paso3: Paso3, paso4: Paso4,
  sorpresa: Sorpresa, respuesta: Respuesta, almacen: AlmacenEsc, dudas: Dudas, lodge: Lodge, hoy: Hoy, final: Final,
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

/** Portada (un solo cuadro): el mapa con el puntito de Agloe y el título. */
export const Portada: React.FC = () => {
  useFuentes();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{fuentesCss}</style>
      <Lienzo>
        <Mapa camara={[AG.x, AG.y - 40, 1.7]} centroY={1150} punto={1} nombre={1} circulo={1} />
      </Lienzo>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 900, background: "linear-gradient(180deg, rgba(0,0,0,.85), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 500, background: "linear-gradient(0deg, rgba(0,0,0,.75), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, top: 60, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 72, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2 }}>HISTORIA</div>
      </div>
      <div style={{ position: "absolute", left: 30, top: 210, width: 1020, textAlign: "center", fontFamily: TITULO, color: "white", lineHeight: 1.22 }}>
        <div style={{ fontSize: 112, textShadow: contorno(6) }}>EL PUEBLO FALSO</div>
        <div style={{ fontSize: 112, textShadow: contorno(6) }}>QUE SE VOLVIÓ</div>
        <div style={{ fontSize: 150, marginTop: 10 }}><Caja>REAL</Caja></div>
        <div style={{ fontSize: 64, color: ORO, textShadow: contorno(4), marginTop: 26 }}>AGLOE · NUEVA YORK</div>
      </div>
      <Firma />
    </AbsoluteFill>
  );
};
