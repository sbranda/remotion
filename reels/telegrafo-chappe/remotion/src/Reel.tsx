/**
 * Reel "El primer hackeo de la historia": el telégrafo óptico de Chappe y el fraude
 * de los hermanos Blanc (Tours–Burdeos, 1834-1836).
 * Estilo "Misterio" (como el reel de Mary Celeste): etiqueta magenta arriba, subtítulos
 * grandes en mayúsculas condensadas con la palabra que suena en caja magenta, y
 * "@sebranda" abajo al centro. Encima: semáforo animado, línea de torres con la señal
 * viajando, el "error" falso en Tours, sellos y fichas a máquina de escribir.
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

// ---------------------------------------------------------------- semáforo de Chappe
/**
 * Un semáforo de Chappe: un regulador (viga larga) y dos indicadores en las puntas.
 * Los ángulos están en grados (0 = horizontal). Se dibuja centrado en (0,0) del pivote.
 */
const Brazos: React.FC<{ reg: number; a: number; b: number; largo?: number; color?: string; grosor?: number }> = ({ reg, a, b, largo = 100, color = "#1a1410", grosor = 10 }) => {
  const r = (reg * Math.PI) / 180;
  const px = Math.cos(r) * largo * 0.5;
  const py = Math.sin(r) * largo * 0.5;
  const ind = (x: number, y: number, ang: number, lado: 1 | -1) => {
    const t = ((ang + reg) * Math.PI) / 180;
    return <line x1={x} y1={y} x2={x + lado * Math.cos(t) * largo * 0.42} y2={y + lado * Math.sin(t) * largo * 0.42} stroke={color} strokeWidth={grosor * 0.75} strokeLinecap="round" />;
  };
  return (
    <g>
      <line x1={-px} y1={-py} x2={px} y2={py} stroke={color} strokeWidth={grosor} strokeLinecap="round" />
      {ind(px, py, a, 1)}
      {ind(-px, -py, b, -1)}
      <circle r={grosor * 0.7} fill={color} />
    </g>
  );
};

// posiciones de la "señal" que recorre las torres (regulador, indicador 1, indicador 2)
const POSES: [number, number, number][] = [
  [0, 90, 90], [0, 45, -45], [0, 90, -90], [0, -45, 135], [0, 0, 90], [0, 45, 135], [0, 135, -90], [0, -90, 0],
];
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const poseEn = (cambios: number[], f: number) => {
  let i = 0;
  while (i < cambios.length && f >= s(cambios[i])) i++;
  const prev = POSES[Math.max(0, i - 1) % POSES.length];
  const act = POSES[i % POSES.length];
  const desde = i < cambios.length ? s(cambios[i]) : 1e9;
  const p = interpolate(f, [desde - 8, desde], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return [lerp(prev[0], act[0], p), lerp(prev[1], act[1], p), lerp(prev[2], act[2], p)] as const;
};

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

// ---------------------------------------------------------------- gancho: la torre
const Torre: React.FC = () => {
  const f = useCurrentFrame();
  const abs = f;
  const dg = abs - s(M.trampa);
  const glitch = dg >= 0 && dg < 16 ? 1 - dg / 16 : 0;
  const rayo = interpolate(f, [2, 4, 7, 9, 12], [0, 0.7, 0.1, 0.45, 0], clamp);
  const n1834 = useEntrada(0.2, { damping: 11, stiffness: 200 });
  return (
    <AbsoluteFill>
      <Foto src="imagenes/1-torre.jpg" inicio={0} escala={[1.55, 1.12]} origen="57% 30%" y={[120, 0]} filtro="contrast(1.12) saturate(.9)" />
      <AbsoluteFill style={{ background: "#dfe8ff", opacity: rayo * 0.5, mixBlendMode: "screen" }} />
      {n1834 > 0 && (
        <div
          style={{
            position: "absolute", left: 0, top: 360, width: 1080, textAlign: "center", fontFamily: TITULO, fontSize: 330, color: "rgba(255,255,255,.9)",
            letterSpacing: 10, opacity: Math.min(1, n1834) * interpolate(abs, [s(M.trampa), s(M.trampa) + 6], [1, 0.25], clamp),
            transform: `scale(${1.6 - 0.6 * n1834})`, textShadow: "0 10px 50px rgba(0,0,0,.6)", mixBlendMode: "overlay",
          }}
        >
          1834
        </div>
      )}
      {glitch > 0 && (
        <>
          <AbsoluteFill style={{ opacity: 0.55 * glitch, mixBlendMode: "screen", transform: `translateX(${18 * glitch}px)` }}>
            <Img src={staticFile("imagenes/1-torre.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "sepia(1) saturate(8) hue-rotate(300deg)", transform: "scale(1.12)", transformOrigin: "57% 30%" }} />
          </AbsoluteFill>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: "absolute", left: 0, top: 200 + random(`gl${i}${Math.floor(dg / 2)}`) * 1500, width: 1080, height: 18 + random(`gh${i}`) * 50, background: i % 2 ? MAGENTA : "#00e5ff", opacity: 0.5 * glitch, mixBlendMode: "screen", transform: `translateX(${(random(`gx${i}${dg}`) - 0.5) * 120}px)` }} />
          ))}
        </>
      )}
      <Sello en={M.trampa} texto="TRAMPA" x={540} y={620} rot={-9} tam={150} />
      <Chip en={M.paso - 0.05} x={540} y={900} fondo={ORO} tam={64}><span style={{ color: "#111" }}>👇 PASO A PASO</span></Chip>
      <Fundido entrada={0} />
    </AbsoluteFill>
  );
};

/** Cartel grande "PASO N" al empezar cada paso. */
const PasoN: React.FC<{ n: number; escena: string }> = ({ n, escena }) => {
  const e = ESC[escena];
  return <Sello en={e.inicio + 0.45} hasta={e.inicio + 2.0} texto={`PASO ${n}`} x={540} y={760} rot={-5} tam={170} color={ORO} />;
};

// ---------------------------------------------------------------- lo básico: torres en fila que se copian
const Telegrafo: React.FC = () => {
  const inicio = ESC.telegrafo.inicio;
  const f = useAbs();
  const p = useEntrada(M.torres - 0.15);
  const N = 6;
  const xs = Array.from({ length: N }, (_, i) => 130 + i * 160);
  const paso = (i: number) => M.copiaba + i * 0.5;
  const pos = interpolate(f, [s(paso(0)), s(paso(N - 1))], [0, N - 1], clamp);
  const fin = f >= s(M.burdeos0) - 30;
  return (
    <AbsoluteFill>
      <Foto src="imagenes/2-mecanismo.jpg" inicio={inicio} escala={[1.1, 1.3]} origen="52% 48%" x={[-40, 20]} filtro="contrast(1.1) saturate(1.05) brightness(.55)" />
      {p > 0 && (
        <div style={{ position: "absolute", left: 30, top: 330, width: 1020, height: 520, borderRadius: 24, background: "rgba(12,10,8,.82)", border: "3px solid rgba(255,200,87,.35)", opacity: Math.min(1, p * 1.5), transform: `scale(${0.9 + 0.1 * p})` }}>
          <div style={{ position: "absolute", left: 0, top: 26, width: 1020, textAlign: "center", fontFamily: TITULO, fontSize: 58, color: "white" }}>
            {f >= s(M.copiaba) - 6 ? <>CADA TORRE <span style={{ background: MAGENTA, borderRadius: 10, padding: "0 12px" }}>COPIA</span> A LA ANTERIOR</> : "TORRES EN FILA"}
          </div>
          <svg width={1020} height={520} style={{ position: "absolute", left: 0, top: 0 }}>
            <line x1={xs[0]} y1={370} x2={xs[N - 1]} y2={370} stroke="rgba(255,255,255,.2)" strokeWidth={6} strokeDasharray="4 14" />
            {f >= s(paso(0)) && <line x1={xs[0]} y1={370} x2={lerp(xs[0], xs[N - 1], pos / (N - 1))} y2={370} stroke={ORO} strokeWidth={8} />}
            {xs.map((x, i) => {
              const on = f >= s(paso(i));
              const pose = on ? POSES[2] : POSES[0];
              const c = on ? "#fff" : "rgba(255,255,255,.5)";
              return (
                <g key={i} transform={`translate(${x}, 370)`}>
                  <line x1={0} y1={0} x2={0} y2={-150} stroke={c} strokeWidth={7} />
                  <g transform="translate(0, -150)">
                    <Brazos reg={pose[0]} a={pose[1]} b={pose[2]} largo={110} grosor={11} color={c} />
                  </g>
                  <circle r={15} fill={on ? ORO : "#3a342c"} stroke="#000" strokeWidth={3} />
                  {i > 0 && f >= s(paso(i)) - 12 && f < s(paso(i)) + 4 && <text x={-86} y={-210} fontSize={44}>🔭</text>}
                </g>
              );
            })}
          </svg>
          {fin && (
            <>
              <div style={{ position: "absolute", left: xs[0] - 100, top: 410, width: 200, textAlign: "center", fontFamily: TITULO, fontSize: 52, color: "white" }}>PARÍS</div>
              <div style={{ position: "absolute", left: xs[N - 1] - 110, top: 410, width: 220, textAlign: "center", fontFamily: TITULO, fontSize: 52, color: "white" }}>BURDEOS</div>
            </>
          )}
        </div>
      )}
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- los Blanc
const Blanc: React.FC = () => {
  const f = useCurrentFrame();
  const inicio = ESC.blanc.inicio;
  const vela = 0.08 * Math.sin(f / 2.3) + 0.05 * Math.sin(f / 1.1);
  return (
    <AbsoluteFill>
      <Foto src="imagenes/3-mapa.jpg" inicio={inicio} escala={[1.25, 1.05]} origen="35% 35%" filtro={`brightness(${0.9 + vela}) contrast(1.08)`} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 20% 20%, rgba(255,170,70,${0.22 + vela}) 0%, rgba(255,120,0,0) 45%)`, mixBlendMode: "screen" }} />
      <Ficha en={M.blanc - 0.2} x={110} y={300} ancho={860} rot={-2} tam={60} lineas={["BURDEOS · 1834", "François y Joseph BLANC", "banqueros"]} />
      <Sello en={M.antes} texto="ANTES QUE NADIE" x={540} y={760} rot={-6} tam={90} />
      <Chip en={M.subido0 - 0.3} x={540} y={960} tam={56}>
        ¿LA BOLSA DE PARÍS <span style={{ color: VERDE }}>▲ SUBIÓ</span> O <span style={{ color: "#ff4d5e" }}>▼ BAJÓ</span>?
      </Chip>
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- paso 1: el paquete
const Paquete: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const inicio = ESC.paquete.inicio;
  const p = useEntrada(M.paquete - 0.2);
  const ropa = useEntrada(M.ropa - 0.15);
  const xCarro = interpolate(abs, [s(M.carruaje), s(M.tours0 + 0.8)], [190, 830], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const filas: [string, string, string, number][] = [
    ["🧤", "▲ SUBIÓ", VERDE, M.subio5],
    ["🧦", "▼ BAJÓ", "#ff4d5e", M.bajo5],
  ];
  return (
    <AbsoluteFill>
      <Foto src="imagenes/3-mapa.jpg" inicio={inicio} escala={[1.9, 2.2]} origen="62% 55%" filtro="brightness(.45) contrast(1.1) blur(2px)" />
      <PasoN n={1} escena="paquete" />
      {p > 0 && (
        <div style={{ position: "absolute", left: 30, top: 250, width: 1020, height: 400, borderRadius: 24, background: "rgba(12,10,8,.85)", border: "3px solid rgba(255,200,87,.35)", opacity: Math.min(1, p * 1.5) }}>
          <div style={{ position: "absolute", left: 30, top: 30, width: 300, textAlign: "center" }}>
            <div style={{ fontSize: 84 }}>🏛</div>
            <div style={{ fontFamily: TITULO, fontSize: 58, color: "white" }}>PARÍS</div>
            <div style={{ fontFamily: MANO, fontSize: 38, color: ORO, lineHeight: 1 }}>el cómplice</div>
          </div>
          <div style={{ position: "absolute", left: 690, top: 30, width: 300, textAlign: "center" }}>
            <div style={{ fontSize: 84 }}>🗼</div>
            <div style={{ fontFamily: TITULO, fontSize: 58, color: "white" }}>TOURS</div>
            <div style={{ fontFamily: MANO, fontSize: 38, color: MAGENTA, lineHeight: 1 }}>el de la torre</div>
          </div>
          <svg width={1020} height={400} style={{ position: "absolute", left: 0, top: 0 }}>
            <line x1={190} y1={330} x2={830} y2={330} stroke="rgba(255,255,255,.3)" strokeWidth={8} strokeDasharray="6 16" strokeLinecap="round" />
          </svg>
          {abs >= s(M.carruaje) - 6 && (
            <div style={{ position: "absolute", left: xCarro - 80, top: 250 + Math.sin(f / 3) * 4, fontSize: 80, whiteSpace: "nowrap" }}>
              <span style={{ display: "inline-block", transform: "scaleX(-1)" }}>🐎</span>📦
            </div>
          )}
        </div>
      )}
      {ropa > 0 && (
        <div style={{ position: "absolute", left: 90, top: 690, width: 900, padding: "24px 30px", background: "rgba(243,234,210,.96)", borderRadius: 20, boxShadow: "0 24px 60px rgba(0,0,0,.65)", opacity: Math.min(1, ropa * 1.5), transform: `translateY(${(1 - ropa) * 60}px)` }}>
          <div style={{ fontFamily: TITULO, fontSize: 58, color: "#1d1610", textAlign: "center" }}>📦 ADENTRO: ROPA</div>
          {filas.map(([emoji, texto, color, en], i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24, marginTop: 10, opacity: abs >= s(en) - 8 ? 1 : 0.12 }}>
              <span style={{ fontSize: 90 }}>{emoji}</span>
              <span style={{ fontFamily: TITULO, fontSize: 64, color: "#1d1610" }}>=</span>
              <span style={{ fontFamily: TITULO, fontSize: 72, color: "white", background: color, borderRadius: 12, padding: "0 18px", boxShadow: "0 0 0 4px #000" }}>{texto}</span>
            </div>
          ))}
          <div style={{ fontFamily: MANO, fontSize: 36, color: "#5a3b1e", textAlign: "center", marginTop: 6 }}>(un ejemplo: cada prenda era una señal)</div>
        </div>
      )}
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- paso 2: el error a propósito
const POSE_NORMAL: [number, number, number] = [0, 90, 90];
const POSE_A: [number, number, number] = [0, 135, -90];
const POSE_B: [number, number, number] = [0, -45, 45];
const POSE_C: [number, number, number] = [0, -90, -90];

const ErrorTours: React.FC = () => {
  const abs = useAbs();
  const inicio = ESC.error.inicio;
  const p = useEntrada(M.error6 - 0.2);
  const filas: [readonly [number, number, number], string, string, string, number][] = [
    [POSE_A, "ERROR A", "▲ SUBIÓ", VERDE, M.subio],
    [POSE_B, "ERROR B", "▼ BAJÓ", "#ff4d5e", M.bajo],
    [POSE_C, "CORRECCIÓN", "BORRAR LO ANTERIOR", "#3a6fd8", M.correccion],
  ];
  // la torre grande muestra lo que se va mandando
  const actual = abs >= s(M.correccion) ? POSE_C : abs >= s(M.bajo) ? POSE_B : abs >= s(M.error6) ? POSE_A : POSE_NORMAL;
  const enError = abs >= s(M.error6) && abs < s(M.correccion);
  return (
    <AbsoluteFill>
      <Foto src="imagenes/1-torre.jpg" inicio={inicio} escala={[1.7, 2.0]} origen="57% 34%" filtro="brightness(.45) saturate(.6) contrast(1.15) hue-rotate(-10deg)" />
      <PasoN n={2} escena="error" />
      <Sello en={M.sobornado} hasta={M.error6 - 0.2} texto="SOBORNADO 💰" x={540} y={560} rot={-8} tam={110} />
      {p > 0 && (
        <div style={{ position: "absolute", left: 40, top: 240, width: 1000, padding: "20px 30px 26px", background: "rgba(243,234,210,.96)", borderRadius: 22, boxShadow: "0 24px 60px rgba(0,0,0,.7)", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <svg width={260} height={260} viewBox="-130 -110 260 260">
              <line x1={0} y1={0} x2={0} y2={150} stroke="#3a2c1e" strokeWidth={12} />
              <Brazos reg={actual[0]} a={actual[1]} b={actual[2]} largo={180} grosor={14} color={enError ? MAGENTA : "#1d1610"} />
            </svg>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: MAQUINA, fontSize: 30, color: "#8b1a1a", letterSpacing: 3 }}>TORRE DE TOURS</div>
              <div style={{ fontFamily: TITULO, fontSize: 60, color: "#1d1610", lineHeight: 1.05 }}>
                METE UN <span style={{ color: "white", background: MAGENTA, borderRadius: 10, padding: "0 12px" }}>ERROR</span>
                <br />A PROPÓSITO
              </div>
              <div style={{ fontFamily: MANO, fontSize: 38, color: "#5a3b1e" }}>en un mensaje del gobierno</div>
            </div>
          </div>
          {filas.map(([pose, nom, texto, color, en], i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 14, opacity: abs >= s(en) - 8 ? 1 : 0.1, transform: `scale(${abs >= s(en) - 8 ? 1 : 0.95})` }}>
              <svg width={130} height={90} viewBox="-65 -45 130 90">
                <Brazos reg={pose[0]} a={pose[1]} b={pose[2]} largo={80} grosor={9} color={i === 2 ? "#3a6fd8" : MAGENTA} />
              </svg>
              <div style={{ fontFamily: TITULO, fontSize: 52, color: "#1d1610", width: 280 }}>{nom} =</div>
              <div style={{ fontFamily: TITULO, fontSize: i === 2 ? 44 : 60, color: "white", background: color, borderRadius: 12, padding: "0 16px", boxShadow: "0 0 0 4px #000" }}>{texto}</div>
            </div>
          ))}
        </div>
      )}
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- paso 3: las torres copian todo
const Copias: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const inicio = ESC.copias.inicio;
  const p = useEntrada(inicio + 0.3);
  const N = 7;
  const X0 = 120;
  const X1 = 900;
  const xs = Array.from({ length: N }, (_, i) => lerp(X0, X1, i / (N - 1)));
  // pulso del error (magenta) y, detrás, el de la corrección (azul)
  const pErr = interpolate(abs, [s(M.copiaban), s(M.tambien)], [0, N - 1], clamp);
  const pCor = interpolate(abs, [s(M.tambien), s(M.sospechaba)], [0, N - 1], clamp);
  const empezo = abs >= s(M.copiaban);
  const corr = abs >= s(M.tambien);
  const descarte = useEntrada(M.descartaba);
  const oficial = useEntrada(M.oficial - 0.1);
  return (
    <AbsoluteFill>
      <Foto src="imagenes/2-mecanismo.jpg" inicio={inicio} escala={[1.3, 1.45]} origen="50% 50%" filtro="brightness(.35) saturate(.5) blur(3px)" />
      <PasoN n={3} escena="copias" />
      {p > 0 && (
        <div style={{ position: "absolute", left: 30, top: 240, width: 1020, height: 470, borderRadius: 24, background: "rgba(12,10,8,.85)", border: "3px solid rgba(255,200,87,.35)", opacity: Math.min(1, p * 1.5) }}>
          <div style={{ position: "absolute", left: 0, top: 22, width: 1020, textAlign: "center", fontFamily: TITULO, fontSize: 54, color: "white" }}>
            LAS TORRES COPIAN <span style={{ background: MAGENTA, borderRadius: 10, padding: "0 12px" }}>TODO</span>
          </div>
          <svg width={1020} height={470} style={{ position: "absolute", left: 0, top: 0 }}>
            <line x1={X0} y1={330} x2={X1} y2={330} stroke="rgba(255,255,255,.25)" strokeWidth={6} strokeDasharray="4 14" />
            {xs.map((x, i) => {
              const tieneErr = empezo && pErr >= i;
              const tieneCor = corr && pCor >= i;
              const pose = tieneCor ? POSE_C : tieneErr ? POSE_A : POSE_NORMAL;
              const c = tieneCor ? "#6f9cff" : tieneErr ? MAGENTA : "rgba(255,255,255,.6)";
              return (
                <g key={i} transform={`translate(${x}, 330)`}>
                  <line x1={0} y1={0} x2={0} y2={-110} stroke={c} strokeWidth={6} />
                  <g transform="translate(0, -110)">
                    <Brazos reg={pose[0]} a={pose[1]} b={pose[2]} largo={90} grosor={9} color={c} />
                  </g>
                  <circle r={13} fill={c} stroke="#000" strokeWidth={3} />
                </g>
              );
            })}
            {empezo && pErr < N - 1 && <circle cx={lerp(X0, X1, pErr / (N - 1))} cy={330} r={22 + 5 * Math.sin(f / 3)} fill={MAGENTA} opacity={0.9} />}
            {corr && pCor < N - 1 && <circle cx={lerp(X0, X1, pCor / (N - 1))} cy={330} r={22 + 5 * Math.sin(f / 3)} fill="#6f9cff" opacity={0.9} />}
          </svg>
          <div style={{ position: "absolute", left: X0 - 110, top: 370, width: 220, textAlign: "center", fontFamily: TITULO, fontSize: 48, color: "white" }}>TOURS</div>
          <div style={{ position: "absolute", left: X1 - 120, top: 370, width: 240, textAlign: "center", fontFamily: TITULO, fontSize: 48, color: "white" }}>BURDEOS</div>
          <div style={{ position: "absolute", left: 320, top: 380, width: 380, textAlign: "center", fontFamily: MANO, fontSize: 38, lineHeight: 1 }}>
            {empezo && <span style={{ color: MAGENTA }}>● error </span>}
            {corr && <span style={{ color: "#6f9cff" }}>● corrección</span>}
          </div>
        </div>
      )}
      <Chip en={M.sospechaba - 0.2} hasta={M.descartaba - 0.2} x={540} y={760} tam={50}>
        LOS ERRORES ERAN NORMALES → <span style={{ color: VERDE }}>NADIE SOSPECHA</span>
      </Chip>
      {descarte > 0 && (
        <div style={{ position: "absolute", left: 90, top: 750, width: 900, padding: "24px 30px", background: "rgba(12,10,8,.9)", border: `5px solid ${VERDE}`, borderRadius: 22, opacity: Math.min(1, descarte * 1.5), transform: `scale(${0.8 + 0.2 * descarte})`, textAlign: "center" }}>
          <div style={{ fontFamily: TITULO, fontSize: 56, color: "white" }}>EN BURDEOS:</div>
          <div style={{ fontFamily: TITULO, fontSize: 60, color: "#ff8aa5", marginTop: 6 }}>🗑 EL ERROR SE DESCARTA</div>
          {oficial > 0 && <div style={{ fontFamily: TITULO, fontSize: 60, color: VERDE, marginTop: 6, opacity: Math.min(1, oficial * 1.5) }}>📜 EL MENSAJE LLEGA BIEN ✓</div>}
        </div>
      )}
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- paso 4: el cómplice mira
const Complice: React.FC = () => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const inicio = ESC.complice.inicio;
  const p = useEntrada(M.complice - 0.2);
  const conError = abs >= s(M.error10);
  const cual = useEntrada(M.cual - 0.05);
  const pose = conError ? POSE_A : POSE_NORMAL;
  const temb = conError && abs < s(M.error10) + 12 ? (random(`c${f}`) - 0.5) * 8 : 0;
  return (
    <AbsoluteFill>
      <Foto src="imagenes/1-torre.jpg" inicio={inicio} escala={[1.2, 1.35]} origen="57% 50%" filtro="brightness(.4) saturate(.6) blur(4px)" />
      <PasoN n={4} escena="complice" />
      {p > 0 && (
        <>
          <div style={{ position: "absolute", left: 0, top: 250, width: 1080, textAlign: "center", fontFamily: TITULO, fontSize: 58, color: "white", textShadow: contorno(4), opacity: Math.min(1, p * 1.5) }}>
            🔭 LO QUE VE EL CÓMPLICE
          </div>
          <div style={{ position: "absolute", left: 240, top: 340, width: 600, height: 600, borderRadius: "50%", overflow: "hidden", border: "14px solid #1a1410", boxShadow: "0 0 0 6px #6b5a3a, 0 30px 80px rgba(0,0,0,.8)", transform: `scale(${0.7 + 0.3 * p}) translateX(${temb}px)`, opacity: Math.min(1, p * 1.5), background: "linear-gradient(180deg, #8aa2c0 0%, #c9d4dd 60%, #5d6b4a 61%, #3b4630 100%)" }}>
            <svg width={600} height={600} viewBox="0 0 600 600">
              <rect x={240} y={330} width={120} height={140} fill="#3a3028" />
              <polygon points="225,330 375,330 300,290" fill="#2a221c" />
              <line x1={300} y1={300} x2={300} y2={190} stroke="#1a1410" strokeWidth={10} />
              <g transform="translate(300, 190)">
                <Brazos reg={pose[0]} a={pose[1]} b={pose[2]} largo={230} grosor={16} color={conError ? MAGENTA : "#1a1410"} />
              </g>
            </svg>
          </div>
        </>
      )}
      <Chip en={M.importaba - 0.2} hasta={M.error10 - 0.2} x={540} y={990} fondo="rgba(60,60,70,.9)" tam={54}>EL MENSAJE: NO LE IMPORTA ✗</Chip>
      {conError && (
        <div style={{ position: "absolute", left: 0, top: 980, width: 1080, display: "flex", justifyContent: "center", gap: 20, alignItems: "center" }}>
          <span style={{ fontFamily: TITULO, fontSize: 76, color: "white", background: MAGENTA, borderRadius: 12, padding: "0 18px", boxShadow: "0 0 0 5px #000" }}>⚠ ERROR A</span>
          {cual > 0 && (
            <span style={{ fontFamily: TITULO, fontSize: 76, color: "white", background: VERDE, borderRadius: 12, padding: "0 18px", boxShadow: "0 0 0 5px #000", transform: `scale(${cual})`, display: "inline-block" }}>= ▲ SUBIÓ</span>
          )}
        </div>
      )}
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- paso 5: la ganancia
const Ganancia: React.FC = () => {
  const abs = useAbs();
  const inicio = ESC.ganancia.inicio;
  const p = useEntrada(M.dias - 0.2);
  const filas: [string, string, string, number][] = [
    ["▲ SUBÍA", "COMPRABAN", VERDE, M.compraban],
    ["▼ BAJABA", "VENDÍAN", "#ff4d5e", M.vendian],
  ];
  return (
    <AbsoluteFill>
      <Foto src="imagenes/3-mapa.jpg" inicio={inicio} escala={[1.3, 1.45]} origen="40% 40%" filtro="brightness(.4) blur(4px) saturate(.6)" />
      <PasoN n={5} escena="ganancia" />
      {p > 0 && (
        <div style={{ position: "absolute", left: 40, top: 260, width: 1000, padding: "30px 30px 40px", borderRadius: 26, background: "rgba(12,10,8,.86)", border: "3px solid rgba(255,200,87,.35)", opacity: Math.min(1, p * 1.5), transform: `scale(${0.9 + 0.1 * p})` }}>
          <div style={{ textAlign: "center", fontFamily: TITULO, fontSize: 70, color: "white" }}>
            SABÍAN <span style={{ background: MAGENTA, borderRadius: 12, padding: "0 14px" }}>DÍAS ANTES</span>
            <br />QUE TODOS
          </div>
          {filas.map(([si, accion, color, en], i) => {
            const on = abs >= s(en) - 8;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24, marginTop: 30, opacity: on ? 1 : 0.1 }}>
                <span style={{ fontFamily: TITULO, fontSize: 68, color }}>{si}</span>
                <span style={{ fontFamily: TITULO, fontSize: 68, color: "white" }}>→</span>
                <span style={{ fontFamily: TITULO, fontSize: 72, color: "white", background: color, borderRadius: 12, padding: "0 18px", boxShadow: "0 0 0 4px #000" }}>{accion}</span>
              </div>
            );
          })}
        </div>
      )}
      <Sello en={M.ganaban} texto="💰 GANABAN" x={540} y={1060} rot={-6} tam={110} color={VERDE} />
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- escena 7: el final, torres hasta el horizonte (compuesta)
/** Una torre de Chappe: casilla de piedra con techo, mástil y semáforo. */
const TorreChappe: React.FC<{ x: number; y: number; h: number; pose: readonly [number, number, number]; color: string; luz?: number }> = ({ x, y, h, pose, color, luz = 0 }) => {
  const w = h * 0.42;
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* casilla */}
      <rect x={-w / 2} y={-h * 0.45} width={w} height={h * 0.45} fill={color} />
      <polygon points={`${-w / 2 - h * 0.04},${-h * 0.45} ${w / 2 + h * 0.04},${-h * 0.45} 0,${-h * 0.6}`} fill={color} />
      {luz > 0 && <rect x={-w * 0.12} y={-h * 0.33} width={w * 0.24} height={h * 0.12} fill={`rgba(255,190,90,${luz})`} />}
      {/* mástil */}
      <line x1={0} y1={-h * 0.55} x2={0} y2={-h} stroke={color} strokeWidth={Math.max(2, h * 0.035)} />
      <g transform={`translate(0, ${-h})`}>
        <Brazos reg={pose[0]} a={pose[1]} b={pose[2]} largo={h * 0.62} grosor={Math.max(2, h * 0.04)} color={color} />
      </g>
    </g>
  );
};

const Horizonte: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const inicio = ESC.final.inicio;
  const abs = f + s(inicio);
  const p = interpolate(f, [0, durationInFrames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const escala = lerp(1.18, 1.0, p) + golpe(abs);
  const t = temblor(abs);
  // torres de cerca (derecha abajo) hasta el horizonte (izquierda)
  const TORRES = [
    { x: 790, y: 1560, h: 430 },
    { x: 380, y: 1330, h: 250 },
    { x: 690, y: 1225, h: 135 },
    { x: 470, y: 1168, h: 80 },
    { x: 610, y: 1138, h: 50 },
    { x: 505, y: 1120, h: 32 },
    { x: 565, y: 1110, h: 20 },
  ];
  // la señal se copia de torre en torre, cada vez más lejos
  const ola = (i: number) => [inicio + 0.4 + i * 0.55, M.descubrieron + i * 0.35, M.libres + i * 0.3];
  const sol = 0.6 + 0.4 * Math.sin(f / 40);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${t.x}px, ${t.y}px) scale(${escala})`, transformOrigin: "50% 60%" }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <defs>
            <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0d1530" />
              <stop offset="0.35" stopColor="#2a2c55" />
              <stop offset="0.52" stopColor="#8a4a5a" />
              <stop offset="0.6" stopColor="#e88a4a" />
              <stop offset="0.64" stopColor="#ffcf86" />
            </linearGradient>
            <radialGradient id="sol" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#fff3cf" stopOpacity="1" />
              <stop offset="0.25" stopColor="#ffc46b" stopOpacity="0.8" />
              <stop offset="1" stopColor="#ff8a3d" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="bruma" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f3b07a" stopOpacity="0" />
              <stop offset="1" stopColor="#f3b07a" stopOpacity="0.55" />
            </linearGradient>
            <filter id="suave">
              <feGaussianBlur stdDeviation="1.2" />
            </filter>
          </defs>
          <rect width={1080} height={1920} fill="url(#cielo)" />
          {/* estrellas tempranas */}
          {Array.from({ length: 40 }, (_, i) => (
            <circle key={i} cx={random(`sx${i}`) * 1080} cy={random(`sy${i}`) * 650} r={1 + random(`sr${i}`) * 1.8} fill="#fff" opacity={(0.25 + 0.5 * random(`so${i}`)) * (0.6 + 0.4 * Math.sin(f / 9 + i))} />
          ))}
          <circle cx={540} cy={1150} r={380 * sol + 200} fill="url(#sol)" />
          {/* colinas, de lejos a cerca */}
          <path d="M0 1150 Q 150 1105 300 1128 T 560 1102 T 820 1124 T 1080 1110 L1080 1920 L0 1920 Z" fill="#6b4458" />
          <rect x={0} y={1060} width={1080} height={120} fill="url(#bruma)" />
          <path d="M0 1215 Q 180 1165 400 1200 T 760 1190 T 1080 1205 L1080 1920 L0 1920 Z" fill="#4a3047" />
          <path d="M0 1320 Q 220 1270 420 1318 T 820 1290 T 1080 1330 L1080 1920 L0 1920 Z" fill="#2e1f33" />
          <path d="M0 1520 Q 260 1440 560 1500 T 1080 1480 L1080 1920 L0 1920 Z" fill="#180f1c" />
          {[...TORRES].reverse().map((tw, k) => {
            const i = TORRES.length - 1 - k;
            const pose = poseEn(ola(i), abs);
            const c = i === 0 ? "#0d0810" : `rgba(${lerp(13, 110, i / 6)}, ${lerp(8, 70, i / 6)}, ${lerp(16, 90, i / 6)}, 1)`;
            return <TorreChappe key={i} x={tw.x} y={tw.y} h={tw.h} pose={pose} color={c} luz={i < 3 ? 0.5 + 0.3 * Math.sin(f / 5 + i) : 0} />;
          })}
          {/* rayos de "señal" que unen las torres cuando pasa el mensaje */}
          {TORRES.slice(0, -1).map((tw, i) => {
            const sig = TORRES[i + 1];
            const t0 = s(M.libres + i * 0.3);
            const o = interpolate(abs, [t0, t0 + 4, t0 + 16], [0, 0.9, 0], clamp);
            return o > 0 ? <line key={i} x1={tw.x} y1={tw.y - tw.h} x2={sig.x} y2={sig.y - sig.h} stroke={ORO} strokeWidth={6 - i * 0.7} opacity={o} filter="url(#suave)" /> : null;
          })}
        </svg>
      </AbsoluteFill>
      <Chip en={inicio + 0.4} hasta={M.descubrieron - 0.2} x={540} y={560} fondo={ORO} tam={80}><span style={{ color: "#111" }}>2 AÑOS ASÍ</span></Chip>
      <Sello en={M.descubrieron} hasta={M.ley - 0.2} texto={<>DESCUBIERTOS<br />1836</>} x={540} y={600} rot={6} tam={86} />
      <Sello en={M.ley} texto={<>LIBRES:<br />NO HABÍA LEY</>} x={540} y={600} rot={-8} tam={86} />
      <Fundido entrada={12} />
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

// ---------------------------------------------------------------- cierre
const Caja: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ background: MAGENTA, borderRadius: 14, padding: "0 18px", boxShadow: "0 0 0 5px #000, 0 10px 24px rgba(0,0,0,.5)", textShadow: "0 4px 14px rgba(0,0,0,.45)" }}>{children}</span>
);

const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const entra = (desde: number) => spring({ frame: f - desde, fps, config: { damping: 12, stiffness: 200 } });
  const a = entra(0);
  const b = entra(10);
  const c = entra(30);
  const oscuro = interpolate(f, [0, 16], [0, 0.4], clamp);
  const negro = interpolate(f, [durationInFrames - 10, durationInFrames - 1], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#000", opacity: oscuro }} />
      <div style={{ position: "absolute", left: 40, top: 1000, width: 1000, textAlign: "center", fontFamily: TITULO, color: "white" }}>
        <div style={{ fontSize: 76, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>FRANCIA · 1834</div>
        <div style={{ fontSize: 128, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          LA TRAMPA DEL
          <br />
          <Caja>TELÉGRAFO</Caja>
        </div>
        <div style={{ fontSize: 58, marginTop: 40, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>¿LA CONOCÍAS? COMENTÁ ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const CAPITULOS: Record<string, string> = {
  torre: "EL TELÉGRAFO DE CHAPPE · 1834", telegrafo: "LO BÁSICO: EL TELÉGRAFO", blanc: "LOS HERMANOS BLANC",
  paquete: "PASO 1 · EL PAQUETE", error: "PASO 2 · EL ERROR A PROPÓSITO", copias: "PASO 3 · LAS TORRES COPIAN",
  complice: "PASO 4 · EL CÓMPLICE MIRA", ganancia: "PASO 5 · LA GANANCIA", final: "EL FINAL",
};
const PASOS = ["paquete", "error", "copias", "complice", "ganancia"];
const Etiqueta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const esc = [...LT.escenas].reverse().find((e) => t >= e.inicio) ?? LT.escenas[0];
  const p = spring({ frame: f - s(esc.inicio), fps, config: { damping: 14, stiffness: 200 } });
  const capitulo = esc.id !== "torre";
  return (
    <div style={{ position: "absolute", left: 0, top: 48, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div style={{ fontFamily: TITULO, fontSize: 76, lineHeight: 1, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2, boxShadow: "0 8px 24px rgba(0,0,0,.45)", textShadow: "0 2px 6px rgba(0,0,0,.35)" }}>
        HISTORIA
      </div>
      <div
        style={{
          fontFamily: TITULO, fontSize: capitulo ? 48 : 40, letterSpacing: capitulo ? 2 : 4, color: capitulo ? "#111" : "white", background: capitulo ? ORO : "transparent",
          borderRadius: 10, padding: capitulo ? "6px 20px 2px" : 0, textShadow: capitulo ? "none" : contorno(3), transform: `scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 1.5),
        }}
      >
        {CAPITULOS[esc.id]}
      </div>
      {PASOS.includes(esc.id) && (
        <div style={{ display: "flex", gap: 14 }}>
          {PASOS.map((id, i) => (
            <div key={id} style={{ width: 54, height: 12, borderRadius: 6, background: PASOS.indexOf(esc.id) >= i ? ORO : "rgba(255,255,255,.35)", boxShadow: "0 2px 6px rgba(0,0,0,.5)" }} />
          ))}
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

const ESCENAS: Record<string, React.FC> = { torre: Torre, telegrafo: Telegrafo, blanc: Blanc, paquete: Paquete, error: ErrorTours, copias: Copias, complice: Complice, ganancia: Ganancia, final: Horizonte };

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
      <Sequence name="cierre" from={s(LT.finVoz + 0.3)}>
        <Cierre />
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
