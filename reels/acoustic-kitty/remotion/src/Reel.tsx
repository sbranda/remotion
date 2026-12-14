/**
 * Reel "Acoustic Kitty, el gato espía de la CIA" (años 60): la CIA le pone un micrófono a un gato para escuchar
 * a los soviéticos. Todas las escenas están dibujadas en SVG (src/dibujos.tsx), con zoom lento y paneos de cámara.
 * Estilo "Misterio" con la etiqueta magenta HISTORIA REAL, subtítulos grandes con la palabra en caja magenta y
 * "@sebranda" abajo al centro. Debajo del capítulo, una pastilla dice si lo que se cuenta está comprobado o es dudoso.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import lt from "./linea-de-tiempo.json";
import ingles from "./ingles.json";
import { Arbol, Banco, CalleNoche, Camioneta, CaraGato, DosMundos, Embajada, Escritorio, Estudio, Gato, Mariposa, OREJA_CAMINA, Oficina, Persona, TaxiFrente, VentanaSol } from "./dibujos";
import {
  Caja, Chip, Desfase, Ficha, Firma, Fundido, Grano, Lienzo, Sello, MAGENTA, NARANJA, ORO, SANGRE, TITULO, VERDE, MANO,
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
const Gancho: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const fase = useFase();
  const t = abs / FPS;
  const gx = interpolate(t, [0, M.micrófono], [300, 470], clamp);
  const k = 1.25;
  const ox = gx + OREJA_CAMINA[0] * k, oy = 1240 + OREJA_CAMINA[1] * k;
  const quieto = t > M.micrófono - 0.2;
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[0, 1.0, 540, 900], [M.micrófono - 0.3, 1.0, 540, 900], [M.micrófono + 0.4, 1.9, ox, oy], [M.cia3 - 0.3, 1.9, ox, oy], [M.cia3 + 0.3, 1.05, 540, 950], [M.segundos, 1.05, 540, 950], [ESC.guerra.inicio, 1.25, 540, 1000]]}>
        <CalleNoche />
        <Gato x={gx} y={1240} k={k} fase={quieto ? 0 : fase} brillo={at(M.cia3, 0.4)} parpadeo={Math.abs(t - (M.común + 0.3)) < 0.12 ? 1 : 0} />
        <Ondas x={ox} y={oy} fuerza={t > M.micrófono && t < M.cia3 + 1.5 ? 1 : 0} />
      </Dibujo>
      <Anillo en={M.micrófono - 0.05} hasta={M.cia3 + 0.2} x={540} y={900} r={90} />
      <Texto en={M.cia3 - 0.05} hasta={M.segundos - 0.4} top={420} tam={130}>
        UN GATO
        <br />
        <Caja>ESPÍA</Caja>
      </Texto>
      <Chip en={M.segundos - 0.6} x={540} y={420} fondo={ORO} color="#111" tam={56}>⏱ SU PRIMERA MISIÓN: SEGUNDOS</Chip>
      <Sello en={M.dicen} texto="¿O NO?" x={540} y={620} rot={-8} tam={110} color={MAGENTA} />
      {abs < s(0.8) && <AbsoluteFill style={{ background: "#000", opacity: 1 - abs / s(0.8) }} />}
    </AbsoluteFill>
  );
};

const Guerra: React.FC = () => {
  const at = useAt();
  return (
    <AbsoluteFill>
      <Dibujo zoom={[1.0, 1.08]} oy={1000}>
        <DosMundos grieta={at(M.espiaban, 1.2)} />
        <Persona x={330} y={1560} k={1.1} espejo sombrero="fedora" brazo="oido" silueta="#05070c" />
        <Persona x={750} y={1560} k={1.1} sombrero="fedora" brazo="oido" silueta="#05070c" />
      </Dibujo>
      <Chip en={M.sesenta - 0.1} hasta={M.armas - 0.3} x={540} y={330} fondo={ORO} color="#111" tam={56}>📍 AÑOS 60</Chip>
      <Chip en={M.armas - 0.3} hasta={M.fría - 0.3} x={270} y={450} fondo="#1b3354" tam={52}>ESTADOS UNIDOS</Chip>
      <Chip en={M.armas - 0.1} hasta={M.fría - 0.3} x={810} y={450} fondo="#7a1a1f" tam={52}>UNIÓN SOVIÉTICA</Chip>
      <Texto en={M.fría - 0.05} top={420} tam={130}>
        GUERRA
        <br />
        <Caja>FRÍA</Caja>
      </Texto>
      <Fundido />
    </AbsoluteFill>
  );
};

const Cia: React.FC = () => {
  const at = useAt();
  const llama = at(M.atención - 0.3, 0.5);
  return (
    <AbsoluteFill>
      <Dibujo zoom={[1.0, 1.1]} oy={1000}>
        <Oficina />
        <Persona x={250} y={1500} k={1.05} espejo sombrero="fedora" saco="#2f333a" />
        <Persona x={830} y={1500} k={1.05} sombrero="nada" saco="#3a3d44" brazo="cabeza" />
        {llama > 0 && (
          <g opacity={llama}>
            <Persona x={540} y={1560} k={1.1} sombrero="fedora" saco="#4a4d55" auriculares />
            <rect x={500} y={1080} width={80} height={60} rx={10} fill="#888" />
            <circle cx={540} cy={1020} r={160} fill="url(#brilloMagenta)" opacity={0.5} />
          </g>
        )}
      </Dibujo>
      <Chip en={M.grupo - 0.1} hasta={M.problema9 - 0.3} x={540} y={330} fondo={ORO} color="#111" tam={56}>CIA = LOS ESPÍAS DE EE.UU.</Chip>
      <Chip en={M.escuchar - 0.1} hasta={M.problema9 - 0.3} x={540} y={450} tam={52}>🎧 QUERÍAN ESCUCHAR A LOS SOVIÉTICOS</Chip>
      <Sello en={M.atención} texto="¡SE NOTA DEMASIADO!" x={540} y={460} rot={-6} tam={80} color={NARANJA} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Idea: React.FC = () => {
  const at = useAt();
  const fase = useFase(0.2);
  const t = useAbs() / FPS;
  const mira = at(M.gato11 - 0.3, 0.6);
  return (
    <AbsoluteFill>
      <Dibujo zoom={[1.0, 1.1]} oy={1200}>
        <rect x={0} y={0} width={1080} height={1920} fill="#2a3350" />
        <Embajada y={1300} k={0.95} />
        <rect x={0} y={1300} width={1080} height={620} fill="#3a3a3e" />
        <Persona x={370} y={1520} k={1.0} espejo sombrero="fedora" saco="#4a3f3a" />
        <Persona x={720} y={1520} k={1.0} sombrero="fedora" saco="#2f3640" />
        <Gato x={interpolate(t, [ESC.idea.inicio, M.nadie + 1], [-150, 520], clamp)} y={1540} k={0.8} fase={t < M.nadie + 1 ? fase : 0} pose={t < M.nadie + 1 ? "camina" : "sentado"} />
        {mira > 0 && <circle cx={540} cy={1370} r={200 * (2 - mira)} fill="none" stroke={MAGENTA} strokeWidth={10} opacity={mira * (t < M.acoustic - 0.4 ? 1 : 0)} />}
      </Dibujo>
      <Texto en={M.gato11 - 0.6} hasta={M.nadie - 0.3} top={400} tam={112}>
        ¿QUIÉN SE FIJA
        <br />
        EN UN <Caja>GATO</Caja>?
      </Texto>
      <Chip en={M.nadie - 0.1} hasta={M.acoustic - 0.3} x={540} y={430} tam={54}>👀 NADIE SOSPECHA</Chip>
      <Sello en={M.acoustic - 0.1} texto="PROYECTO SECRETO" x={540} y={380} rot={-5} tam={70} />
      <Texto en={M.acoustic} top={470} tam={140}>
        <span style={{ color: ORO }}>ACOUSTIC</span>
        <br />
        <span style={{ color: ORO }}>KITTY</span>
      </Texto>
      <Chip en={M.acoustic + 0.9} x={540} y={830} tam={50}>1964 → 1967</Chip>
      <Chip en={M.escucha - 0.6} x={540} y={940} fondo={MAGENTA} tam={56}>= GATITO QUE ESCUCHA</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Paso1: React.FC = () => {
  const at = useAt();
  const t = useAbs() / FPS;
  const pinza = at(M.micrófono16 - 0.2, 1.0);
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.paso1.inicio, 1.0, 540, 1000], [M.micrófono16, 1.0, 540, 1000], [M.oreja16 + 0.3, 1.6, 640, 1180]]}>
        <rect x={0} y={0} width={1080} height={1920} fill="#1d2a2e" />
        <rect x={0} y={0} width={1080} height={1920} fill="#e4f4f0" opacity={0.06} />
        <ellipse cx={540} cy={560} rx={240} ry={60} fill="#cfd8dc" />
        <polygon points="330,580 750,580 950,1400 130,1400" fill="url(#lampara)" opacity={0.9} />
        <rect x={180} y={1330} width={720} height={40} rx={10} fill="#aab4bb" />
        <rect x={520} y={1370} width={40} height={420} fill="#5b646b" />
        <Gato x={560} y={1330} k={1.0} pose="dormido" />
        <text x={760} y={1150} fontFamily="'Reel Anton'" fontSize={70} fill="white" opacity={t > M.anestesia ? 0.8 : 0}>z z z</text>
        <Persona x={interpolate(pinza, [0, 1], [880, 840])} y={1560} k={1.05} sombrero="gorro" saco="#cfe3e8" corbata="#cfe3e8" barbijo brazo={t > M.micrófono16 - 0.2 ? "pinza" : "abajo"} />
        {pinza > 0 && <circle cx={interpolate(pinza, [0, 1], [720, 680])} cy={interpolate(pinza, [0, 1], [1290, 1250])} r={9} fill="#c9ced6" stroke="#333" strokeWidth={3} />}
      </Dibujo>
      <BarraPasos n={1} />
      <Texto en={ESC.paso1.inicio + 0.3} hasta={M.veterinario - 0.2} top={460} tam={120}>
        LA <Caja>OPERACIÓN</Caja>
      </Texto>
      <Chip en={M.anestesia - 0.1} hasta={M.micrófono16 - 0.3} x={540} y={450} tam={50}>😴 ANESTESIA = DORMIR SIN DOLOR</Chip>
      <Chip en={M.micrófono16 - 0.1} x={540} y={450} fondo={ORO} color="#111" tam={56}>🎤 MICRÓFONO EN LA OREJA</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Paso2: React.FC = () => {
  const at = useAt();
  const f = useCurrentFrame();
  const t = useAbs() / FPS;
  return (
    <AbsoluteFill>
      <Dibujo zoom={[1.0, 1.06]} oy={1100}>
        <rect x={0} y={0} width={1080} height={1920} fill="#0f1a1c" />
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${140 + i * 560}, 520)`}>
            <rect x={0} y={0} width={240} height={170} rx={14} fill="#26302f" />
            <rect x={20} y={20} width={200} height={120} fill="#0b2a1a" />
            <path d={Array.from({ length: 41 }, (_, j) => `${j ? "L" : "M"} ${20 + j * 5} ${80 + Math.sin(j / 3 + f / 4 + i) * (t > M.cabeza ? 40 : 6)}`).join(" ")} stroke="#5dff9a" strokeWidth={3} fill="none" />
          </g>
        ))}
        <rect x={0} y={1380} width={1080} height={40} fill="#3a4446" />
        <rect x={0} y={1420} width={1080} height={500} fill="#0a1112" />
        <Gato x={560} y={1380} k={1.45} pose="camina" congelado cable={at(M.cable, 2.2)} venda={t > M.cabeza - 0.2} cola={-0.1} />
        <Ondas x={560 + 110 * 1.45} y={1380 - 250 * 1.45} fuerza={t > M.radio - 0.3 ? 1 : 0} />
      </Dibujo>
      <BarraPasos n={2} />
      <Texto en={ESC.paso2.inicio + 0.3} hasta={M.cabeza - 0.2} top={460} tam={120}>
        EL <Caja>TRANSMISOR</Caja>
      </Texto>
      <Chip en={M.cabeza - 0.1} hasta={M.cable - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={54}>📻 RADIO CHIQUITA ≈ 2 CM</Chip>
      <Chip en={M.cable - 0.1} hasta={M.antena - 0.3} x={540} y={450} tam={52}>〰 CABLE ESCONDIDO EN EL PELO</Chip>
      <Sello en={M.antena} texto="COLA = ANTENA" x={540} y={500} rot={-6} tam={96} color={ORO} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Paso3: React.FC = () => {
  const fase = useFase(0.4);
  const t = useAbs() / FPS;
  const vx = interpolate(t, [M.quiere - 0.6, ESC.plata.inicio], [560, 1000], clamp);
  const sigue = t > M.quiere - 0.6;
  return (
    <AbsoluteFill>
      <Dibujo zoom={[1.0, 1.05]} oy={1200}>
        <rect x={0} y={0} width={1080} height={1920} fill="#8fc3e6" />
        <Arbol x={160} y={1230} k={1.2} />
        <Arbol x={920} y={1200} k={1.0} color="#2a4d2f" />
        <rect x={0} y={1200} width={1080} height={720} fill="#4c8a3c" />
        <Persona x={260} y={1560} k={1.05} espejo={false} sombrero="fedora" auriculares brazo="señala" />
        <Persona x={120} y={1600} k={0.95} sombrero="nada" auriculares brazo="cabeza" />
        <Gato x={vx} y={1620} k={0.85} fase={sigue ? fase : 0} pose={sigue ? "camina" : "sentado"} cola={sigue ? 0.3 : 0} />
        <Mariposa x={vx + 260 + Math.sin(t * 3) * 40} y={1300 + Math.cos(t * 2.3) * 60} k={1.2} />
        {t > M.hambre24 - 0.2 && <g transform="translate(900, 1700)"><ellipse cx={0} cy={0} rx={70} ry={20} fill="#c94b3b" /><ellipse cx={0} cy={-10} rx={50} ry={14} fill="#a36a3a" /></g>}
      </Dibujo>
      <BarraPasos n={3} />
      <Texto en={ESC.paso3.inicio + 0.3} hasta={M.problema22 - 0.2} top={460} tam={120}>
        <Caja>ENTRENARLO</Caja>
      </Texto>
      <Chip en={M.perro - 0.1} hasta={M.aburría - 0.3} x={540} y={450} fondo={VERDE} color="#06210f" tam={54}>🐕 PERRO: HACE CASO</Chip>
      <Chip en={M.quiere - 0.4} hasta={M.aburría - 0.3} x={540} y={570} fondo={SANGRE} tam={54}>🐈 GATO: HACE LO QUE QUIERE</Chip>
      <Chip en={M.aburría - 0.1} x={540} y={450} tam={52}>🥱 SE ABURRE → SE VA</Chip>
      <Chip en={M.hambre24 - 0.1} x={540} y={570} tam={52}>🍗 TIENE HAMBRE → SE VA</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

/** Billetes que caen. */
const Billetes: React.FC<{ desde: number }> = ({ desde }) => {
  const abs = useAbs();
  const t = abs / FPS - desde;
  if (t < 0) return null;
  return (
    <g>
      {Array.from({ length: 26 }, (_, i) => {
        const x = random(`bx${i}`) * 1080;
        const y = -200 + (t * (260 + random(`bv${i}`) * 200) + random(`by${i}`) * 400) % 2200;
        const r = Math.sin(t * 2 + i) * 40;
        return (
          <g key={i} transform={`translate(${x}, ${y}) rotate(${r})`}>
            <rect x={-70} y={-32} width={140} height={64} rx={6} fill="#7fb37a" stroke="#3f6b3c" strokeWidth={4} />
            <circle cx={0} cy={0} r={20} fill="#3f6b3c" opacity={0.6} />
          </g>
        );
      })}
    </g>
  );
};

const Plata: React.FC = () => (
  <AbsoluteFill>
    <Dibujo zoom={[1.0, 1.08]} oy={1100}>
      <Oficina cintas={false} />
      <Persona x={250} y={1560} k={1.05} espejo sombrero="nada" saco="#3a3d44" brazo="cabeza" />
      <g transform="translate(700, 1150)"><Gato x={0} y={0} k={0.6} pose="dormido" /></g>
      <Billetes desde={M.plata - 0.3} />
    </Dibujo>
    <Chip en={M.operaron - 0.1} hasta={M.años - 0.3} x={540} y={330} tam={48}>✂ OTRA OPERACIÓN (SEGÚN UN EXAGENTE)</Chip>
    <Chip en={M.años - 0.1} x={540} y={330} fondo={ORO} color="#111" tam={60}>1964 → 1967</Chip>
    <Texto en={M.plata - 0.1} top={460} tam={120}>
      <span style={{ color: ORO }}>≈ 20 MILLONES</span>
      <br />
      <Caja>DE DÓLARES</Caja>
      <div style={{ fontFamily: MANO, fontSize: 60, color: "#ffe2b0", textShadow: contorno(2), marginTop: 8 }}>(según un exagente, no hay cifra oficial)</div>
    </Texto>
    <Fundido />
  </AbsoluteFill>
);

const Mision: React.FC = () => {
  const at = useAt();
  const fase = useFase(0.35);
  const t = useAbs() / FPS;
  const sale = t > M.soltaron;
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.mision.inicio, 1.0, 540, 1100], [M.camioneta - 0.2, 1.0, 540, 1100], [M.soltaron + 0.4, 1.35, 380, 1450]]}>
        <rect x={0} y={0} width={1080} height={1920} fill="#3b3150" />
        <rect x={0} y={700} width={1080} height={600} fill="#5a4060" opacity={0.6} />
        <Embajada x={760} y={1180} k={0.55} tono="#8f8478" />
        <Arbol x={120} y={1260} k={1.0} color="#1c2e22" />
        <Arbol x={960} y={1280} k={0.9} color="#1c2e22" />
        <rect x={0} y={1260} width={1080} height={300} fill="#2c4a2c" />
        <Banco x={760} y={1400} k={0.8} />
        <Persona x={700} y={1420} k={0.62} sentado espejo sombrero="fedora" saco="#4a4038" brazo="señala" />
        <Persona x={840} y={1420} k={0.62} sentado sombrero="fedora" saco="#2c3a4a" />
        <rect x={0} y={1560} width={1080} height={360} fill="#22252b" />
        <Camioneta x={330} y={1760} k={1.0} puerta={at(M.camioneta, 0.8)} />
        {sale && <Gato x={interpolate(t, [M.soltaron, ESC.taxi.inicio], [380, 700], clamp)} y={1790} k={0.55} fase={fase} />}
      </Dibujo>
      <Texto en={ESC.mision.inicio + 0.2} hasta={M.parque - 0.3} top={420} tam={118}>
        LA PRIMERA
        <br />
        <Caja>MISIÓN</Caja>
      </Texto>
      <Chip en={M.parque - 0.1} hasta={M.camioneta - 0.3} x={540} y={330} fondo={ORO} color="#111" tam={54}>📍 WASHINGTON</Chip>
      <Chip en={M.embajada - 0.1} hasta={M.camioneta - 0.3} x={540} y={450} tam={48}>CERCA DE LA EMBAJADA SOVIÉTICA</Chip>
      <Chip en={M.banco - 0.1} hasta={M.camioneta - 0.3} x={540} y={560} fondo={MAGENTA} tam={48}>🎯 2 HOMBRES EN UN BANCO</Chip>
      <Sello en={M.soltaron} texto="¡SUÉLTENLO!" x={540} y={460} rot={-6} tam={100} color={ORO} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Taxi: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const t = abs / FPS;
  const fase = useFase(0.4);
  const llega = interpolate(t, [ESC.taxi.inicio, M.taxi], [0.25, 1.25], { ...clamp, easing: Easing.in(Easing.cubic) });
  const negro = at(M.taxi + 0.15, 0.25);
  const congela = t > M.taxi - 0.9;
  return (
    <AbsoluteFill>
      <Dibujo zoom={[1.0, 1.0]}>
        <CalleNoche luces={0.6} />
        <TaxiFrente x={540} y={1240 + llega * 360} k={llega} faros={1} />
        <Gato x={congela ? 600 : interpolate(t, [ESC.taxi.inicio, M.taxi - 0.9], [260, 600], clamp)} y={1500} k={0.9} fase={congela ? 0 : fase} congelado={congela} brillo={congela ? 1 : 0} />
      </Dibujo>
      <AbsoluteFill style={{ background: "#fffbe6", opacity: interpolate(abs, [s(M.taxi - 0.3), s(M.taxi), s(M.taxi + 0.2)], [0, 0.9, 0], clamp) }} />
      <AbsoluteFill style={{ background: "#000", opacity: 0.96 * negro }} />
      <Texto en={M.fin - 0.05} top={700} tam={120}>
        FIN DE
        <br />
        LA <Caja>MISIÓN</Caja>
      </Texto>
      <Sello en={ESC.taxi.inicio + ESC.taxi.duracion - 0.9} texto="¿FIN?" x={540} y={1100} rot={-8} tam={110} color={NARANJA} />
    </AbsoluteFill>
  );
};

const Dudas: React.FC = () => (
  <AbsoluteFill>
    <Dibujo zoom={[1.0, 1.1]} oy={1100}>
      <Estudio />
      <rect x={300} y={1000} width={480} height={420} rx={60} fill="#5a2a1a" />
      <Persona x={560} y={1500} k={1.15} sentado sombrero="nada" pelo="#9a9a9a" lentes saco="#4a4a50" brazo="cabeza" />
      <rect x={220} y={1440} width={600} height={80} rx={30} fill="#5a2a1a" />
      <g transform="translate(250, 1300)">
        <rect x={-6} y={0} width={12} height={240} fill="#222" />
        <rect x={-30} y={-80} width={60} height={90} rx={30} fill="#888" stroke="#333" strokeWidth={6} />
      </g>
    </Dibujo>
    <Ficha en={M.marchetti - 0.1} lineas={["DECLARACIÓN", "VICTOR MARCHETTI", "EXAGENTE DE LA CIA:", "\"LO ATROPELLÓ", "UN TAXI\""]} x={170} y={340} ancho={740} rot={-2} tam={50} />
    <Sello en={M.no36} texto="DUDOSO" x={560} y={760} rot={-10} tam={110} color={NARANJA} />
    <Fundido entrada={14} />
  </AbsoluteFill>
);

const Otra: React.FC = () => {
  const at = useAt();
  const tacha = at(M.feliz, 0.5);
  const t = useAbs() / FPS;
  return (
    <AbsoluteFill>
      <Dibujo zoom={[1.0, 1.12]} ox={540} oy={1060}>
        <VentanaSol />
        <Gato x={480} y={1090} k={1.05} pose="dormido" />
        {t > M.feliz && <text x={700} y={900} fontFamily="'Reel Anton'" fontSize={80} fill="#5a3a24" opacity={0.7}>z z</text>}
      </Dibujo>
      <Chip en={M.exjefe - 0.1} x={540} y={330} tam={50} fondo="rgba(10,12,18,.85)">
        <span style={{ position: "relative" }}>
          VERSIÓN 1: EL TAXI ⚠
          <span style={{ position: "absolute", left: -6, right: -6, top: "48%", height: 8, background: SANGRE, transform: `scaleX(${tacha})`, transformOrigin: "0 50%" }} />
        </span>
      </Chip>
      <Chip en={M.sacaron - 0.1} x={540} y={450} fondo={VERDE} color="#06210f" tam={50}>VERSIÓN 2: LE SACARON TODO</Chip>
      <Texto en={M.feliz - 0.4} hasta={M.lastimado - 0.4} top={600} tam={112}>
        Y VIVIÓ
        <br />
        <Caja>FELIZ</Caja>
      </Texto>
      <Chip en={M.lastimado - 0.3} x={540} y={600} fondo={ORO} color="#111" tam={50}>LA CIA HOY: "NO SALIÓ LASTIMADO"</Chip>
      <Sello en={M.broma} texto="¿UNA BROMA?" x={540} y={800} rot={-6} tam={100} color={MAGENTA} />
      <Fundido />
    </AbsoluteFill>
  );
};

/** Barras negras de censura que tapan renglones uno por uno. */
const Censura: React.FC<{ en: number }> = ({ en }) => {
  const abs = useAbs();
  const filas = [0, 1, 2, 3];
  return (
    <>
      {filas.map((k) => {
        const p = interpolate(abs, [s(en + k * 0.25), s(en + k * 0.25) + 5], [0, 1], clamp);
        if (p <= 0) return null;
        const ancho = 380 + Math.round(random(`c${k}`) * 420);
        return <div key={k} style={{ position: "absolute", left: 120 + random(`l${k}`) * 60, top: 950 + k * 62, width: ancho * p, height: 40, background: "#0b0b0b", boxShadow: "0 0 0 2px rgba(255,255,255,.08)" }} />;
      })}
    </>
  );
};

const Papel: React.FC = () => (
  <AbsoluteFill>
    <Dibujo zoom={[1.0, 1.08]}>
      <Escritorio />
    </Dibujo>
    <Sello en={M.papel - 0.1} hasta={M.entrenar - 0.3} texto="TOP SECRET · 1967" x={540} y={420} rot={-7} tam={86} color={SANGRE} />
    <Chip en={M.después - 0.2} hasta={M.entrenar - 0.3} x={540} y={560} tam={48}>SE CONOCIÓ EN 2001</Chip>
    <Censura en={M.papel} />
    <Ficha en={M.entrenar - 0.2} lineas={["CIA · MARZO DE 1967", "LOS GATOS SE PUEDEN", "ENTRENAR PARA IR", "DISTANCIAS CORTAS...", "PERO NO SERÍA", "PRÁCTICO."]} x={150} y={340} ancho={780} rot={-2} tam={52} />
    <Sello en={M.cerró} texto="CERRADO" x={560} y={940} rot={-10} tam={120} color={SANGRE} />
    <Fundido />
  </AbsoluteFill>
);

const Final: React.FC = () => {
  const at = useAt();
  const t = useAbs() / FPS;
  const fase = useFase(0.35);
  const cara = t > M.próxima - 0.3;
  const pupila = at(M.fijo - 0.2, 0.8);
  const oreja = interpolate(t, [M.probablemente + 0.2, M.probablemente + 0.35, M.probablemente + 0.5, M.probablemente + 0.65], [0, 1, 0, 1], clamp);
  return (
    <AbsoluteFill>
      {!cara && (
        <Dibujo zoom={[1.0, 1.1]} oy={1200}>
          <CalleNoche />
          <Gato x={interpolate(t, [ESC.final.inicio, M.próxima], [300, 640], clamp)} y={1240} k={1.25} fase={fase} cola={0.2} />
        </Dibujo>
      )}
      {cara && (
        <Dibujo zoom={[1.0, 1.25]} oy={850}>
          <rect x={0} y={0} width={1080} height={1920} fill="#0b111d" />
          <CaraGato cx={540} cy={900} k={1.0} pupila={0.25 + 0.7 * pupila} parpadeo={Math.abs(t - (M.tranquilo + 0.8)) < 0.1 ? 1 : 0} oreja={oreja} brillo={at(M.probablemente, 0.4)} />
        </Dibujo>
      )}
      <Texto en={M.ungato - 0.5} hasta={M.próxima - 0.3} top={420} tam={118}>
        SOLO UN
        <br />
        <Caja>GATO</Caja>
      </Texto>
      <Texto en={M.tranquilo - 0.05} hasta={M.probablemente - 0.2} top={360} tam={110}>
        NO TE ESTÁ
        <br />
        <Caja>ESPIANDO</Caja>
      </Texto>
      <Texto en={M.probablemente + 0.1} hasta={lt.finVoz + 0.3} top={360} tam={130}>
        <Caja>¿O SÍ?</Caja>
      </Texto>
      <Anillo en={M.probablemente + 0.3} hasta={lt.finVoz + 0.4} x={850} y={575} r={80} />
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
        <div style={{ fontSize: 62, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>¿QUÉ VERSIÓN CREÉS?</div>
        <div style={{ fontSize: 118, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          ¿EL TAXI O
          <br />
          <Caja>LA VIDA FELIZ?</Caja>
        </div>
        <div style={{ fontSize: 58, marginTop: 40, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>COMENTÁ LO QUE PENSÁS ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const CAPITULOS: Record<string, string> = {
  gancho: "CIA · AÑOS 60", guerra: "LA GUERRA FRÍA", cia: "LA GUERRA FRÍA", idea: "LA IDEA",
  paso1: "CÓMO SE ARMA UN GATO ESPÍA", paso2: "CÓMO SE ARMA UN GATO ESPÍA", paso3: "CÓMO SE ARMA UN GATO ESPÍA", plata: "CÓMO SE ARMA UN GATO ESPÍA",
  mision: "LA PRIMERA MISIÓN", taxi: "LA PRIMERA MISIÓN", dudas: "¿PASÓ DE VERDAD?", otra: "¿PASÓ DE VERDAD?", papel: "LO QUE SÍ ES SEGURO", final: "ACOUSTIC KITTY",
};
type Pastilla = [string, string, string];
const OK: Pastilla = ["✓ COMPROBADO", VERDE, "#06210f"];
const DUDOSO: Pastilla = ["⚠ DUDOSO", NARANJA, "#111"];
const CERTEZA: Record<string, Pastilla | undefined> = {
  guerra: OK, cia: OK, idea: OK, paso1: OK, paso2: OK, paso3: OK, plata: DUDOSO, mision: ["⚠ LO CONTÓ UN SOLO EXAGENTE", ORO, "#111"], taxi: DUDOSO, dudas: DUDOSO,
  otra: ["? LA OTRA VERSIÓN", "#7de3ff", "#04212b"], papel: OK,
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
  gancho: Gancho, guerra: Guerra, cia: Cia, idea: Idea, paso1: Paso1, paso2: Paso2, paso3: Paso3, plata: Plata, mision: Mision, taxi: Taxi,
  dudas: Dudas, otra: Otra, papel: Papel, final: Final,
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
        <rect x={0} y={0} width={1080} height={1920} fill="#0b111d" />
        <CaraGato cx={540} cy={1180} k={1.05} pupila={0.85} brillo={0.6} />
        <g transform="translate(805, 880)">
          <circle r={70} fill="none" stroke={MAGENTA} strokeWidth={12} />
        </g>
      </Lienzo>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 900, background: "linear-gradient(180deg, rgba(0,0,0,.8), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 500, background: "linear-gradient(0deg, rgba(0,0,0,.75), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, top: 60, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 72, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2 }}>HISTORIA REAL</div>
      </div>
      <div style={{ position: "absolute", left: 30, top: 210, width: 1020, textAlign: "center", fontFamily: TITULO, color: "white", lineHeight: 1.22 }}>
        <div style={{ fontSize: 112, textShadow: contorno(6) }}>LA CIA CONVIRTIÓ</div>
        <div style={{ fontSize: 112, textShadow: contorno(6) }}>A UN GATO EN</div>
        <div style={{ fontSize: 150, marginTop: 10 }}><Caja>ESPÍA</Caja></div>
        <div style={{ fontSize: 64, color: ORO, textShadow: contorno(4), marginTop: 26 }}>ACOUSTIC KITTY · AÑOS 60</div>
      </div>
      <Firma />
    </AbsoluteFill>
  );
};
