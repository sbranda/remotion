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

// ---------------------------------------------------------------- escena 1: la torre
const Torre: React.FC = () => {
  const f = useCurrentFrame();
  const abs = f;
  // glitch del "hackeó": separación RGB y cortes horizontales
  const dg = abs - s(M.trampa);
  const glitch = dg >= 0 && dg < 16 ? 1 - dg / 16 : 0;
  // relámpago lejano al principio
  const rayo = interpolate(f, [2, 4, 7, 9, 12], [0, 0.7, 0.1, 0.45, 0], clamp);
  const n1834 = useEntrada(M.y1834, { damping: 11, stiffness: 200 });
  return (
    <AbsoluteFill>
      <Foto src="imagenes/1-torre.jpg" inicio={0} escala={[1.55, 1.12]} origen="57% 30%" y={[120, 0]} filtro="contrast(1.12) saturate(.9)" />
      <AbsoluteFill style={{ background: "#dfe8ff", opacity: rayo * 0.5, mixBlendMode: "screen" }} />
      {/* "1834" enorme detrás del texto, como sello de época */}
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
      <Sello en={M.trampa} texto="TRAMPA" x={540} y={640} rot={-9} tam={130} />
      <Fundido entrada={0} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- escena 2: el mecanismo
const Diagrama: React.FC = () => {
  const abs = useAbs();
  const p = useEntrada(M.brazos - 0.2);
  const cambios = [M.ponian, M.letra, M.palabra, M.copiaba, M.asi, M.asi + 0.5, M.asi + 1.0, M.minutos];
  const codigo = abs >= s(M.letra);
  const [reg, a, b] = poseEn(cambios, abs);
  return (
    <div
      style={{
        position: "absolute", left: 600, top: 230, width: 420, padding: "18px 20px 16px", background: "rgba(243,234,210,.94)", borderRadius: 18,
        boxShadow: "0 24px 60px rgba(0,0,0,.65)", transform: `translateX(${(1 - p) * 500}px) rotate(2deg)`, textAlign: "center",
      }}
    >
      <div style={{ fontFamily: MAQUINA, fontSize: 26, letterSpacing: 3, color: "#8b1a1a" }}>SISTEMA CHAPPE</div>
      <svg width={380} height={240} viewBox="-190 -130 380 260">
        <line x1={0} y1={0} x2={0} y2={150} stroke="#3a2c1e" strokeWidth={14} />
        <Brazos reg={reg} a={a} b={b} largo={230} grosor={16} color="#1d1610" />
      </svg>
      <div style={{ fontFamily: TITULO, fontSize: 50, color: "#1d1610", lineHeight: 1.05 }}>{codigo ? <>CADA POSICIÓN<br />= UNA LETRA</> : <>BRAZOS DE<br />MADERA</>}</div>
      <div style={{ fontFamily: MANO, fontSize: 38, color: "#5a3b1e", marginTop: 4 }}>{codigo ? "o una palabra" : "arriba de cada torre"}</div>
    </div>
  );
};

/** Cadena de torres: cada una mira a la anterior con catalejo y copia la posición. */
const Cadena: React.FC = () => {
  const f = useAbs();
  const p = useEntrada(M.hombre - 0.2);
  if (p === 0) return null;
  const N = 5;
  const xs = Array.from({ length: N }, (_, i) => 120 + i * 210);
  // la señal pasa de torre en torre desde "así"
  const paso = (i: number) => M.asi + i * 0.42;
  const pos = interpolate(f, [s(paso(0)), s(paso(N - 1))], [0, N - 1], clamp);
  const ojo = f >= s(M.catalejo1) && f < s(M.asi);
  return (
    <div style={{ position: "absolute", left: 20, top: 770, width: 1040, height: 230, borderRadius: 22, background: "rgba(12,10,8,.78)", border: "3px solid rgba(255,200,87,.3)", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 60}px)` }}>
      <svg width={1040} height={230}>
        <line x1={xs[0]} y1={170} x2={xs[N - 1]} y2={170} stroke="rgba(255,255,255,.2)" strokeWidth={5} strokeDasharray="4 12" />
        {f >= s(paso(0)) && <line x1={xs[0]} y1={170} x2={lerp(xs[0], xs[N - 1], pos / (N - 1))} y2={170} stroke={ORO} strokeWidth={7} />}
        {xs.map((x, i) => {
          const pose = f >= s(paso(i)) ? POSES[3] : i === 0 && f >= s(M.copiaba) ? POSES[3] : POSES[0];
          const on = f >= s(paso(i)) || (i <= 1 && f >= s(M.copiaba));
          return (
            <g key={i} transform={`translate(${x}, 170)`}>
              <line x1={0} y1={0} x2={0} y2={-80} stroke={on ? "#fff" : "rgba(255,255,255,.5)"} strokeWidth={5} />
              <g transform="translate(0, -80)">
                <Brazos reg={pose[0]} a={pose[1]} b={pose[2]} largo={80} grosor={8} color={on ? "#fff" : "rgba(255,255,255,.5)"} />
              </g>
              <circle r={12} fill={on ? ORO : "#3a342c"} stroke="#000" strokeWidth={3} />
            </g>
          );
        })}
        {ojo && (
          <g transform={`translate(${(xs[0] + xs[1]) / 2}, 60)`}>
            <line x1={-70} y1={0} x2={70} y2={0} stroke={ORO} strokeWidth={4} strokeDasharray="8 8" strokeDashoffset={-f * 2} />
          </g>
        )}
      </svg>
      {ojo && <div style={{ position: "absolute", left: (xs[0] + xs[1]) / 2 - 140, top: 14, width: 280, textAlign: "center", fontFamily: MANO, fontSize: 40, color: ORO }}>🔭 mira y copia</div>}
    </div>
  );
};

const Mecanismo: React.FC = () => {
  const inicio = ESC.mecanismo.inicio;
  return (
    <AbsoluteFill>
      <Foto src="imagenes/2-mecanismo.jpg" inicio={inicio} escala={[1.1, 1.32]} origen="52% 48%" x={[-40, 20]} filtro="contrast(1.1) saturate(1.05)" />
      <Diagrama />
      <Cadena />
      <Chip en={M.minutos - 0.1} x={540} y={1030}>
        PARÍS <span style={{ color: ORO }}>→</span> LILLE · 230 KM · <span style={{ background: MAGENTA, borderRadius: 10, padding: "0 12px" }}>9 MIN</span>
      </Chip>
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- escena 3: el plan de los Blanc
/** Línea de torres París → Tours → Burdeos, con la señal viajando y el error falso en Tours. */
const Linea: React.FC<{ aparece: number }> = ({ aparece }) => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const p = useEntrada(aparece);
  const catalejo = useEntrada(M.complice - 0.1);
  if (p === 0) return null;
  const X0 = 130;
  const X1 = 890;
  const N = 13;
  const TOURS = 5; // índice de la torre de Tours
  const xs = Array.from({ length: N }, (_, i) => lerp(X0, X1, i / (N - 1)));
  // la señal: sale de París cuando suena "renta"; se detiene en Tours en "error" y sigue corregida
  const salida = s(M.cuando);
  const llegaTours = s(M.error) - 4;
  const sigue = s(M.corregia);
  const llega = s(M.llegaba + 0.8);
  let pos: number;
  if (abs < salida) pos = -1;
  else if (abs < llegaTours) pos = interpolate(abs, [salida, llegaTours], [0, TOURS], { ...clamp, easing: Easing.inOut(Easing.quad) });
  else if (abs < sigue) pos = TOURS;
  else pos = interpolate(abs, [sigue, llega], [TOURS, N - 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const enError = abs >= s(M.error) && abs < sigue;
  const corregido = abs >= sigue;
  const xSenal = pos < 0 ? X0 : lerp(X0, X1, pos / (N - 1));
  const cambios = [M.cuando, M.subia, M.bajaba, M.error, M.gobierno, M.corregia, M.llegaba, M.complice, M.senal];
  return (
    <div
      style={{
        position: "absolute", left: 30, top: 240, width: 1020, height: 520, borderRadius: 24, background: "rgba(12,10,8,.8)", border: "3px solid rgba(255,200,87,.35)",
        boxShadow: "0 30px 70px rgba(0,0,0,.7)", transform: `translateY(${(1 - p) * -80}px)`, opacity: Math.min(1, p * 1.4), overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 22, width: 1020, textAlign: "center", fontFamily: MAQUINA, fontSize: 30, letterSpacing: 4, color: ORO }}>
        LÍNEA PARÍS — BURDEOS · 1834
      </div>
      <svg width={1020} height={520} style={{ position: "absolute", left: 0, top: 0 }}>
        {/* la línea */}
        <line x1={X0} y1={300} x2={X1} y2={300} stroke="rgba(255,255,255,.25)" strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" />
        <line x1={X0} y1={300} x2={xSenal} y2={300} stroke={corregido ? VERDE : enError ? MAGENTA : ORO} strokeWidth={8} strokeLinecap="round" />
        {xs.map((x, i) => {
          const grande = i === 0 || i === TOURS || i === N - 1;
          const encendida = pos >= i;
          const poseLocal = poseEn(cambios.map((c) => c + i * 0.04), abs);
          return (
            <g key={i} transform={`translate(${x}, 300)`}>
              <line x1={0} y1={0} x2={0} y2={grande ? -70 : -48} stroke={encendida ? "#fff" : "rgba(255,255,255,.45)"} strokeWidth={4} />
              <g transform={`translate(0, ${grande ? -70 : -48})`}>
                <Brazos reg={poseLocal[0]} a={poseLocal[1]} b={poseLocal[2]} largo={grande ? 60 : 40} grosor={grande ? 7 : 5} color={encendida ? (i === TOURS && enError ? MAGENTA : "#fff") : "rgba(255,255,255,.45)"} />
              </g>
              <circle r={grande ? 13 : 8} fill={encendida ? (i === TOURS && enError ? MAGENTA : ORO) : "#3a342c"} stroke="#000" strokeWidth={3} />
            </g>
          );
        })}
        {/* pulso de la señal */}
        {pos >= 0 && <circle cx={xSenal} cy={300} r={20 + 6 * Math.sin(f / 3)} fill={corregido ? VERDE : enError ? MAGENTA : ORO} opacity={0.85} />}
      </svg>
      {[
        ["PARÍS", X0, "BOLSA"],
        ["TOURS", xs[TOURS], "OPERADOR SOBORNADO"],
        ["BURDEOS", X1, "LOS BLANC"],
      ].map(([nom, x, sub]) => (
        <div key={nom as string} style={{ position: "absolute", left: (x as number) - 160, top: 340, width: 320, textAlign: "center" }}>
          <div style={{ fontFamily: TITULO, fontSize: 50, color: "white" }}>{nom}</div>
          <div style={{ fontFamily: MAQUINA, fontSize: 22, color: nom === "TOURS" ? MAGENTA : "rgba(255,255,255,.7)", marginTop: 2 }}>{sub}</div>
        </div>
      ))}
      {/* cartel del error falso en Tours */}
      {abs >= s(M.error) && (
        <div
          style={{
            position: "absolute", left: xs[TOURS] - 140, top: 110, width: 280, textAlign: "center", fontFamily: TITULO, fontSize: 52, color: "white",
            background: corregido ? "rgba(47,209,122,.9)" : MAGENTA, borderRadius: 12, padding: "4px 0 2px", boxShadow: "0 0 0 4px #000",
            transform: `translate(${!corregido ? (random(`e${f}`) - 0.5) * 10 : 0}px, 0)`,
          }}
        >
          {corregido ? "CORREGIDO ✓" : "⚠ ERROR"}
        </div>
      )}
      {/* catalejo del cómplice cerca de Burdeos */}
      {catalejo > 0 && (
        <div style={{ position: "absolute", left: X1 - 210, top: 92, transform: `scale(${catalejo})`, transformOrigin: "100% 100%", fontFamily: MANO, fontSize: 40, color: ORO, textAlign: "right", width: 200 }}>
          el cómplice
          <br />
          mira 🔭
        </div>
      )}
    </div>
  );
};

/** Cotización de la renta francesa que sube y baja. */
const Renta: React.FC = () => {
  const abs = useAbs();
  const p = useEntrada(M.bolsa - 0.1);
  if (p === 0 || abs > s(M.correo) + 4) return null;
  const sale = interpolate(abs, [s(M.correo) - 8, s(M.correo)], [1, 0], clamp);
  const baja = abs >= s(M.bajaba1);
  const sube = abs >= s(M.subia1) && !baja;
  return (
    <div
      style={{
        position: "absolute", left: 540, top: 800, transform: `translateX(-50%) scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p) * sale, display: "flex", gap: 20, alignItems: "center",
        background: "rgba(10,12,18,.86)", borderRadius: 18, padding: "14px 30px 10px", border: "3px solid rgba(255,255,255,.18)", boxShadow: "0 16px 40px rgba(0,0,0,.55)",
      }}
    >
      <span style={{ fontFamily: MAQUINA, fontSize: 34, color: ORO, letterSpacing: 2, whiteSpace: "nowrap" }}>BOLSA DE PARÍS</span>
      <span style={{ fontFamily: TITULO, fontSize: 64, color: sube ? VERDE : baja ? "#ff4d5e" : "white", minWidth: 60 }}>{sube ? "▲" : baja ? "▼" : "?"}</span>
    </div>
  );
};

/** Comparación final: el telégrafo en minutos contra el correo a caballo en días. */
const Ventaja: React.FC = () => {
  const abs = useAbs();
  const p = useEntrada(M.correo - 0.2);
  if (p === 0) return null;
  const barra = (hasta: number, desde: number) => interpolate(abs, [s(desde), s(desde) + 18], [0, hasta], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 60, top: 770, width: 960, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 40}px)` }}>
      {[
        ["CORREO A CABALLO", "DÍAS", 760, M.dias1, "#ff4d5e"],
        ["TELÉGRAFO", "MINUTOS", 90, M.telegrafo, VERDE],
      ].map(([nom, val, w, desde, color]) => (
        <div key={nom as string} style={{ marginBottom: 16 }}>
          <div style={{ fontFamily: TITULO, fontSize: 44, color: "white", textShadow: contorno(3), letterSpacing: 2 }}>{nom}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ height: 46, width: barra(w as number, desde as number), background: color as string, borderRadius: 8, boxShadow: "0 0 0 3px #000" }} />
            <div style={{ fontFamily: TITULO, fontSize: 64, color: color as string, textShadow: contorno(3) }}>{val}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

const Mapa: React.FC = () => {
  const f = useCurrentFrame();
  const inicio = ESC.mapa.inicio;
  const abs = f + s(inicio);
  // dos planos sobre la misma foto: escritorio con la vela → ruta del mapa
  const corte1 = s(M.correo - 0.35);
  const destello = interpolate(abs, [corte1 - 2, corte1, corte1 + 6], [0, 0.5, 0], clamp);
  const vela = 0.08 * Math.sin(f / 2.3) + 0.05 * Math.sin(f / 1.1);
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={corte1 - s(inicio)} layout="none">
        <Foto src="imagenes/3-mapa.jpg" inicio={inicio} escala={[1.25, 1.05]} origen="35% 35%" filtro={`brightness(${0.95 + vela}) contrast(1.08)`} />
      </Sequence>
      <Sequence from={corte1 - s(inicio)} layout="none">
        <Foto src="imagenes/3-mapa.jpg" inicio={M.correo - 0.35} escala={[1.9, 2.2]} origen="62% 55%" filtro={`brightness(${0.72 + vela}) contrast(1.1)`} />
      </Sequence>
      {/* brillo cálido de la vela */}
      <AbsoluteFill style={{ background: `radial-gradient(circle at 20% 20%, rgba(255,170,70,${0.22 + vela}) 0%, rgba(255,120,0,0) 45%)`, mixBlendMode: "screen" }} />
      <Ficha en={M.burdeos - 0.1} hasta={M.correo - 0.4} x={90} y={250} ancho={640} rot={-3} lineas={["BURDEOS · 1834", "François y", "Joseph BLANC", "banqueros"]} />
      <Renta />
      <Ventaja />
      <Sello en={M.gobierno1} texto={<>SOLO PARA EL<br />GOBIERNO</>} x={540} y={430} rot={-7} tam={78} />
      <AbsoluteFill style={{ background: "#fff", opacity: destello, mixBlendMode: "screen" }} />
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- escena 4: la trampa en la torre de Tours
const Tours: React.FC = () => {
  const inicio = ESC.tours.inicio;
  return (
    <AbsoluteFill>
      <Foto src="imagenes/1-torre.jpg" inicio={inicio} escala={[1.7, 2.0]} origen="57% 34%" filtro="brightness(.6) saturate(.6) contrast(1.15) hue-rotate(-10deg)" />
      <Sello en={M.pagaron} hasta={M.cuando - 0.3} texto="SOBORNO" x={540} y={560} rot={-10} tam={120} />
      <Chip en={M.tours - 0.05} hasta={M.cuando - 0.3} x={540} y={790} fondo="rgba(140,20,50,.88)">
        📍 TORRE DE TOURS
      </Chip>
      <Linea aparece={M.cuando - 0.3} />
      <Chip en={M.sospechaba - 0.1} hasta={M.complice - 0.3} x={540} y={830} fondo="rgba(20,110,60,.9)">
        ✓ EL GOBIERNO NO NOTA NADA
      </Chip>
      <Sello en={M.senal} texto={<>ERROR =<br />SEÑAL SECRETA</>} x={540} y={980} rot={-6} tam={78} />
      <Fundido entrada={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- escena 5: torres hasta el horizonte (compuesta)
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
  const inicio = ESC.horizonte.inicio;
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
  const ola = (i: number) => [inicio + 0.4 + i * 0.55, M.tecnologia + i * 0.35, M.dato + i * 0.3];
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
            const t0 = s(M.dato + i * 0.3);
            const o = interpolate(abs, [t0, t0 + 4, t0 + 16], [0, 0.9, 0], clamp);
            return o > 0 ? <line key={i} x1={tw.x} y1={tw.y - tw.h} x2={sig.x} y2={sig.y - sig.h} stroke={ORO} strokeWidth={6 - i * 0.7} opacity={o} filter="url(#suave)" /> : null;
          })}
        </svg>
      </AbsoluteFill>
      <Sello en={M.dias} hasta={M.descubrieron - 0.2} texto={<>DÍAS DE<br />VENTAJA</>} x={540} y={600} rot={-7} tam={90} color={ORO} />
      <Sello en={M.descubrieron} hasta={M.ley - 0.2} texto={<>DESCUBIERTOS<br />1836</>} x={540} y={600} rot={6} tam={86} />
      <Sello en={M.ley} hasta={M.tecnologia - 0.2} texto={<>LIBRES:<br />NO HABÍA LEY</>} x={540} y={600} rot={-8} tam={86} />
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
          EL PRIMER
          <br />
          <Caja>HACKEO</Caja>
        </div>
        <div style={{ fontSize: 58, marginTop: 40, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>¿LA CONOCÍAS? COMENTÁ ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const Etiqueta: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 48, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
    <div style={{ fontFamily: TITULO, fontSize: 76, lineHeight: 1, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2, boxShadow: "0 8px 24px rgba(0,0,0,.45)", textShadow: "0 2px 6px rgba(0,0,0,.35)" }}>
      HISTORIA
    </div>
    <div style={{ fontFamily: TITULO, fontSize: 40, letterSpacing: 4, color: "white", textShadow: contorno(3) }}>EL TELÉGRAFO DE CHAPPE · FRANCIA</div>
  </div>
);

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

const ESCENAS: Record<string, React.FC> = { torre: Torre, mecanismo: Mecanismo, mapa: Mapa, tours: Tours, horizonte: Horizonte };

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
