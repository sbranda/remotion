/**
 * Reel "La lluvia de carne de Kentucky" (3 de marzo de 1876): cae carne del cielo sobre el campo de la señora Crouch
 * y la explicación más aceptada es que fue el vómito de una bandada de buitres. Todas las escenas están dibujadas en
 * SVG (src/dibujos.tsx), con zoom lento y paneos de cámara. Estilo "Misterio" con la etiqueta magenta HISTORIA REAL,
 * subtítulos grandes con la palabra en caja magenta, traducción al inglés debajo y "@sebranda" abajo al centro.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import lt from "./linea-de-tiempo.json";
import ingles from "./ingles.json";
import { Avioneta, Banderines, Buitre, Cerca, Diario, EnElPasto, Frasco, Granja, Hombre, Jerky, LluviaCarne, Microscopio, Mujer, Museo, Olla, Oveja, Pedazo } from "./dibujos";
import {
  Caja, Chip, Desfase, Firma, Fundido, Grano, Lienzo, Sello, MAGENTA, NARANJA, ORO, SANGRE, TITULO, VERDE,
  clamp, contorno, fuentesCss, lerp, s, useAbs, useAt, useEntrada, useFuentes,
} from "./comun";

export const LT = lt;
const FPS = lt.fps;
const M = lt.marcas as Record<string, number>;
const ESC = Object.fromEntries(lt.escenas.map((e) => [e.id, e])) as Record<string, (typeof lt.escenas)[number]>;

const golpe = (f: number) =>
  lt.golpes.reduce((acc, g) => {
    const d = f - s(g);
    return d < 0 || d > 14 ? acc : acc + 0.04 * Math.exp(-d / 4);
  }, 0);
const temblor = (f: number) =>
  lt.golpes.reduce(
    (acc, g) => {
      const d = f - s(g);
      if (d < 0 || d > 10) return acc;
      const k = (1 - d / 10) * 10;
      return { x: acc.x + (random(`tx${f}`) - 0.5) * k, y: acc.y + (random(`ty${f}`) - 0.5) * k };
    },
    { x: 0, y: 0 },
  );

const Texto: React.FC<{ en: number; hasta?: number; top: number; children: React.ReactNode; tam?: number }> = ({ en, hasta, top, children, tam = 120 }) => {
  const abs = useAbs();
  const p = useEntrada(en, { damping: 11, stiffness: 190 });
  if (p === 0) return null;
  const sale = hasta !== undefined ? interpolate(abs, [s(hasta), s(hasta) + 8], [1, 0], clamp) : 1;
  if (sale <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 30, top, width: 1020, textAlign: "center", fontFamily: TITULO, fontSize: tam, lineHeight: 1.22, color: "white", textShadow: contorno(6), opacity: Math.min(1, p * 2) * sale, transform: `scale(${1.6 - 0.6 * p})` }}>
      {children}
    </div>
  );
};

/** Número grande que cuenta de `desde` a `hasta` entre dos segundos absolutos. */
const Contador: React.FC<{ en: number; fin: number; desde: number; hasta: number; top: number; texto: string; color?: string }> = ({ en, fin, desde, hasta, top, texto, color = ORO }) => {
  const abs = useAbs();
  const p = useEntrada(en, { damping: 12, stiffness: 200 });
  if (p === 0) return null;
  const v = Math.round(interpolate(abs / FPS, [en, fin], [desde, hasta], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const llego = abs / FPS >= fin;
  return (
    <div style={{ position: "absolute", left: 0, top, width: 1080, textAlign: "center", fontFamily: TITULO, color: "white", opacity: Math.min(1, p * 2), transform: `scale(${(1.5 - 0.5 * p) * (llego ? 1 + golpe(abs) * 3 : 1)})` }}>
      <div style={{ fontSize: 230, lineHeight: 1, color, textShadow: contorno(8) }}>{v > 1 && hasta > 1 ? `+${v}` : v}</div>
      <div style={{ fontSize: 64, textShadow: contorno(4), marginTop: 6 }}>{texto}</div>
    </div>
  );
};

/** Barra de los 3 pasos para armar el gato espía. */
const BarraPasos: React.FC<{ n: number }> = ({ n }) => {
  const at = useAt();
  const e = at(ESC[`paso${n}`].inicio, 0.4);
  return (
    <div style={{ position: "absolute", left: 140, top: 330, width: 800, display: "flex", gap: 18, opacity: e }}>
      {[1, 2, 3].map((k) => (
        <div key={k} style={{ flex: 1, textAlign: "center", fontFamily: TITULO, fontSize: 46, color: k <= n ? "#111" : "rgba(255,255,255,.6)", background: k < n ? "#f1ead8" : k === n ? ORO : "rgba(0,0,0,.55)", borderRadius: 14, padding: "8px 0 4px", boxShadow: k === n ? "0 0 0 4px #000" : undefined }}>
          PASO {k}
        </div>
      ))}
    </div>
  );
};

/** Anillo magenta que late sobre un punto (la oreja con el micrófono). Las posiciones dependen de cada imagen. */
const Anillo: React.FC<{ en: number; hasta?: number; x: number; y: number; r?: number }> = ({ en, hasta, x, y, r = 70 }) => {
  const abs = useAbs();
  const p = useEntrada(en, { damping: 10, stiffness: 240 });
  if (p === 0 || (hasta !== undefined && abs >= s(hasta))) return null;
  const late = 1 + 0.08 * Math.sin((abs - s(en)) / 4);
  const q = ((abs - s(en)) % 36) / 36;
  return (
    <Lienzo>
      <circle cx={x} cy={y} r={r * late * (2 - p)} fill="none" stroke={MAGENTA} strokeWidth={12} opacity={Math.min(1, p * 1.5)} />
      <circle cx={x} cy={y} r={r * (1 + q * 1.4)} fill="none" stroke={MAGENTA} strokeWidth={8 * (1 - q)} opacity={(1 - q) * 0.8} />
    </Lienzo>
  );
};

/** Dibujo a pantalla completa con un zoom lento hacia (ox, oy). `zoom` puede tener pasos [segundo absoluto, z, ox, oy]. */
const Dibujo: React.FC<{ children: React.ReactNode; zoom?: [number, number]; ox?: number; oy?: number; pasos?: [number, number, number, number][] }> = ({ children, zoom = [1, 1.06], ox = 540, oy = 900, pasos }) => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(f, [0, durationInFrames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  let z = lerp(zoom[0], zoom[1], p), cx = ox, cy = oy;
  if (pasos) {
    const t = abs / FPS;
    const opt = { ...clamp, easing: Easing.inOut(Easing.cubic) };
    z = interpolate(t, pasos.map((q) => q[0]), pasos.map((q) => q[1]), opt);
    cx = interpolate(t, pasos.map((q) => q[0]), pasos.map((q) => q[2]), opt);
    cy = interpolate(t, pasos.map((q) => q[0]), pasos.map((q) => q[3]), opt);
  }
  const tb = temblor(abs);
  const sc = z + golpe(abs);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Lienzo>
        <g transform={`translate(${tb.x}, ${tb.y}) translate(${cx}, ${cy}) scale(${sc}) translate(${-cx}, ${-cy})`}>{children}</g>
      </Lienzo>
    </AbsoluteFill>
  );
};

/** Ondas de radio que salen de un punto. */
const Ondas: React.FC<{ x: number; y: number; fuerza: number; color?: string }> = ({ x, y, fuerza, color = MAGENTA }) => {
  const f = useCurrentFrame();
  if (fuerza <= 0) return null;
  return (
    <g>
      {[0, 1, 2].map((k) => {
        const q = ((f + k * 12) % 36) / 36;
        return <path key={k} d={`M ${x + 30 + q * 160} ${y - 40 - q * 120} A ${40 + q * 200} ${40 + q * 200} 0 0 1 ${x + 30 + q * 160} ${y + 40 + q * 120}`} fill="none" stroke={color} strokeWidth={10 * (1 - q)} opacity={fuerza * (1 - q)} />;
      })}
    </g>
  );
};

const useFase = (vel = 0.35) => useAbs() * vel;

// ---------------------------------------------------------------- escenas
/** Segundos desde un momento absoluto (para animar lluvias que arrancan en una palabra). */
const useDesde = () => {
  const t = useAbs() / FPS;
  return (m: number) => t - m;
};

/** Bandada de buitres dando vueltas en el cielo (círculos lentos). */
const Bandada: React.FC<{ cx: number; cy: number; r: number; n?: number; k?: number; silueta?: boolean; vomita?: number }> = ({ cx, cy, r, n = 5, k = 0.45, silueta = true, vomita = 0 }) => {
  const t = useAbs() / FPS;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = t * 0.5 + (i / n) * Math.PI * 2;
        const rr = r * (0.6 + 0.4 * ((i * 37) % 10) / 10);
        return <Buitre key={i} x={cx + Math.cos(a) * rr} y={cy + Math.sin(a) * rr * 0.35} k={k * (0.8 + 0.3 * Math.sin(a))} aleteo={(t * 0.6 + i * 0.3) % 1} silueta={silueta} espejo={Math.sin(a) > 0} vomita={vomita > 0 ? Math.min(1, vomita * (0.7 + (i % 3) * 0.2)) : 0} />;
      })}
    </g>
  );
};

const Gancho: React.FC = () => {
  const abs = useAbs();
  const desde = useDesde();
  const t = abs / FPS;
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[0, 1.15, 540, 1100], [M.nube, 1.0, 540, 1000], [M.carne3 - 0.2, 1.0, 540, 1000], [M.carne3 + 0.5, 1.12, 540, 900], [ESC.lugar.inicio, 1.2, 540, 950]]}>
        <Granja y0={1300} />
        <Cerca y={1520} colgados={interpolate(t, [M.carne3 + 1, M.asquerosa], [0, 1], clamp)} />
        <EnElPasto p={interpolate(t, [M.carne3 + 0.6, ESC.lugar.inicio], [0, 1], clamp)} y0={1330} y1={1900} />
        <LluviaCarne t={desde(M.carne3 - 0.5)} densidad={interpolate(t, [M.carne3 - 0.5, M.carne3 + 1.5], [0.15, 1], clamp)} n={46} />
      </Dibujo>
      <Chip en={M.sol - 0.2} hasta={M.repente - 0.2} x={540} y={430} fondo={ORO} color="#111" tam={58}>☀ UN DÍA DE SOL</Chip>
      <Chip en={M.nube - 0.1} hasta={M.repente - 0.2} x={540} y={550} tam={54}>☁ CERO NUBES</Chip>
      <Texto en={M.carne3 - 0.05} hasta={M.verdad4 - 0.3} top={420} tam={140}>
        LLUEVE
        <br />
        <Caja>CARNE</Caja>
      </Texto>
      <Texto en={M.verdad4 - 0.1} top={400} tam={112}>
        PASÓ DE
        <br />
        <Caja>VERDAD</Caja>
      </Texto>
      <Sello en={M.asquerosa} texto="🤢 Y ES PEOR" x={540} y={760} rot={-7} tam={96} color={VERDE} />
      {abs < s(0.8) && <AbsoluteFill style={{ background: "#000", opacity: 1 - abs / s(0.8) }} />}
    </AbsoluteFill>
  );
};

const Lugar: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const desde = useDesde();
  const t = useAbs() / FPS;
  const cae = t > M.rojos - 0.3;
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.lugar.inicio, 1.0, 540, 1100], [M.crouch - 0.3, 1.0, 540, 1100], [M.jabón + 0.3, 1.25, 520, 1150], [M.rojos - 0.3, 1.25, 520, 1150], [M.rojos + 0.6, 1.0, 540, 1000]]}>
        <Granja y0={1250} />
        <Olla x={330} y={1470} k={0.9} f={f} />
        <Mujer x={640} y={1500} k={1.05} espejo revuelve={cae ? 0 : f / 6} mira={at(M.rojos, 0.6)} susto={at(M.nevando - 0.2, 0.3)} />
        <EnElPasto p={interpolate(t, [M.rojos + 0.5, ESC.lluvia.inicio], [0, 1], clamp)} y0={1280} y1={1900} />
        <LluviaCarne t={desde(M.rojos - 0.4)} densidad={interpolate(t, [M.rojos - 0.4, M.rojos + 1.2], [0.1, 1], clamp)} semilla="lu" />
      </Dibujo>
      <Chip en={M.ciento - 0.1} hasta={M.crouch - 0.3} x={540} y={420} fondo={ORO} color="#111" tam={58}>📅 3 DE MARZO DE 1876</Chip>
      <Chip en={M.kentucky - 0.1} hasta={M.crouch - 0.3} x={540} y={540} tam={54}>📍 KENTUCKY, EE.UU.</Chip>
      <Chip en={M.crouch - 0.1} hasta={M.mediodía - 0.3} x={540} y={420} fondo={MAGENTA} tam={54}>LA SEÑORA CROUCH</Chip>
      <Chip en={M.jabón - 0.1} hasta={M.mediodía - 0.3} x={540} y={540} tam={50}>🧼 HACÍA JABÓN AL AIRE LIBRE</Chip>
      <Chip en={M.mediodía - 0.1} hasta={M.nevando - 0.3} x={540} y={420} tam={54}>🕚 ENTRE LAS 11 Y LAS 12</Chip>
      <Texto en={M.nevando - 0.1} top={400} tam={110}>
        “PARECÍA QUE
        <br />
        <Caja>NEVABA CARNE</Caja>”
      </Texto>
      <Fundido />
    </AbsoluteFill>
  );
};

const Lluvia: React.FC = () => {
  const desde = useDesde();
  const t = useAbs() / FPS;
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.lluvia.inicio, 1.3, 540, 1100], [M.cerca - 0.2, 1.3, 540, 1100], [M.cerca + 0.4, 1.5, 540, 1160], [M.cancha - 0.3, 1.5, 540, 1160], [M.cancha + 0.5, 1.0, 540, 1000]]}>
        <Granja y0={1000} casa={false} />
        <Cerca y={1260} colgados={1} />
        <EnElPasto p={interpolate(t, [ESC.lluvia.inicio, M.cancha + 1], [0.6, 1], clamp)} y0={1020} y1={1900} n={50} />
        <LluviaCarne t={desde(ESC.lluvia.inicio - 3)} densidad={interpolate(t, [M.cancha, M.cancha + 2], [1, 0.3], clamp)} k={1.2} semilla="ll2" />
        {t > M.cancha && <rect x={140} y={1050} width={800} height={500} fill="none" stroke={ORO} strokeWidth={10} strokeDasharray="30 20" opacity={interpolate(t, [M.cancha, M.cancha + 0.4], [0, 1], clamp)} />}
      </Dibujo>
      <Chip en={M.cientos - 0.1} hasta={M.cerca - 0.3} x={540} y={420} fondo={ORO} color="#111" tam={58}>CIENTOS DE PEDAZOS</Chip>
      <Chip en={M.galletita - 0.1} hasta={M.cerca - 0.3} x={540} y={540} tam={52}>🍪 ≈ 5 CM (EL MÁS GRANDE: 10 CM)</Chip>
      <Chip en={M.cerca - 0.1} hasta={M.cancha - 0.3} x={540} y={420} tam={52}>EN LA CERCA Y EN EL PASTO</Chip>
      <Chip en={M.cancha - 0.1} x={540} y={420} fondo={ORO} color="#111" tam={56}>📐 ≈ 90 × 45 METROS</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Probar: React.FC = () => {
  const at = useAt();
  const t = useAbs() / FPS;
  const boca = at(M.probaron - 0.5, 0.5);
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.probar.inicio, 1.0, 540, 1100], [M.nadie - 0.2, 1.0, 540, 1100], [M.probaron, 1.45, 420, 920], [M.cordero + 0.4, 1.45, 420, 920], [ESC.teorias.inicio, 1.2, 540, 1000]]}>
        <Granja y0={1250} />
        <Cerca y={1380} colgados={1} />
        <EnElPasto p={1} y0={1400} y1={1900} />
        <Mujer x={900} y={1560} k={0.85} espejo />
        <Hombre x={420} y={1560} k={1.05} espejo boca={boca} asco={t > M.cordero ? 1 : 0} />
        <Hombre x={660} y={1560} k={1.0} camisa="#b8c4d0" barba="#8a6a4a" señala={t < M.probaron} />
      </Dibujo>
      <Chip en={M.vecinos - 0.1} hasta={M.nadie - 0.3} x={540} y={420} tam={54}>👀 LLEGAN LOS VECINOS</Chip>
      <Texto en={M.nadie - 0.1} hasta={M.probaron - 0.2} top={400} tam={110}>
        NO LO
        <br />
        <Caja>HAGAS…</Caja>
      </Texto>
      <Sello en={M.probaron} hasta={M.cordero - 0.2} texto="¡LA PROBARON!" x={540} y={500} rot={-7} tam={110} color={SANGRE} />
      <Chip en={M.cordero - 0.1} x={540} y={420} fondo={ORO} color="#111" tam={56}>🐑 ¿CORDERO?</Chip>
      <Chip en={M.ciervo - 0.1} x={540} y={540} tam={56}>🦌 ¿CIERVO?</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Teorias: React.FC = () => {
  const at = useAt();
  const t = useAbs() / FPS;
  const tacha = at(M.llovido, 0.5);
  const tacha2 = at(M.verdad19, 0.5);
  return (
    <AbsoluteFill>
      <Dibujo zoom={[1.0, 1.1]} oy={1000}>
        <rect x={0} y={0} width={1080} height={1920} fill="#2a2018" />
        <rect x={0} y={0} width={1080} height={1920} fill="url(#lampara)" opacity={0.4} />
        <Diario x={330} y={1150} k={0.95} rot={-8} titulo="MEAT SHOWER!" nombre="THE GAZETTE" />
        <Diario x={760} y={1120} k={0.95} rot={7} titulo="FLESH FROM SKY" />
        {t > M.espacio - 0.2 && (
          <g transform={`translate(${interpolate(t, [M.espacio - 0.2, M.espacio + 1.2], [1200, 760], clamp)}, ${interpolate(t, [M.espacio - 0.2, M.espacio + 1.2], [300, 720], clamp)})`}>
            <path d="M 0 0 L 220 -140" stroke={NARANJA} strokeWidth={30} strokeLinecap="round" opacity={0.6} filter="url(#blurSuave)" />
            <circle r={44} fill="#5a4a3a" stroke={NARANJA} strokeWidth={8} />
          </g>
        )}
      </Dibujo>
      <Chip en={M.diarios - 0.1} hasta={M.broma - 0.3} x={540} y={420} fondo={ORO} color="#111" tam={56}>📰 SALIÓ EN TODOS LOS DIARIOS</Chip>
      <Texto en={M.dónde - 0.2} hasta={M.broma - 0.3} top={540} tam={100}>
        ¿DE <Caja>DÓNDE</Caja> SALIÓ?
      </Texto>
      <Chip en={M.espacio - 0.2} x={540} y={420} tam={54}>
        <span style={{ position: "relative" }}>
          ☄ ¿CAYÓ DEL ESPACIO?
          <span style={{ position: "absolute", left: -6, right: -6, top: "48%", height: 8, background: SANGRE, transform: `scaleX(${tacha2})`, transformOrigin: "0 50%" }} />
        </span>
      </Chip>
      <Chip en={M.alga - 0.1} x={540} y={540} tam={54}>
        <span style={{ position: "relative" }}>
          🌿 ¿UN ALGA HINCHADA?
          <span style={{ position: "absolute", left: -6, right: -6, top: "48%", height: 8, background: SANGRE, transform: `scaleX(${tacha})`, transformOrigin: "0 50%" }} />
        </span>
      </Chip>
      <Chip en={M.llovido - 0.1} x={540} y={660} fondo="#1f4fa8" tam={50}>🌧 PERO NO HABÍA LLOVIDO</Chip>
      <Sello en={M.verdad19 + 0.3} texto="DESCARTADO" x={540} y={860} rot={-9} tam={110} color={SANGRE} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Micro: React.FC = () => {
  const f = useCurrentFrame();
  const t = useAbs() / FPS;
  const tejido = t < M.músculo - 0.1 ? "pulmon" : t < M.cartílago - 0.1 ? "musculo" : "cartilago";
  const ve = t > M.pulmón - 0.2;
  return (
    <AbsoluteFill>
      <Dibujo zoom={[1.0, 1.06]} oy={1000}>
        <rect x={0} y={0} width={1080} height={1920} fill="#101418" />
        {!ve && (
          <g transform="translate(540, 1300)">
            <rect x={-160} y={-20} width={320} height={40} rx={10} fill="#5a6066" />
            <path d="M 80 -20 C 140 -200 60 -380 -20 -460" stroke="#7a8086" strokeWidth={50} fill="none" strokeLinecap="round" />
            <rect x={-80} y={-640} width={70} height={240} rx={14} fill="#c9ced6" transform="rotate(-20, -45, -520)" />
            <rect x={-130} y={-140} width={260} height={20} fill="#d8dce0" />
            <Pedazo x={0} y={-150} k={0.6} semilla={2} />
          </g>
        )}
        {ve && <Microscopio cx={540} cy={1000} r={340} tejido={tejido} f={f} />}
      </Dibujo>
      <Chip en={M.microscopio - 0.1} hasta={M.pulmón - 0.3} x={540} y={420} fondo={ORO} color="#111" tam={52}>🔬 MICROSCOPIO = LUPA SÚPER POTENTE</Chip>
      <Chip en={M.pulmón - 0.1} hasta={M.músculo - 0.15} x={540} y={420} fondo={MAGENTA} tam={62}>🫁 PULMÓN</Chip>
      <Chip en={M.músculo - 0.1} hasta={M.cartílago - 0.15} x={540} y={420} fondo={SANGRE} tam={62}>💪 MÚSCULO</Chip>
      <Chip en={M.cartílago - 0.1} hasta={M.animal22 - 0.3} x={540} y={420} fondo="#6a4ab0" tam={62}>👂 CARTÍLAGO</Chip>
      <Texto en={M.animal22 - 0.3} top={380} tam={104}>
        PARTES DE UN
        <br />
        <Caja>ANIMAL</Caja>
      </Texto>
      <Sello en={M.cielo22 - 0.1} texto="¿CÓMO LLEGÓ AL CIELO?" x={540} y={1060} rot={-6} tam={72} color={ORO} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Alas: React.FC = () => {
  const t = useAbs() / FPS;
  const p = interpolate(t, [M.alas - 0.4, M.alas + 0.4], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.alas.inicio, 1.0, 540, 1300], [M.alas, 1.25, 540, 800], [ESC.paso1.inicio, 1.3, 540, 780]]}>
        <Granja y0={1500} casa={false} />
        <g opacity={0.3 + 0.7 * p}>
          <Bandada cx={540} cy={900} r={380} n={6} k={0.5} />
        </g>
      </Dibujo>
      <Texto en={M.alas - 0.1} top={400} tam={140}>
        TIENE <Caja>ALAS</Caja>
      </Texto>
      <Fundido />
    </AbsoluteFill>
  );
};

/** Los buitres en el suelo comiendo (paso 1) o intentando despegar (paso 2). */
const Banquete: React.FC<{ vuelan?: number; susto?: number }> = ({ vuelan = 0, susto = 0 }) => {
  const t = useAbs() / FPS;
  const panza = interpolate(t, [M.muerto, M.poder + 0.6], [0, 1], clamp);
  const sube = (i: number) => vuelan * (80 + Math.sin(t * 9 + i) * 40 - (t > M.pesan ? 60 : 0) * Math.abs(Math.sin(t * 5 + i)));
  return (
    <g>
      <Granja y0={950} casa={false} />
      <Oveja x={560} y={1170} k={1.0} comido={interpolate(t, [M.buitres24, M.poder], [0.2, 1], clamp)} />
      {vuelan <= 0 ? (
        <g>
          <Buitre x={330} y={1190} k={1.0} pose="come" panza={panza} />
          <Buitre x={800} y={1200} k={1.0} pose="come" espejo panza={panza} />
          <Buitre x={560} y={1060} k={0.8} pose={Math.sin(t * 2) > 0 ? "come" : "parado"} panza={panza} />
        </g>
      ) : (
        <g>
          {[330, 800, 560].map((x, i) => (
            <Buitre key={i} x={x + (i === 1 ? 30 : -30) * vuelan} y={1110 - (i === 2 ? 140 : 0) - sube(i)} k={0.75} aleteo={(t * 3 + i * 0.3) % 1} espejo={i === 1} panza={1} />
          ))}
        </g>
      )}
      {susto > 0 && <Hombre x={interpolate(susto, [0, 1], [1250, 960])} y={1430} k={1.0} espejo={false} señala camisa="#c9b48a" />}
    </g>
  );
};

const Paso1: React.FC = () => (
  <AbsoluteFill>
    <Dibujo pasos={[[ESC.paso1.inicio, 1.0, 540, 1000], [M.poder - 0.3, 1.0, 540, 1000], [M.poder + 0.6, 1.3, 560, 1100]]}>
      <Banquete />
    </Dibujo>
    <BarraPasos n={1} />
    <Chip en={M.buitres24 - 0.2} hasta={M.poder - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={50}>BUITRE = COME ANIMALES MUERTOS</Chip>
    <Chip en={M.poder - 0.1} x={540} y={450} tam={54}>🍖 COMEN HASTA EXPLOTAR</Chip>
    <Fundido />
  </AbsoluteFill>
);

const Paso2: React.FC = () => {
  const at = useAt();
  const t = useAbs() / FPS;
  return (
    <AbsoluteFill>
      <Dibujo zoom={[1.05, 1.1]} oy={1050}>
        <Banquete vuelan={at(M.volando - 0.3, 0.6)} susto={at(M.asusta - 0.4, 0.6)} />
      </Dibujo>
      <BarraPasos n={2} />
      <Chip en={M.asusta - 0.1} hasta={M.panza - 0.3} x={540} y={450} tam={54}>😱 ALGO LOS ASUSTA</Chip>
      <Chip en={M.panza - 0.1} x={540} y={450} fondo={ORO} color="#111" tam={52}>PANZA LLENA = NO PUEDEN DESPEGAR</Chip>
      {t > M.pesan && <Sello en={M.pesan} texto="¡DEMASIADO PESADOS!" x={540} y={640} rot={-6} tam={80} color={NARANJA} />}
      <Fundido />
    </AbsoluteFill>
  );
};

const Paso3: React.FC = () => {
  const at = useAt();
  const desde = useDesde();
  const t = useAbs() / FPS;
  const vomita = at(M.vomitan - 0.2, 0.6);
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.paso3.inicio, 1.4, 540, 800], [M.también, 1.4, 540, 800], [M.lluvia29 + 0.3, 1.0, 540, 1000], [M.comen - 0.3, 1.0, 540, 1000], [M.comen + 0.3, 1.0, 540, 1000]]}>
        <Granja y0={1450} />
        <Mujer x={760} y={1700} k={0.55} espejo mira={1} susto={t > M.justo ? 1 : 0} />
        <EnElPasto p={interpolate(t, [M.lluvia29, M.comen], [0, 1], clamp)} y0={1470} y1={1900} n={24} />
        <LluviaCarne t={desde(M.vomitan)} densidad={interpolate(t, [M.vomitan, M.lluvia29], [0.1, 1], clamp)} semilla="vo" k={0.8} />
        <Bandada cx={540} cy={760} r={330} n={5} k={0.55} silueta={false} vomita={vomita} />
      </Dibujo>
      <BarraPasos n={3} />
      <Chip en={M.livianos - 0.3} hasta={M.asco - 0.3} x={540} y={450} tam={50}>⚖ MÁS LIVIANOS = DESPEGAN RÁPIDO</Chip>
      <Sello en={M.vomitan} hasta={M.asco - 0.2} texto="¡BLAAARGH!" x={540} y={620} rot={-8} tam={110} color={VERDE} />
      <Chip en={M.asco - 0.1} hasta={M.lluvia29 - 0.3} x={540} y={450} fondo={VERDE} color="#06210f" tam={54}>🤢 UNO EMPIEZA… Y SIGUEN TODOS</Chip>
      <Chip en={M.lluvia29 - 0.1} hasta={M.comen - 0.3} x={540} y={450} fondo={SANGRE} tam={54}>🌧 LLUEVE VÓMITO</Chip>
      <Chip en={M.comen - 0.1} x={540} y={450} fondo={ORO} color="#111" tam={54}>🐑 🐄 🐎 COMEN DE TODO</Chip>
      <Chip en={M.distinta - 0.2} x={540} y={570} tam={48}>POR ESO CADA UNO VIO OTRA CARNE</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const FrascoEsc: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.frasco.inicio, 1.0, 540, 1100], [M.frasco, 1.0, 540, 1100], [M.pruebas, 1.25, 540, 1050], [ESC.final.inicio, 1.35, 540, 1050]]}>
        <Museo />
        <Frasco x={540} y={1250} k={1.05} brillo={at(M.existe - 0.2, 0.5)} f={f} />
      </Dibujo>
      <Texto en={M.existe - 0.2} hasta={M.frasco - 0.3} top={420} tam={110}>
        TODAVÍA
        <br />
        <Caja>EXISTE</Caja>
      </Texto>
      <Chip en={M.frasco - 0.1} hasta={M.pruebas - 0.3} x={540} y={420} fondo={ORO} color="#111" tam={52}>🫙 EN UN FRASCO CON ALCOHOL</Chip>
      <Chip en={M.universidad - 0.1} hasta={M.pruebas - 0.3} x={540} y={540} tam={44}>TRANSYLVANIA UNIVERSITY · LEXINGTON</Chip>
      <Chip en={M.pruebas - 0.1} x={540} y={420} tam={52}>🧬 PRUEBAS DE ADN: NO ALCANZÓ</Chip>
      <Sello en={M.animal33} texto="¿QUÉ ANIMAL ERA?" x={540} y={600} rot={-6} tam={86} color={MAGENTA} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Final: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  const desde = useDesde();
  const t = useAbs() / FPS;
  const cielo = t > M.sabés - 0.3;
  const px = interpolate(t, [M.avioneta - 0.8, M.sin + 1], [-350, 1400], clamp);
  return (
    <AbsoluteFill>
      {!cielo && (
        <Dibujo zoom={[1.0, 1.08]} oy={1100}>
          <Granja y0={1250} />
          <Banderines y={720} />
          {[150, 330, 520, 720, 900].map((x, i) =>
            i % 2 ? <Mujer key={i} x={x} y={1600 + (i % 3) * 40} k={0.7} espejo={i > 2} mira={t > M.avioneta ? 1 : 0} /> : <Hombre key={i} x={x} y={1620 + (i % 3) * 30} k={0.72} espejo={i > 2} camisa={["#c94b3b", "#d9cfb8", "#6a8ac0"][i % 3]} señala={t > M.tiró && i === 2} />,
          )}
          {t > M.avioneta - 0.8 && <Avioneta x={px} y={640} k={0.8} f={f} />}
          {t > M.tiró - 0.2 &&
            Array.from({ length: 34 }, (_, i) => {
              const sale = M.tiró - 0.2 + i * 0.07;
              const dt = t - sale;
              if (dt < 0) return null;
              const x0 = interpolate(sale, [M.avioneta - 0.8, M.sin + 1], [-350, 1400]);
              return <Jerky key={i} x={x0 + dt * 40 * (random(`jx${i}`) - 0.5) * 4} y={680 + dt * dt * 260 + dt * 80} k={0.8} rot={dt * 200 * (random(`jr${i}`) - 0.5)} />;
            })}
        </Dibujo>
      )}
      {cielo && (
        <Dibujo pasos={[[M.sabés - 0.3, 1.0, 540, 1000], [M.paraguas, 1.0, 540, 1000], [lt.finVoz + 0.4, 1.12, 540, 1000]]}>
          <Granja y0={1300} />
          <Bandada cx={540} cy={640} r={330} n={5} k={0.45} />
          <Mujer x={560} y={1560} k={1.0} mira={1} paraguas={at(M.paraguas - 0.2, 0.3)} />
          {t > M.paraguas + 0.2 && <LluviaCarne t={desde(M.paraguas + 0.2)} densidad={0.25} n={30} semilla="fin" k={0.7} />}
        </Dibujo>
      )}
      <Chip en={M.festival - 0.3} hasta={M.avioneta - 0.3} x={540} y={420} fondo={ORO} color="#111" tam={50}>🎉 KENTUCKY MEAT SHOWER FESTIVAL</Chip>
      <Chip en={M.años35 - 0.1} hasta={M.tiró - 0.3} x={540} y={420} fondo={MAGENTA} tam={56}>150 AÑOS · FEBRERO 2026</Chip>
      <Chip en={M.seca - 0.3} hasta={M.sabés - 0.3} x={540} y={420} fondo={ORO} color="#111" tam={52}>✈ 1876 PAQUETES DE CARNE SECA</Chip>
      <Sello en={M.sin - 0.05} hasta={M.sabés - 0.3} texto="SIN BUITRES ✓" x={540} y={600} rot={-6} tam={96} color={VERDE} />
      <Texto en={M.paraguas - 0.1} hasta={lt.finVoz + 0.3} top={380} tam={118}>
        ABRÍ EL
        <br />
        <Caja>PARAGUAS</Caja>
      </Texto>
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
  for (const p of lt.palabras as Palabra[]) {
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

/** Traducción al inglés de la frase que se está diciendo, debajo del subtítulo en español. */
const Ingles: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const v = lt.voces.find((x) => t >= x.inicio - 0.05 && t < x.inicio + x.duracion + 0.35);
  if (!v) return null;
  const texto = (ingles as Record<string, string>)[v.id];
  if (!texto) return null;
  const p = spring({ frame: f - s(v.inicio - 0.05), fps, config: { damping: 16, stiffness: 220 } });
  const sale = interpolate(t, [v.inicio + v.duracion + 0.2, v.inicio + v.duracion + 0.35], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 50, top: 1520, width: 980, display: "flex", justifyContent: "center", opacity: Math.min(1, p * 1.5) * sale }}>
      <div
        style={{
          fontFamily: "'Reel Elite', monospace", fontSize: 40, lineHeight: 1.22, color: "#fff4c4", textAlign: "center", background: "rgba(0,0,0,.62)",
          borderRadius: 14, padding: "8px 22px", boxShadow: "0 8px 20px rgba(0,0,0,.4)", transform: `translateY(${(1 - p) * 14}px)`,
        }}
      >
        <span style={{ fontFamily: TITULO, fontSize: 30, letterSpacing: 2, color: "white", background: "#1f4fa8", borderRadius: 6, padding: "1px 8px 0", marginRight: 12, verticalAlign: "4px" }}>EN</span>
        {texto}
      </div>
    </div>
  );
};

const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const entra = (desde: number) => spring({ frame: f - desde, fps, config: { damping: 12, stiffness: 200 } });
  const a = entra(0);
  const b = entra(10);
  const c = entra(30);
  const negro = interpolate(f, [durationInFrames - 12, durationInFrames - 1], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 40, top: 700, width: 1000, textAlign: "center", fontFamily: TITULO, color: "white" }}>
        <div style={{ fontSize: 62, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>¿VOS QUÉ CREÉS?</div>
        <div style={{ fontSize: 112, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          ¿VÓMITO DE BUITRE
          <br />
          <Caja>O ALGO MÁS?</Caja>
        </div>
        <div style={{ fontSize: 58, marginTop: 40, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>COMENTÁ TU TEORÍA ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const CAPITULOS: Record<string, string> = {
  gancho: "KENTUCKY · 1876", lugar: "EL DÍA QUE LLOVIÓ CARNE", lluvia: "EL DÍA QUE LLOVIÓ CARNE", probar: "EL DÍA QUE LLOVIÓ CARNE", teorias: "¿DE DÓNDE SALIÓ?", micro: "¿DE DÓNDE SALIÓ?",
  alas: "LA RESPUESTA", paso1: "CÓMO LLUEVE CARNE", paso2: "CÓMO LLUEVE CARNE", paso3: "CÓMO LLUEVE CARNE", frasco: "LA PRUEBA", final: "150 AÑOS DESPUÉS",
};
type Pastilla = [string, string, string];
const OK: Pastilla = ["✓ COMPROBADO", VERDE, "#06210f"];
const TEORIA: Pastilla = ["★ LA TEORÍA MÁS ACEPTADA", "#7de3ff", "#04212b"];
const CERTEZA: Record<string, Pastilla | undefined> = {
  lugar: OK, lluvia: ["✓ LO CONTARON LOS TESTIGOS", VERDE, "#06210f"], probar: ["✓ SALIÓ EN LOS DIARIOS", VERDE, "#06210f"], teorias: ["✗ TEORÍAS DESCARTADAS", SANGRE, "#fff"], micro: OK,
  alas: TEORIA, paso1: TEORIA, paso2: TEORIA, paso3: TEORIA, frasco: OK, final: OK,
};

const Etiqueta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const esc = [...lt.escenas].reverse().find((e) => t >= e.inicio) ?? lt.escenas[0];
  const p = spring({ frame: f - s(esc.inicio), fps, config: { damping: 14, stiffness: 200 } });
  const q = spring({ frame: f - s(esc.inicio + 0.35), fps, config: { damping: 14, stiffness: 200 } });
  const capitulo = esc.id !== "gancho";
  const cert = t < lt.finVoz + 0.3 ? CERTEZA[esc.id] : undefined;
  return (
    <>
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
      {t < lt.finVoz + 0.3 && t > 1 && (
        <div style={{ position: "absolute", right: 30, top: 1220, fontFamily: TITULO, fontSize: 28, letterSpacing: 1.5, color: "white", background: "rgba(0,0,0,.6)", borderRadius: 999, padding: "4px 16px 2px", border: "2px solid rgba(255,255,255,.35)" }}>
          ✏ DIBUJO RECREADO
        </div>
      )}
    </>
  );
};

const Destellos: React.FC = () => {
  const f = useCurrentFrame();
  const o = [0, ...lt.golpes].reduce((acc, g) => {
    const d = f - s(g);
    return d < 0 || d > 8 ? acc : Math.max(acc, 0.22 * (1 - d / 8));
  }, 0);
  return <AbsoluteFill style={{ background: "#fff", opacity: o, mixBlendMode: "screen" }} />;
};

const ESCENAS: Record<string, React.FC> = {
  gancho: Gancho, lugar: Lugar, lluvia: Lluvia, probar: Probar, teorias: Teorias, micro: Micro, alas: Alas, paso1: Paso1, paso2: Paso2, paso3: Paso3, frasco: FrascoEsc, final: Final,
};

export const Reel: React.FC = () => {
  useFuentes();
  const f = useCurrentFrame();
  const conVoz = f < s(lt.finVoz + 0.25);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{fuentesCss}</style>
      {lt.escenas.map((e) => {
        const C = ESCENAS[e.id];
        return (
          <Sequence key={e.id} name={e.id} from={s(e.inicio)} durationInFrames={s(e.inicio + e.duracion) - s(e.inicio)}>
            <Desfase.Provider value={s(e.inicio)}>
              <C />
            </Desfase.Provider>
          </Sequence>
        );
      })}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 420, background: "linear-gradient(180deg, rgba(0,0,0,.55), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 760, background: "linear-gradient(0deg, rgba(0,0,0,.7), rgba(0,0,0,0))" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)" }} />
      <Grano />
      <Destellos />
      {conVoz && <Subtitulos />}
      {conVoz && <Ingles />}
      <Sequence name="outro" from={s(lt.finVoz + 0.4)}>
        <AbsoluteFill style={{ background: "rgba(0,0,0,.55)" }} />
        <Outro />
      </Sequence>
      <Etiqueta />
      <Firma />
      <Audio src={staticFile("audio/ambiente.wav")} volume={0.5} />
      {lt.voces.map((v) => (
        <Sequence key={v.id} name={`voz ${v.id}`} from={s(v.inicio)} durationInFrames={Math.ceil(v.duracion * FPS)} layout="none">
          <Audio src={staticFile(v.src)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/** Portada para el posteo (un solo cuadro). */
export const Portada: React.FC = () => {
  useFuentes();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{fuentesCss}</style>
      <Lienzo>
        <Granja y0={1450} />
        <Cerca y={1640} colgados={1} />
        <EnElPasto p={1} y0={1470} y1={1900} />
        <LluviaCarne t={3.3} n={34} semilla="por" k={1.1} />
        <Buitre x={300} y={1050} k={0.7} aleteo={0.15} silueta />
        <Buitre x={800} y={980} k={0.6} aleteo={0.6} espejo silueta />
        <Buitre x={560} y={1200} k={0.5} aleteo={0.35} silueta />
      </Lienzo>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 900, background: "linear-gradient(180deg, rgba(0,0,0,.8), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 500, background: "linear-gradient(0deg, rgba(0,0,0,.75), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, top: 60, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 72, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2 }}>HISTORIA REAL</div>
      </div>
      <div style={{ position: "absolute", left: 30, top: 210, width: 1020, textAlign: "center", fontFamily: TITULO, color: "white", lineHeight: 1.22 }}>
        <div style={{ fontSize: 120, textShadow: contorno(6) }}>EL DÍA QUE</div>
        <div style={{ fontSize: 120, textShadow: contorno(6) }}>LLOVIÓ</div>
        <div style={{ fontSize: 170, marginTop: 10 }}><Caja>CARNE</Caja></div>
        <div style={{ fontSize: 64, color: ORO, textShadow: contorno(4), marginTop: 26 }}>KENTUCKY · 1876</div>
      </div>
      <Firma />
    </AbsoluteFill>
  );
};
