/**
 * Reel "Pasco Sur: la estación fantasma de la línea A" (Buenos Aires, 1913 / años 50).
 * Estilo "Misterio": etiqueta magenta arriba, subtítulos grandes en mayúsculas condensadas
 * con la palabra que suena en caja magenta, y "@sebranda" abajo al centro.
 * Versión 2, con las 5 imágenes de Seba (Gemini) y más clima de terror: apagones, glitch,
 * la figura de la novia, la cruz blanca, brasas del incendio y sonido de suspenso.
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

const ROJO = "#ff4d5e";
const VIOLETA = "#a77bff";
const AZUL_CARTEL = "#1d3d6b";

/** Posición en pantalla de un punto de la imagen (fracciones 0..1) después del zoom de Foto. */
const enPantalla = (fx: number, fy: number, escala: number, ox: number, oy: number, dx = 0, dy = 0) => ({
  x: ox * 1080 + (fx * 1080 - ox * 1080) * escala + dx,
  y: oy * 1920 + (fy * 1920 - oy * 1920) * escala + dy,
});
/** La misma interpolación de escala que usa Foto (seno), para clavar cosas sobre la imagen. */
const escalaFoto = (f: number, dur: number, e: [number, number]) => lerp(e[0], e[1], interpolate(f, [0, dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) }));

/** Apagón: las luces se cortan unos cuadros (o se apagan del todo). */
const Apagon: React.FC<{ en: number; cuadros?: number; queda?: number }> = ({ en, cuadros = 10, queda = 0 }) => {
  const abs = useAbs();
  const d = abs - s(en);
  if (d < 0) return null;
  const o = d < cuadros ? (random(`ap${en}${d}`) > 0.35 ? 0.92 : 0.2) : queda;
  return <AbsoluteFill style={{ background: "#000", opacity: o }} />;
};

/** La figura blanca (la novia de la leyenda): velo y vestido, borrosa y translúcida. */
const Novia: React.FC<{ x: number; y: number; alto: number; opacidad: number }> = ({ x, y, alto, opacidad }) => {
  const f = useCurrentFrame();
  if (opacidad <= 0) return null;
  const k = alto / 300;
  const temb = (random(`nv${Math.floor(f / 2)}`) - 0.5) * 6;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <filter id="niebla"><feGaussianBlur stdDeviation={Math.max(1.5, 2.5 * k)} /></filter>
        <radialGradient id="aura"><stop offset="0" stopColor="#dfe6ff" stopOpacity="0.5" /><stop offset="1" stopColor="#dfe6ff" stopOpacity="0" /></radialGradient>
      </defs>
      <g transform={`translate(${x + temb + Math.sin(f / 14) * 6}, ${y}) scale(${k})`} opacity={opacidad}>
        <ellipse cx={0} cy={-20} rx={120} ry={200} fill="url(#aura)" />
        <g filter="url(#niebla)">
          {/* velo largo que cae desde la cabeza */}
          <path d="M-6 -205 C -70 -150 -95 0 -120 175 L -40 175 C -45 40 -35 -120 -6 -205 Z" fill="#eef1ff" opacity={0.45} />
          {/* cabeza y cuello */}
          <ellipse cx={0} cy={-178} rx={21} ry={26} fill="#f4f6ff" />
          <rect x={-8} y={-156} width={16} height={18} fill="#f4f6ff" />
          {/* hombros, brazos caídos y vestido largo */}
          <path d="M-34 -140 C -12 -146 12 -146 34 -140 C 44 -100 40 -60 36 -30 C 60 40 80 110 95 175 L -95 175 C -80 110 -60 40 -36 -30 C -40 -60 -44 -100 -34 -140 Z" fill="#eef1ff" />
          <path d="M-36 -134 C -52 -90 -56 -40 -50 0" stroke="#eef1ff" strokeWidth={13} fill="none" strokeLinecap="round" />
          <path d="M36 -134 C 52 -90 56 -40 50 0" stroke="#eef1ff" strokeWidth={13} fill="none" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
};

/** Cruz blanca que brilla. */
const Cruz: React.FC<{ x: number; y: number; tam: number; opacidad: number }> = ({ x, y, tam, opacidad }) => {
  const f = useCurrentFrame();
  if (opacidad <= 0) return null;
  const k = tam / 180;
  const pulso = 0.8 + 0.2 * Math.sin(f / 5);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs><filter id="halo"><feGaussianBlur stdDeviation="14" /></filter></defs>
      <g transform={`translate(${x}, ${y}) scale(${k})`} opacity={opacidad * pulso}>
        <g filter="url(#halo)"><rect x={-16} y={-90} width={32} height={180} fill="#fff" /><rect x={-62} y={-52} width={124} height={30} fill="#fff" /></g>
        <rect x={-11} y={-90} width={22} height={180} fill="#fff" />
        <rect x={-58} y={-48} width={116} height={22} fill="#fff" />
      </g>
    </svg>
  );
};

/** Brasas que suben. */
const Brasas: React.FC<{ intensidad: number }> = ({ intensidad }) => {
  const f = useCurrentFrame();
  if (intensidad <= 0) return null;
  return (
    <AbsoluteFill>
      {Array.from({ length: 40 }, (_, i) => {
        const v = 0.4 + random(`bv${i}`);
        const ciclo = ((f * v * 0.012 + random(`bc${i}`)) % 1);
        const x = random(`bx${i}`) * 1080 + Math.sin(f / 9 + i) * 30;
        const y = 1920 - ciclo * 1900;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 6 + random(`bs${i}`) * 8, height: 6 + random(`bs${i}`) * 8, borderRadius: "50%", background: i % 3 ? "#ffb347" : "#ff6a1f", opacity: intensidad * (1 - ciclo) * 0.9, boxShadow: "0 0 12px #ff8a1e" }} />;
      })}
    </AbsoluteFill>
  );
};

/** Corte de "glitch" de terror en un momento: la imagen se desdobla en rojo y cian. */
const Glitch: React.FC<{ en: number; src: string; dur?: number }> = ({ en, src, dur = 12 }) => {
  const abs = useAbs();
  const d = abs - s(en);
  if (d < 0 || d >= dur) return null;
  const g = 1 - d / dur;
  return (
    <>
      <AbsoluteFill style={{ opacity: 0.5 * g, mixBlendMode: "screen", transform: `translateX(${22 * g}px) scale(1.2)` }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(1) saturate(8) hue-rotate(300deg)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: 0.45 * g, mixBlendMode: "screen", transform: `translateX(${-22 * g}px) scale(1.2)` }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(1) saturate(6) hue-rotate(150deg)" }} />
      </AbsoluteFill>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: "absolute", left: 0, top: 200 + random(`gl${en}${i}${Math.floor(d / 2)}`) * 1500, width: 1080, height: 18 + random(`gh${i}`) * 50, background: i % 2 ? MAGENTA : "#00e5ff", opacity: 0.45 * g, mixBlendMode: "screen" }} />
      ))}
    </>
  );
};

const FRIO = "contrast(1.15) saturate(.7) brightness(.85)";

// ---------------------------------------------------------------- 1. gancho
const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const { durationInFrames } = useVideoConfig();
  const fantasma = abs >= s(M.parece) && abs < s(M.parece) + 9;
  const titulo = useEntrada(M.pasco - 0.1, { damping: 11, stiffness: 200 });
  const vaiven = Math.sin(f / 4.2) * 4;
  const esc = escalaFoto(f, durationInFrames, [1.4, 1.08]);
  const pos = enPantalla(0.55, 0.47, esc, 0.6, 0.35, 0, vaiven);
  return (
    <AbsoluteFill style={{ transform: `translateY(${vaiven}px)` }}>
      <Foto src="imagenes/1-ventana-pasco.jpg" inicio={0} escala={[1.4, 1.08]} origen="60% 35%" x={[60, 0]} filtro={FRIO} />
      {fantasma && <Novia x={pos.x} y={pos.y} alto={360} opacidad={0.5} />}
      <Apagon en={M.nadie} cuadros={8} />
      <Glitch en={M.parece} src="imagenes/1-ventana-pasco.jpg" />
      <Sello en={M["70"]} hasta={M.luces - 0.1} texto={<>+70 AÑOS<br />SIN PASAJEROS</>} x={540} y={760} rot={-7} tam={104} />
      {titulo > 0 && (
        <div style={{ position: "absolute", left: 140, top: 560, width: 800, transform: `scale(${1.8 - 0.8 * titulo}) rotate(-2deg)`, opacity: Math.min(1, titulo * 1.5) }}>
          <div style={{ background: AZUL_CARTEL, border: "10px solid #f1ead8", borderRadius: 22, padding: "18px 0 8px", textAlign: "center", fontFamily: TITULO, fontSize: 150, letterSpacing: 18, color: "#f6f1e2", boxShadow: "0 30px 80px rgba(0,0,0,.8)" }}>PASCO SUR</div>
        </div>
      )}
      <Chip en={M.fantasma - 0.05} x={540} y={850} fondo={VIOLETA} tam={66}>👻 Y SU FANTASMA</Chip>
      <Fundido entrada={0} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- el cierre: sin explicación, sin fecha
const Cierre: React.FC = () => (
  <AbsoluteFill>
    <Foto src="imagenes/2-anden-reja.jpg" inicio={ESC.cierre.inicio} escala={[1.12, 1.35]} origen="55% 45%" filtro={`${FRIO} brightness(.85)`} />
    <Sello en={M.oficial} hasta={M.fecha - 0.2} texto={<>SIN EXPLICACIÓN<br />OFICIAL</>} x={540} y={650} rot={-5} tam={96} />
    <Ficha en={M.fecha - 0.05} x={170} y={480} ancho={740} rot={-2} tam={64} lineas={["FECHA DE CIERRE", "¿1951?   ¿1953?"]} />
    <Fundido entrada={10} />
  </AbsoluteFill>
);


// ---------------------------------------------------------------- el esquema animado de los andenes
const VIA_ARR = 700;
const VIA_ABA = 840;
const ALTO_AND = 95;
type AndenE = { id: string; nombre: string; x: number; w: number; arriba: boolean; o: number; color?: string; cerrado?: number; resalte?: boolean };

const Tren: React.FC<{ x: number; y: number; frena?: boolean; etiqueta?: string }> = ({ x, y, frena, etiqueta }) => (
  <g transform={`translate(${x}, ${y})`}>
    <rect x={-95} y={-26} width={190} height={52} rx={16} fill="#3fc3e8" stroke="#fff" strokeWidth={4} />
    {[-60, -20, 20, 60].map((wx) => <rect key={wx} x={wx - 14} y={-14} width={28} height={18} rx={4} fill="#0b2a36" />)}
    {frena && <text x={0} y={-42} textAnchor="middle" fontFamily="Reel Anton" fontSize={40} fill={ROJO} style={{ paintOrder: "stroke" }} stroke="#000" strokeWidth={6}>{etiqueta ?? "FRENA"}</text>}
  </g>
);

/** Recorrido con paradas: devuelve x y si está frenado. paradas = x donde para (en orden de viaje). */
const viaje = (abs: number, t0: number, t1: number, x0: number, x1: number, paradas: number[]) => {
  const pts = [x0, ...paradas, x1];
  const tramos = pts.length - 1;
  const p = interpolate(abs, [s(t0), s(t1)], [0, tramos], clamp);
  const i = Math.min(tramos - 1, Math.floor(p));
  const u = p - i;
  const paraAlFinal = i < tramos - 1;
  const mov = paraAlFinal ? Math.min(1, u / 0.6) : u;
  const e = Easing.inOut(Easing.cubic)(mov);
  return { x: lerp(pts[i], pts[i + 1], e), parado: paraAlFinal && u >= 0.6 && abs > s(t0) && abs < s(t1) };
};

const Esquema: React.FC<{ modo: "explica" | "cerradas" | "teoria" }> = ({ modo }) => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const at = (m: number, d = 0.5) => interpolate(abs, [s(m), s(m + d)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const aparece = at(modo === "explica" ? M.casi - 0.2 : ESC[modo].inicio, 0.5);

  // fases de la explicación
  const enfr = modo === "explica" ? at(M.enfrentados - 0.2) : 0;
  const muros = modo === "explica" ? at(M.angosta - 0.1) * (1 - at(M.separaron - 0.1, 0.4)) : 0;
  const aprieta = modo === "explica" ? at(M.lugar - 0.2, 0.8) : 0;
  const separa = modo === "explica" ? at(M.separaron - 0.1, 0.8) : 1;
  const sur = modo === "explica" ? at(M.adelante - 0.2, 0.7) : 1;
  const abre = modo === "explica" ? at(M.alberti - 0.2, 1.0) : 1;

  const P_ARR = { x: lerp(lerp(390, 110, separa), 540, abre), w: lerp(300, 230, abre) };
  const P_ABA_x = enfr > 0 && separa < 1 && modo === "explica" && abs < s(M.adelante - 0.2) ? 390 : lerp(650, 800, abre);
  const P_ABA = { x: P_ABA_x, w: abs < s(M.adelante - 0.2) && modo === "explica" ? 300 : lerp(300, 230, abre) };
  const crushed = aprieta > 0.5 && modo === "explica" && abs < s(M.separaron);
  const cierraPS = modo === "cerradas" ? at(M.pasco_l11, 0.4) : modo === "teoria" ? at(M.cerrando, 0.4) : 0;
  const cierraAN = modo === "cerradas" ? at(M.alberti_l11, 0.4) : modo === "teoria" ? at(M.cerrando + 0.2, 0.4) : 0;

  const andenes: AndenE[] = [];
  if (modo === "explica" && abs < s(M.separaron + 0.4)) {
    andenes.push({ id: "a", nombre: abs >= s(M.lado - 0.2) ? "ANDÉN →" : "ANDÉN", x: P_ARR.x, w: P_ARR.w, arriba: true, o: enfr });
    andenes.push({ id: "b", nombre: crushed ? "✗ NO ENTRA" : abs >= s(M.lado - 0.2) ? "← ANDÉN" : "ANDÉN", x: 390, w: 300, arriba: false, o: enfr * (1 - separa), color: crushed ? ROJO : undefined });
  } else {
    andenes.push({ id: "p", nombre: "PASCO", x: P_ARR.x, w: P_ARR.w, arriba: true, o: 1, resalte: modo === "explica" && abs >= s(M.primero) && abs < s(M.adelante) });
  }
  if (modo !== "explica" || abs >= s(M.adelante - 0.2)) {
    andenes.push({ id: "ps", nombre: "PASCO SUR", x: P_ABA.x, w: P_ABA.w, arriba: false, o: sur, resalte: (modo === "explica" && abs >= s(M.sur - 0.2) && abs < s(M.partida)) || (modo === "teoria" && abs < s(M.cerrando)), cerrado: cierraPS });
  }
  if (abre > 0) {
    andenes.push({ id: "an", nombre: "ALBERTI NORTE", x: lerp(-260, 30, abre), w: 230, arriba: true, o: abre, cerrado: cierraAN });
    andenes.push({ id: "al", nombre: "ALBERTI", x: lerp(-30, 280, abre), w: 230, arriba: false, o: abre });
  }

  // trenes
  const trenes: React.ReactNode[] = [];
  if (modo === "explica" && abs >= s(M.plaza - 0.3) && abs < s(M.adelante + 0.5)) {
    const v = viaje(abs, M.plaza - 0.3, M.adelante + 0.5, -150, 1250, [P_ARR.x + P_ARR.w / 2]);
    trenes.push(<Tren key="t1" x={v.x} y={VIA_ARR} frena={v.parado} etiqueta="PARA" />);
  }
  if (modo === "explica" && abs >= s(M.primera - 0.3) && abs < s(M.partida + 0.6)) {
    const v = viaje(abs, M.primera - 0.3, M.partida + 0.6, 1250, -150, [P_ABA.x + P_ABA.w / 2]);
    trenes.push(<Tren key="t2" x={v.x} y={VIA_ABA} frena={v.parado} etiqueta="PARA" />);
  }
  if (modo === "teoria" && abs >= s(M.frenaba - 0.4) && abs < s(M.cerrando - 0.1)) {
    const v = viaje(abs, M.frenaba - 0.4, M.cerrando - 0.1, 1250, -150, [915, 395]);
    trenes.push(<Tren key="t3" x={v.x} y={VIA_ABA} frena={v.parado} />);
  }
  if (modo === "teoria" && abs >= s(M.cerrando + 0.5)) {
    const v = viaje(abs, M.cerrando + 0.5, M.rápido + 1.2, 1250, -150, [395]);
    trenes.push(<Tren key="t4" x={v.x} y={VIA_ABA} frena={v.parado} etiqueta="PARA" />);
  }

  const muroArr = lerp(540, 572, aprieta);
  const muroAba = lerp(1000, 900, aprieta);
  const tembl = crushed ? (random(`cr${f}`) - 0.5) * 8 : 0;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: aparece }}>
      <defs>
        <pattern id="rayas" width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={18} height={18} fill="#3a1d22" />
          <rect width={7} height={18} fill="#7a2a36" />
        </pattern>
      </defs>
      <rect x={20} y={420} width={1040} height={760} rx={30} fill="rgba(8,10,16,.9)" stroke="rgba(63,195,232,.4)" strokeWidth={3} />
      {/* la avenida angosta: paredes del túnel que aprietan */}
      {muros > 0 && (
        <g opacity={muros}>
          <rect x={20} y={muroArr - 60} width={1040} height={60} fill="#4a4540" />
          <rect x={20} y={muroAba} width={1040} height={60} fill="#4a4540" />
          <text x={540} y={muroArr - 18} textAnchor="middle" fontFamily="Reel Anton" fontSize={34} fill="#e8e2d0" letterSpacing={3}>▼ AV. RIVADAVIA, MUY ANGOSTA ▼</text>
          <text x={540} y={muroAba + 42} textAnchor="middle" fontFamily="Reel Anton" fontSize={34} fill="#e8e2d0" letterSpacing={3}>▲ NO HAY MÁS ESPACIO ▲</text>
        </g>
      )}
      {/* vías */}
      {[VIA_ARR, VIA_ABA].map((y) => (
        <g key={y}>
          <rect x={20} y={y - 26} width={1040} height={52} fill="#14161b" />
          <line x1={20} y1={y - 14} x2={1060} y2={y - 14} stroke="#8a8a8a" strokeWidth={5} />
          <line x1={20} y1={y + 14} x2={1060} y2={y + 14} stroke="#8a8a8a" strokeWidth={5} />
        </g>
      ))}
      {/* sentidos */}
      {(modo !== "explica" || abs >= s(M.plaza - 0.2)) && <text x={1040} y={505} textAnchor="end" fontFamily="Reel Anton" fontSize={36} fill="#3fc3e8">HACIA PLAZA DE MAYO →</text>}
      {(modo !== "explica" || abs >= s(M.primera - 0.2)) && <text x={40} y={1140} textAnchor="start" fontFamily="Reel Anton" fontSize={36} fill="#3fc3e8">← HACIA PRIMERA JUNTA</text>}
      {/* andenes */}
      {andenes.map((a) => {
        if (a.o <= 0) return null;
        const y = a.arriba ? VIA_ARR - 30 - ALTO_AND : VIA_ABA + 30;
        const c = a.cerrado ?? 0;
        const dx = a.color === ROJO ? tembl : 0;
        return (
          <g key={a.id} opacity={a.o} transform={`translate(${dx}, 0)`}>
            <rect x={a.x} y={y} width={a.w} height={ALTO_AND} rx={10} fill={c > 0.5 ? "url(#rayas)" : a.color ?? "#e6dfcc"} stroke={a.resalte ? ORO : c > 0.5 ? ROJO : "#fff"} strokeWidth={a.resalte ? 9 : 4} style={a.resalte ? { filter: "drop-shadow(0 0 16px #ffc857)" } : undefined} />
            <text x={a.x + a.w / 2} y={y + ALTO_AND / 2 + 15} textAnchor="middle" fontFamily="Reel Anton" fontSize={a.w < 250 ? (a.nombre.length > 10 ? 33 : 40) : 46} fill={c > 0.5 || a.color === ROJO ? "#fff" : "#1d1610"} letterSpacing={1}>
              {c > 0.5 ? "CERRADA" : a.nombre}
            </text>
            {c > 0.5 && <text x={a.x + a.w / 2} y={a.arriba ? y - 14 : y + ALTO_AND + 38} textAnchor="middle" fontFamily="Reel Anton" fontSize={32} fill={ROJO}>{a.nombre}</text>}
          </g>
        );
      })}
      {/* flechas "enfrentados" */}
      {modo === "explica" && abs >= s(M.lado - 0.2) && abs < s(M.angosta - 0.1) && (
        <text x={540} y={VIA_ARR + 88} textAnchor="middle" fontFamily="Reel Anton" fontSize={56} fill={ORO}>⇅ ENFRENTADOS</text>
      )}
      {/* corridos: guía punteada entre los dos andenes de Pasco */}
      {modo === "explica" && abs >= s(M.adelante + 0.3) && abs < s(M.alberti - 0.2) && (
        <g opacity={at(M.adelante + 0.3)}>
          <line x1={P_ARR.x + P_ARR.w} y1={VIA_ARR - 30 - ALTO_AND} x2={P_ARR.x + P_ARR.w} y2={VIA_ABA + 30 + ALTO_AND} stroke={ORO} strokeWidth={4} strokeDasharray="10 10" />
          <line x1={P_ABA.x} y1={VIA_ARR - 30 - ALTO_AND} x2={P_ABA.x} y2={VIA_ABA + 30 + ALTO_AND} stroke={ORO} strokeWidth={4} strokeDasharray="10 10" />
          <text x={(P_ARR.x + P_ARR.w + P_ABA.x) / 2} y={VIA_ARR + 82} textAnchor="middle" fontFamily="Reel Anton" fontSize={36} fill={ORO}>CORRIDOS</text>
        </g>
      )}
      {/* distancia: menos de 200 m */}
      {modo === "teoria" && abs >= s(M["200"] - 0.2) && (
        <g opacity={at(M["200"] - 0.2)}>
          <line x1={395} y1={VIA_ABA + 185} x2={915} y2={VIA_ABA + 185} stroke={ORO} strokeWidth={5} />
          <line x1={395} y1={VIA_ABA + 165} x2={395} y2={VIA_ABA + 205} stroke={ORO} strokeWidth={5} />
          <line x1={915} y1={VIA_ABA + 165} x2={915} y2={VIA_ABA + 205} stroke={ORO} strokeWidth={5} />
          <text x={655} y={VIA_ABA + 245} textAnchor="middle" fontFamily="Reel Anton" fontSize={44} fill={ORO}>MENOS DE 200 M</text>
        </g>
      )}
      {trenes}
    </svg>
  );
};

/** Texto del paso actual, arriba del esquema. */
const PASOS_ESQ: [string, () => number, string][] = [
  ["1", () => M.casi - 0.2, "EN CASI TODAS: ANDENES ENFRENTADOS"],
  ["2", () => M.angosta - 0.2, "EN PASCO NO HABÍA LUGAR"],
  ["3", () => M.separaron - 0.2, "UN ANDÉN HACIA PLAZA DE MAYO"],
  ["4", () => M.adelante - 0.2, "MÁS ADELANTE, EL OTRO: PASCO SUR"],
  ["5", () => M.partida - 0.2, "DOS ESTACIONES, UNA POR SENTIDO"],
];
const PasoEsquema: React.FC = () => {
  const abs = useAbs();
  let i = -1;
  PASOS_ESQ.forEach(([, t], k) => { if (abs >= s(t())) i = k; });
  const intro = abs < s(M.casi - 0.2);
  const desde = i >= 0 ? s(PASOS_ESQ[i][1]()) : s(ESC.esquema.inicio);
  const { fps } = useVideoConfig();
  const p = spring({ frame: abs - desde, fps, config: { damping: 13, stiffness: 200 } });
  if (intro) {
    return (
      <div style={{ position: "absolute", left: 0, top: 640, width: 1080, textAlign: "center", fontFamily: TITULO, fontSize: 110, lineHeight: 1.1, color: "white", textShadow: contorno(6), transform: `scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 1.5) }}>
        ¿CÓMO ERA<br /><span style={{ background: MAGENTA, borderRadius: 14, padding: "0 18px" }}>LA ESTACIÓN?</span>
      </div>
    );
  }
  const [n, , texto] = PASOS_ESQ[i];
  return (
    <div style={{ position: "absolute", left: 0, top: 300, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, transform: `scale(${0.85 + 0.15 * p})`, opacity: Math.min(1, p * 1.5) }}>
      <div style={{ display: "flex", gap: 12 }}>
        {PASOS_ESQ.map(([k], j) => <div key={k} style={{ width: 60, height: 12, borderRadius: 6, background: j <= i ? ORO : "rgba(255,255,255,.3)" }} />)}
      </div>
      <div style={{ fontFamily: TITULO, fontSize: 52, color: "#111", background: ORO, borderRadius: 14, padding: "8px 24px 4px", boxShadow: "0 0 0 4px #000", whiteSpace: "nowrap" }}>
        PASO {n} · {texto}
      </div>
    </div>
  );
};

const EsquemaEsc: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #16202a, #030405)" }}>
    <Esquema modo="explica" />
    <PasoEsquema />
    <Fundido entrada={10} />
  </AbsoluteFill>
);

const Cerradas: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #2a1218, #030405)" }}>
    <Esquema modo="cerradas" />
    <Chip en={M.cierran - 0.1} x={540} y={320} fondo={ROJO} tam={60}>AÑOS 50: CIERRAN DOS ANDENES</Chip>
    <Fundido entrada={10} />
  </AbsoluteFill>
);

const Teoria: React.FC = () => {
  const abs = useAbs();
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #16202a, #030405)" }}>
      <Esquema modo="teoria" />
      <Chip en={M.probable - 0.1} hasta={M.cerrando - 0.2} x={540} y={320} fondo="rgba(10,12,18,.92)" tam={54}>EL TREN <span style={{ color: ROJO }}>FRENA</span> Y <span style={{ color: VERDE }}>ARRANCA</span> TODO EL TIEMPO</Chip>
      {abs >= s(M.cerrando - 0.2) && <Chip en={M.rápido - 0.1} x={540} y={320} fondo={ORO} tam={64}><span style={{ color: "#111" }}>⚡ CERRANDO DOS: VIAJE MÁS RÁPIDO</span></Chip>}
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

const Inicio: React.FC = () => {
  const abs = useAbs();
  const n = useEntrada(M["1913"] - 0.1, { damping: 11, stiffness: 200 });
  void abs;
  return (
    <AbsoluteFill>
      <Foto src="imagenes/3-mapa.jpg" inicio={ESC.inicio.inicio} escala={[1.15, 1.0]} origen="50% 50%" y={[40, 40]} filtro="brightness(.4) blur(4px) sepia(.4)" />
      {n > 0 && (
        <div style={{ position: "absolute", left: 0, top: 560, width: 1080, textAlign: "center", fontFamily: TITULO, fontSize: 320, color: "#f6e7c4", letterSpacing: 10, transform: `scale(${1.6 - 0.6 * n})`, opacity: Math.min(1, n), textShadow: "0 14px 50px rgba(0,0,0,.8)" }}>1913</div>
      )}
      <Chip en={M.primer - 0.1} x={540} y={960} fondo={ORO} tam={54}><span style={{ color: "#111" }}>🚇 EL PRIMER SUBTE DE LATINOAMÉRICA</span></Chip>
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5. el incendio
const Fuego: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const fuego = interpolate(abs, [s(M.ardió - 0.15), s(M.ardió + 0.8)], [0, 1], clamp) * interpolate(abs, [s(M.apagó - 0.3), s(M.apagó + 0.2)], [1, 0], clamp);
  const fl = 0.75 + 0.25 * random(`fu${Math.floor(f / 2)}`);
  return (
    <AbsoluteFill>
      <Foto src="imagenes/2-anden-reja.jpg" inicio={ESC.fuego.inicio} escala={[1.5, 1.2]} origen="45% 25%" filtro={`${FRIO} brightness(${0.75 + 0.5 * fuego * fl})`} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 0%, rgba(255,110,20,${0.75 * fuego * fl}) 0%, rgba(255,60,0,${0.35 * fuego}) 45%, rgba(0,0,0,0) 80%)`, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "#ff5a1a", mixBlendMode: "color", opacity: 0.35 * fuego }} />
      <Brasas intensidad={fuego} />
      <Chip en={M["15"] - 0.1} hasta={M.casa - 0.2} x={540} y={330} fondo={ROJO} tam={58}>🔥 15 DE ABRIL DE 1953</Chip>
      <Chip en={M.casa - 0.1} hasta={M["1953_l15"] - 0.4} x={540} y={330} fondo="rgba(10,12,18,.92)" tam={52}>↑ ARRIBA: LA CASA DEL PUEBLO</Chip>
      <Sello en={M.ardió} hasta={M["1953_l15"] - 0.4} texto="EN LLAMAS" x={540} y={680} rot={-7} tam={150} color={ORO} />
      <Chip en={M["1953_l15"] - 0.3} hasta={M.apagó - 0.1} x={540} y={680} fondo="rgba(10,12,18,.92)" tam={56}>SI CERRÓ EN 1953: MESES DESPUÉS</Chip>
      <Apagon en={M.apagó} cuadros={12} queda={0.82} />
      <Sello en={M.apagó + 0.3} hasta={M.casualidad - 0.15} texto={<>SE APAGÓ</>} x={540} y={720} rot={-5} tam={130} />
      <Sello en={M.casualidad} texto={<>¿CASUALIDAD?</>} x={540} y={720} rot={-5} tam={140} color={ORO} />
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6. lo que quedó adentro
const Adentro: React.FC = () => {
  const abs = useAbs();
  const ITEMS: [string, number][] = [["AZULEJOS", M.azulejos], ["BOLETERÍAS", M.boleterías], ["MOLINETES", M.molinetes], ["CARTELES DE 1913", M.carteles]];
  const p = useEntrada(M.intacta - 0.2);
  return (
    <AbsoluteFill>
      <Foto src="imagenes/4-cartel.jpg" inicio={ESC.adentro.inicio} escala={[1.05, 1.35]} origen="78% 50%" filtro={FRIO} />
      {p > 0 && (
        <div style={{ position: "absolute", left: 110, top: 330, width: 860, padding: "22px 34px 26px", background: "linear-gradient(170deg, #f3ead2, #d9c8a0)", borderRadius: 8, transform: `rotate(-2deg) translateY(${(1 - p) * 60}px)`, opacity: Math.min(1, p * 1.5), boxShadow: "0 24px 60px rgba(0,0,0,.7)" }}>
          <div style={{ fontFamily: MAQUINA, fontSize: 34, color: "#8b1a1a", letterSpacing: 3 }}>QUEDÓ CASI INTACTA</div>
          {ITEMS.map(([t, en]) => (
            <div key={t} style={{ fontFamily: TITULO, fontSize: 64, color: "#1d1610", lineHeight: 1.12, opacity: abs >= s(en) - 6 ? 1 : 0.08 }}>✓ {t}</div>
          ))}
        </div>
      )}
      <Sello en={M.tapiadas} texto={<>ESCALERAS<br />TAPIADAS</>} x={560} y={1000} rot={-7} tam={104} />
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7. las leyendas urbanas
const OSCURO_AZUL = <AbsoluteFill style={{ background: "#2a3a7a", mixBlendMode: "color", opacity: 0.35 }} />;
const useParpadeo = () => {
  const f = useCurrentFrame();
  return random(`lp${Math.floor(f / 3)}`) > 0.88 ? 0.3 : 1;
};

const LeyendasIntro: React.FC = () => {
  const parp = useParpadeo();
  return (
    <AbsoluteFill>
      <Foto src="imagenes/2-anden-reja.jpg" inicio={ESC.leyendas.inicio} escala={[1.1, 1.25]} origen="55% 50%" filtro={`${FRIO} brightness(${0.5 * parp})`} />
      {OSCURO_AZUL}
      <Sello en={M.leyendas} texto={<>👻 LEYENDAS<br />URBANAS</>} x={540} y={620} rot={-6} tam={130} color={VIOLETA} />
      <Chip en={M.cuatro - 0.05} x={540} y={900} fondo="rgba(30,20,50,.92)" tam={60}>LAS 4 MÁS CONOCIDAS</Chip>
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

/** Obrero sentado en el borde del andén, de espaldas, con gorra. */
const Obrero: React.FC<{ x: number; y: number; alto: number; opacidad: number; semilla: string }> = ({ x, y, alto, opacidad, semilla }) => {
  const f = useCurrentFrame();
  if (opacidad <= 0) return null;
  const k = alto / 200;
  const temb = (random(`${semilla}${Math.floor(f / 2)}`) - 0.5) * 4;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <filter id={`ob${semilla}`}><feGaussianBlur stdDeviation={Math.max(1.5, 2 * k)} /></filter>
        <radialGradient id={`oa${semilla}`}><stop offset="0" stopColor="#cfd8ff" stopOpacity="0.4" /><stop offset="1" stopColor="#cfd8ff" stopOpacity="0" /></radialGradient>
      </defs>
      <g transform={`translate(${x + temb}, ${y}) scale(${k})`} opacity={opacidad}>
        <ellipse cx={0} cy={-40} rx={110} ry={140} fill={`url(#oa${semilla})`} />
        <g filter={`url(#ob${semilla})`} fill="#e3e8f8">
          <path d="M-34 -150 Q 0 -175 34 -150 L 40 -138 L -40 -138 Z" />
          <ellipse cx={0} cy={-128} rx={24} ry={26} />
          <path d="M-46 -98 C -20 -110 20 -110 46 -98 L 52 -10 L -52 -10 Z" />
          <path d="M-50 -12 L 50 -12 L 44 6 L -44 6 Z" />
          <rect x={-40} y={4} width={22} height={70} rx={8} />
          <rect x={18} y={4} width={22} height={70} rx={8} />
        </g>
      </g>
    </svg>
  );
};

const Obreros: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const { durationInFrames } = useVideoConfig();
  const parp = useParpadeo();
  const esc = escalaFoto(f, durationInFrames, [1.2, 1.35]);
  const op = interpolate(abs, [s(M.sentados), s(M.sentados + 1.0)], [0, 0.6], clamp);
  const a = enPantalla(0.6, 0.63, esc, 0.65, 0.6);
  const b = enPantalla(0.72, 0.6, esc, 0.65, 0.6);
  const apagado = abs >= s(M.apagan);
  return (
    <AbsoluteFill>
      <Foto src="imagenes/2-anden-reja.jpg" inicio={ESC.obreros.inicio} escala={[1.2, 1.35]} origen="65% 60%" filtro={`${FRIO} brightness(${(apagado ? 0.32 : 0.6) * parp}) sepia(.25)`} />
      {OSCURO_AZUL}
      <Apagon en={M.apagan} cuadros={10} queda={0} />
      <Obrero x={a.x} y={a.y} alto={190 * esc} opacidad={op * parp} semilla="o1" />
      <Obrero x={b.x} y={b.y} alto={175 * esc} opacidad={op * 0.85 * parp} semilla="o2" />
      <Glitch en={M.sentados} src="imagenes/2-anden-reja.jpg" dur={10} />
      <Sello en={M.uno - 0.1} hasta={M.derrumbe - 0.2} texto={<>LEYENDA 1<br />LOS OBREROS</>} x={540} y={640} rot={-6} tam={120} color={VIOLETA} />
      <Chip en={M.derrumbe - 0.1} hasta={M.giuseppe - 0.2} x={540} y={330} fondo="rgba(30,20,50,.92)" tam={54}>“MURIERON EN UN DERRUMBE”</Chip>
      <Chip en={M.giuseppe - 0.1} hasta={M.último - 0.2} x={540} y={330} fondo="rgba(30,20,50,.92)" tam={62}>GIUSEPPE Y LEONARDO</Chip>
      <Chip en={M.último - 0.1} hasta={M.sentados - 0.2} x={540} y={330} fondo="rgba(30,20,50,.92)" tam={54}>🚇 DESPUÉS DEL ÚLTIMO TREN…</Chip>
      <Chip en={M.sentados - 0.05} x={540} y={330} fondo="rgba(30,20,50,.92)" tam={50}>“SENTADOS EN EL BORDE DEL ANDÉN”</Chip>
      <Chip en={M.oscuridad} x={540} y={1110} fondo="rgba(0,0,0,.6)" tam={34}>SEGÚN EL LIBRO «BUENOS AIRES ES LEYENDA»</Chip>
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

const NoviaEsc: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const { durationInFrames } = useVideoConfig();
  const parp = useParpadeo();
  const esc = escalaFoto(f, durationInFrames, [1.25, 1.55]);
  // 1) aparece frente a la reja y se va hacia las vías; 2) vuelve, caminando por el túnel, y se pierde
  const avance = interpolate(abs, [s(M.desesperada), s(M.vías)], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const camina = interpolate(abs, [s(M.camina), s(M.evita)], [0, 1], clamp);
  const segunda = abs >= s(M.camina - 0.3);
  const pos = segunda ? enPantalla(lerp(0.7, 0.76, camina), lerp(0.66, 0.55, camina), esc, 0.55, 0.5) : enPantalla(lerp(0.5, 0.8, avance), 0.6, esc, 0.55, 0.5);
  const alto = segunda ? lerp(260, 110, camina) * esc : 300 * esc;
  const op = segunda
    ? interpolate(abs, [s(M.camina - 0.3), s(M.camina + 0.8)], [0, 0.5], clamp) * interpolate(abs, [s(M.evita), s(M.evita + 0.8)], [1, 0], clamp)
    : interpolate(abs, [s(M.novia), s(M.novia + 0.9)], [0, 0.55], clamp) * interpolate(abs, [s(M.vías), s(M.vías) + 6], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <Foto src="imagenes/2-anden-reja.jpg" inicio={ESC.novia.inicio} escala={[1.25, 1.55]} origen="55% 50%" filtro={`${FRIO} brightness(${0.55 * parp}) hue-rotate(-15deg)`} />
      {OSCURO_AZUL}
      <Novia x={pos.x} y={pos.y} alto={alto} opacidad={op * parp} />
      <Glitch en={M.vías} src="imagenes/2-anden-reja.jpg" dur={14} />
      <Sello en={M.dos - 0.1} hasta={M.altar - 0.4} texto={<>LEYENDA 2<br />LA NOVIA</>} x={540} y={640} rot={-6} tam={120} color={VIOLETA} />
      <Chip en={M.altar - 0.1} hasta={M.camina - 0.3} x={540} y={330} fondo="rgba(30,20,50,.92)" tam={50}>“PLANTADA EN EL ALTAR” · BALVANERA</Chip>
      <Chip en={M.miserere - 0.2} hasta={M.trabajador - 0.2} x={540} y={330} fondo="rgba(30,20,50,.92)" tam={48}>TÚNEL: PLAZA MISERERE → ALBERTI NORTE</Chip>
      <Chip en={M.trabajador - 0.1} x={540} y={330} fondo="rgba(30,20,50,.92)" tam={52}>UN TRABAJADOR EVITA ESE TRAMO</Chip>
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

/** Hombre alto y pelado, de espaldas, caminando por las vías. */
const HombreAlto: React.FC<{ x: number; y: number; alto: number; opacidad: number }> = ({ x, y, alto, opacidad }) => {
  const f = useCurrentFrame();
  if (opacidad <= 0) return null;
  const k = alto / 320;
  const paso = Math.sin(f / 5) * 14;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs><filter id="hm"><feGaussianBlur stdDeviation={Math.max(1.2, 2 * k)} /></filter></defs>
      <g transform={`translate(${x}, ${y}) scale(${k})`} opacity={opacidad} filter="url(#hm)" fill="#d9deec">
        <ellipse cx={0} cy={-292} rx={22} ry={27} />
        <rect x={-7} y={-268} width={14} height={14} />
        <path d="M-34 -255 C -12 -262 12 -262 34 -255 L 30 -120 L -30 -120 Z" />
        <path d="M-34 -250 L -44 -140" stroke="#d9deec" strokeWidth={13} strokeLinecap="round" transform={`rotate(${-paso * 0.4} -34 -250)`} />
        <path d="M34 -250 L 44 -140" stroke="#d9deec" strokeWidth={13} strokeLinecap="round" transform={`rotate(${paso * 0.4} 34 -250)`} />
        <path d="M-16 -122 L -20 0" stroke="#d9deec" strokeWidth={17} strokeLinecap="round" transform={`rotate(${paso * 0.5} -16 -122)`} />
        <path d="M16 -122 L 20 0" stroke="#d9deec" strokeWidth={17} strokeLinecap="round" transform={`rotate(${-paso * 0.5} 16 -122)`} />
      </g>
    </svg>
  );
};

const Hombre: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const { durationInFrames } = useVideoConfig();
  const parp = useParpadeo();
  const esc = escalaFoto(f, durationInFrames, [1.9, 2.1]);
  const camina = interpolate(abs, [s(M.hombre), s(M.desapareció)], [0, 1], clamp);
  const pos = enPantalla(lerp(0.89, 0.875, camina), lerp(0.72, 0.56, camina), esc, 0.88, 0.58);
  const op = interpolate(abs, [s(M.hombre - 0.2), s(M.hombre + 0.8)], [0, 0.55], clamp) * (abs >= s(M.desapareció) ? 0 : 1);
  return (
    <AbsoluteFill>
      <Foto src="imagenes/2-anden-reja.jpg" inicio={ESC.hombre.inicio} escala={[1.9, 2.1]} origen="88% 58%" filtro={`${FRIO} brightness(${0.6 * parp})`} />
      {OSCURO_AZUL}
      <HombreAlto x={pos.x} y={pos.y} alto={lerp(380, 140, camina) * esc / 1.9} opacidad={op * parp} />
      <Glitch en={M.desapareció} src="imagenes/2-anden-reja.jpg" dur={14} />
      <Sello en={M.tres - 0.1} hasta={M.alto - 0.3} texto={<>LEYENDA 3<br />EL HOMBRE DE LAS VÍAS</>} x={540} y={640} rot={-6} tam={104} color={VIOLETA} />
      <Chip en={M.alto - 0.1} hasta={M.siguió - 0.2} x={540} y={330} fondo="rgba(30,20,50,.92)" tam={54}>ALTO Y PELADO · ENTRE MISERERE Y CONGRESO</Chip>
      <Chip en={M.siguió - 0.1} hasta={M.desapareció - 0.1} x={540} y={330} fondo="rgba(30,20,50,.92)" tam={56}>UN EMPLEADO LO SIGUIÓ…</Chip>
      <Sello en={M.desapareció} texto="DESAPARECIÓ" x={540} y={640} rot={-6} tam={130} color={VIOLETA} />
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8. la cruz blanca y "son leyendas"
const CruzBlanca: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const { durationInFrames } = useVideoConfig();
  const esc = escalaFoto(f, durationInFrames, [1.7, 1.95]);
  const pos = enPantalla(0.86, 0.47, esc, 0.86, 0.52);
  const op = interpolate(abs, [s(M.cruz), s(M.cruz + 0.8)], [0, 1], clamp) * interpolate(abs, [s(M.ojo - 0.2), s(M.ojo + 0.3)], [1, 0.35], clamp);
  const real = abs >= s(M.real - 0.1);
  return (
    <AbsoluteFill>
      <Foto src="imagenes/4-cartel.jpg" inicio={ESC.cruz.inicio} escala={[1.7, 1.95]} origen="86% 52%" filtro={`${FRIO} brightness(${real ? 0.8 : 0.5})`} />
      <AbsoluteFill style={{ background: "#2a3a7a", mixBlendMode: "color", opacity: real ? 0.1 : 0.35 }} />
      <Cruz x={pos.x} y={pos.y} tam={360} opacidad={op} />
      <Sello en={M.cuatro_l23 - 0.1} hasta={M.cruz - 0.3} texto={<>LEYENDA 4<br />LA CRUZ BLANCA</>} x={540} y={640} rot={-6} tam={116} color={VIOLETA} />
      <Chip en={M.cruz - 0.05} hasta={M.ojo - 0.2} x={540} y={330} fondo="rgba(30,20,50,.92)" tam={54}>“UNA CRUZ BLANCA EN EL TÚNEL”</Chip>
      <Sello en={M.ojo} hasta={M.prueba - 0.15} texto={<>👻 SON TODAS<br />LEYENDAS</>} x={540} y={640} rot={-6} tam={110} color={VIOLETA} />
      <Sello en={M.prueba} hasta={M.real - 0.15} texto={<>SIN NINGUNA<br />PRUEBA</>} x={540} y={640} rot={5} tam={116} color={VIOLETA} />
      <Chip en={M.real - 0.05} x={540} y={640} fondo={VERDE} tam={62}><span style={{ color: "#06210f" }}>✓ PERO LA ESTACIÓN ES REAL</span></Chip>
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9. por la ventanilla
const Ventanilla: React.FC = () => {
  const f = useCurrentFrame();
  const vaiven = Math.sin(f / 4.2) * 4 + Math.sin(f / 1.7) * 1.5;
  return (
    <AbsoluteFill style={{ transform: `translateY(${vaiven}px)` }}>
      <Foto src="imagenes/5-ventanilla.jpg" inicio={ESC.ventanilla.inicio} escala={[1.25, 1.1]} origen="50% 40%" x={[90, -60]} filtro={FRIO} />
      <Chip en={M.primera_l25 - 0.1} x={540} y={330} fondo="#3fc3e8" tam={56}>🚇 HACIA PRIMERA JUNTA</Chip>
      <Chip en={M.primera_l25 + 0.9} x={540} y={1110} fondo="rgba(10,12,18,.92)" tam={52}>ENTRE CONGRESO Y ALBERTI</Chip>
      <Sello en={M.aparece} texto="👀 PASCO SUR" x={540} y={640} rot={-6} tam={120} color={ORO} />
      <Glitch en={M.aparece} src="imagenes/5-ventanilla.jpg" dur={8} />
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10. hoy
const Final: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const { durationInFrames } = useVideoConfig();
  const esc = escalaFoto(f, durationInFrames, [1.1, 1.3]);
  const pos = enPantalla(0.55, 0.47, esc, 0.6, 0.4);
  const susto = abs >= s(M.bien) && abs < s(M.bien) + 7;
  const oscuro = interpolate(abs, [s(M.oscuras), s(M.oscuras + 0.4)], [0, 0.72], clamp);
  return (
    <AbsoluteFill>
      <Foto src="imagenes/1-ventana-pasco.jpg" inicio={ESC.final.inicio} escala={[1.1, 1.3]} origen="60% 40%" filtro={FRIO} />
      <Apagon en={M.oscuras} cuadros={10} queda={0} />
      <AbsoluteFill style={{ background: "#000", opacity: oscuro }} />
      {susto && <Novia x={pos.x} y={pos.y} alto={330} opacidad={0.7} />}
      <Glitch en={M.bien} src="imagenes/1-ventana-pasco.jpg" dur={10} />
      <Ficha en={M.monumento - 0.1} hasta={M.museo - 0.3} x={120} y={330} ancho={840} rot={-2} tam={56} lineas={["DECRETO 437 · 1997", "MONUMENTO HISTÓRICO", "NACIONAL"]} />
      <Chip en={M.museo - 0.1} hasta={M.oscuras - 0.2} x={540} y={340} fondo={ORO} tam={60}><span style={{ color: "#111" }}>🏛 PROYECTO: MUSEO · SIN FECHA</span></Chip>
      <Sello en={M.próxima} hasta={M.bien + 0.6} texto="MIRÁ BIEN" x={540} y={700} rot={-6} tam={150} />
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
        <div style={{ fontSize: 56, marginTop: 40, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>¿TE ANIMÁS A MIRAR? COMENTÁ ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const CAPITULOS: Record<string, string> = {
  gancho: "LÍNEA A · BUENOS AIRES", inicio: "1913", esquema: "CÓMO ERA LA ESTACIÓN", cerradas: "EL CIERRE", cierre: "EL CIERRE",
  teoria: "LA EXPLICACIÓN SIMPLE", fuego: "EL DATO INQUIETANTE", adentro: "LO QUE QUEDÓ ADENTRO", leyendas: "LEYENDAS URBANAS", obreros: "LEYENDA 1 · LOS OBREROS", novia: "LEYENDA 2 · LA NOVIA", hombre: "LEYENDA 3 · EL HOMBRE DE LAS VÍAS",
  cruz: "LEYENDA 4 · LA CRUZ BLANCA", ventanilla: "CÓMO VERLA", final: "HOY",
};
/** Qué tan seguro es lo que se cuenta en cada escena. */
const OK: [string, string, string] = ["✓ COMPROBADO", VERDE, "#06210f"];
const LEY: [string, string, string] = ["👻 LEYENDA · SIN PRUEBAS", VIOLETA, "white"];
const CERTEZA: Record<string, [string, string, string] | undefined> = {
  inicio: OK, esquema: OK, cerradas: OK, cierre: ["✓ COMPROBADO · LA CAUSA NO", VERDE, "#06210f"],
  teoria: ["? TEORÍA · LA MÁS PROBABLE", ORO, "#111"], fuego: ["✓ EL INCENDIO ES REAL · ¿LA RELACIÓN? NO PROBADA", ORO, "#111"],
  adentro: OK, leyendas: LEY, obreros: LEY, novia: LEY, hombre: LEY, cruz: LEY, ventanilla: OK, final: OK,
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

const ESCENAS: Record<string, React.FC> = { gancho: Gancho, inicio: Inicio, esquema: EsquemaEsc, cerradas: Cerradas, cierre: Cierre, teoria: Teoria, fuego: Fuego, adentro: Adentro, leyendas: LeyendasIntro, obreros: Obreros, novia: NoviaEsc, hombre: Hombre, cruz: CruzBlanca, ventanilla: Ventanilla, final: Final };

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
