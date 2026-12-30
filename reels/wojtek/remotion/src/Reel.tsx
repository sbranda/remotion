/**
 * Reel de Wojtek (1942-1963), el oso que el ejército polaco anotó como soldado para poder subirlo a un barco.
 * Todas las escenas están dibujadas en SVG (src/dibujos.tsx). Estilo "Misterio" con la etiqueta magenta HISTORIA REAL,
 * subtítulos con la palabra en caja magenta, traducción al inglés debajo y "@sebranda" abajo al centro.
 * El número 253 se planta en el gancho y vuelve en el cierre. La música va en su propia pista (public/audio/musica.wav).
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import lt from "./linea-de-tiempo.json";
import ingles from "./ingles.json";
import {
  Adentro, Barco, Bolsa, CabezaOso, Camion, Campo, Canon, Carpa, Cerveza, Chocolate, CuevaZoo, Desierto, Ducha, Escudo, Globo, Lata, Lluvia, Mar, Montana, Municiones, Navaja, Osito, Oso, OsoEchado, OsoLado,
  Persona, Reja, Valija,
} from "./dibujos";
import {
  Caja, Chip, Desfase, Firma, Fundido, Grano, Lienzo, Sello, MAGENTA, MAQUINA, ORO, TITULO, VERDE,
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
    <div style={{ position: "absolute", left: 30, top, width: 1020, textAlign: "center", fontFamily: TITULO, fontSize: tam, lineHeight: 1.34, color: "white", textShadow: contorno(6), opacity: Math.min(1, p * 2) * sale, transform: `scale(${1.6 - 0.6 * p})` }}>
      {children}
    </div>
  );
};

/** Dibujo a pantalla completa con un zoom lento hacia (ox, oy). `zoom` puede tener pasos [segundo absoluto, z, ox, oy]. */
const Dibujo: React.FC<{ children: React.ReactNode; zoom?: [number, number]; ox?: number; oy?: number; pasos?: [number, number, number, number][]; subir?: number }> = ({ children, zoom = [1, 1.06], ox = 540, oy = 900, pasos, subir = 200 }) => {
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
        <g transform={`translate(${tb.x}, ${tb.y}) translate(${cx}, ${cy}) scale(${sc}) translate(${-cx}, ${-cy})`}><g transform={`translate(0, ${-subir})`}>{children}</g></g>
      </Lienzo>
    </AbsoluteFill>
  );
};


// ---------------------------------------------------------------- piezas propias
const useT = () => useAbs() / FPS;

/** Fondo liso con un círculo de luz (para primeros planos). */
const FondoFoco: React.FC<{ color?: string }> = ({ color = "#1b1d2a" }) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill={color} />
    <circle cx={540} cy={1100} r={760} fill="url(#farol)" opacity={0.32} />
  </g>
);

/** Rayos que giran detrás de algo importante. */
const Rayos: React.FC<{ x: number; y: number; f: number; color?: string; o?: number }> = ({ x, y, f, color = ORO, o = 0.22 }) => (
  <g transform={`translate(${x}, ${y}) rotate(${f * 0.35})`} opacity={o}>
    {Array.from({ length: 14 }, (_, i) => <path key={i} d="M 0 0 L -110 -1500 L 110 -1500 Z" fill={color} transform={`rotate(${(i * 360) / 14})`} />)}
  </g>
);

// ---------------------------------------------------------------- escenas
type P = React.ComponentProps<typeof Persona>;
const PELOS = ["#5a3a22", "#2a1d16", "#a8743a", "#3a2a20"];
/** Soldado polaco con boina o casco. */
const Polaco: React.FC<{ i?: number } & Omit<P, "ropa">> = ({ i = 0, ...p }) => <Persona ropa="uniforme" sombrero="boina" pelo={PELOS[i % 4]} bigote={i % 3 === 1} {...p} />;
const abre = (f: number, cada = 95) => (f % cada < 5 ? 0 : 1);

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.disfraz2 - 0.6 ? "guerra" : t < M.nombre3 - 0.6 ? "cara" : t < M.llamaba4 - 0.5 ? "papel" : "viejo";
  const luz = at(M.oso1 - 0.1, 0.25);
  return (
    <AbsoluteFill>
      {etapa === "guerra" && (
        <Dibujo pasos={[[0, 1.12, 540, 1200], [M.vuelta1, 1.0, 540, 1200], [M.oso1 - 0.2, 1.06, 640, 1150], [M.oso1 + 0.2, 1.18, 700, 1120], [M.disfraz2, 1.24, 700, 1120]]}>
          <Montana y0={1420} f={f} fogonazos />
          <Canon x={90} y={1470} k={0.8} />
          <g style={{ filter: luz < 1 ? `brightness(${lerp(0.06, 1, luz)})` : undefined }}><Oso x={730} y={1640} k={1.22} casco gesto={t > M.oso1 + 0.5 ? "saluda" : "nada"} boca="sonrisa" ojos={abre(f)} mira={-1} chapita={luz >= 1} /></g>
          <Polaco x={300} y={1640} k={1.0} sombrero="casco" mira={t > M.vuelta1 ? 1.6 : 0} boca={t > M.oso1 ? "o" : "seria"} cejas={t > M.oso1 ? "pena" : "enojo"} gesto={t > M.oso1 ? "cabeza" : "nada"} />
        </Dibujo>
      )}
      {etapa === "cara" && (
        <Dibujo pasos={[[M.disfraz2 - 0.6, 1.0, 540, 1150], [M.nombre3 - 0.6, 1.14, 540, 1120]]}>
          <FondoFoco color="#3a4a30" /><Rayos x={540} y={1120} f={f} />
          <CabezaOso x={540} y={1130} k={2.9} casco ojos={abre(f, 60)} mira={Math.sin(f / 18)} oreja={Math.sin(f / 7) * 0.5} boca="sonrisa" />
        </Dibujo>
      )}
      {etapa === "papel" && (
        <Dibujo pasos={[[M.nombre3 - 0.6, 1.0, 540, 1130], [M["2533"] - 0.2, 1.0, 540, 1130], [M["2533"] + 0.4, 1.1, 560, 1400], [M.llamaba4 - 0.5, 1.14, 560, 1400]]}>
          <FondoFoco color="#4a3a2c" />
          <Libreta y={1150} n={at(M.nombre3 - 0.2, 0.4)} r={at(M.rango3 - 0.2, 0.4)} num={at(M["2533"] - 0.1, 0.4)} f={f} />
        </Dibujo>
      )}
      {etapa === "viejo" && (
        <Dibujo pasos={[[M.llamaba4 - 0.5, 1.0, 540, 1200], [M.escuchaba4 - 0.3, 1.05, 540, 1250], [ESC.cachorro.inicio, 1.24, 540, 1250]]}>
          <CuevaZoo hora="noche" />
          <OsoEchado x={540} y={1530} k={1.15} viejo f={f} ojos={t > M.escuchaba4 ? at(M.escuchaba4, 0.4) : 0} oreja={t > M.escuchaba4 ? Math.sin(f / 3) : 0} boca="seria" pena />
          <Reja y0={760} y1={1720} dx={40} />
        </Dibujo>
      )}
      <Texto en={-1} hasta={M.vuelta1 - 0.2} top={400} tam={112}>¿QUIÉN PELEA<br /><Caja>A TU LADO?</Caja></Texto>
      <Sello en={M.oso1} hasta={M.disfraz2 - 0.7} texto="¡UN OSO!" x={540} y={490} rot={-6} tam={150} color={ORO} />
      <Chip en={M.verdad2 - 0.2} hasta={M.nombre3 - 0.8} x={540} y={430} fondo={ORO} color="#111" tam={64}>🐻 100 % OSO</Chip>
      <Chip en={M.acordate3 - 0.1} hasta={M.llamaba4 - 0.6} x={540} y={300} fondo={ORO} color="#111" tam={62}>🧠 ACORDATE DEL 253</Chip>
      <Texto en={M.voz4 - 0.1} top={410} tam={108}>¿QUÉ <Caja>ESCUCHÓ?</Caja></Texto>
    </AbsoluteFill>
  );
};

/** Libreta militar de Wojtek (recreada). n, r y num van de 0 a 1 y revelan cada renglón. */
const Libreta: React.FC<{ y: number; n: number; r: number; num: number; f: number; rot?: number }> = ({ y, n, r, num, f, rot = -2 }) => (
  <g transform={`translate(540, ${y}) rotate(${rot})`} stroke="#2a1d16" strokeWidth={7} strokeLinejoin="round">
    <rect x={-440} y={-380} width={880} height={760} rx={18} fill="#000" stroke="none" opacity={0.35} transform="translate(16, 20)" />
    <rect x={-440} y={-380} width={880} height={760} rx={18} fill="#f3ead2" /><rect x={-440} y={-380} width={880} height={116} rx={18} fill="#8b1a1a" />
    <text textAnchor="middle" y={-298} fontFamily="'Reel Anton'" fontSize={70} fill="#fff" stroke="none" letterSpacing={4}>LIBRETA DE SOLDADO</text>
    <rect x={-400} y={-230} width={300} height={360} fill="#9fb59a" /><g transform="translate(-250, -20) scale(1.18)"><CabezaOso boina ojos={abre(f)} boca="seria" /></g><rect x={-400} y={-230} width={300} height={360} fill="none" />
    {([["NOMBRE", "WOJTEK", n, -150], ["RANGO", "SOLDADO RASO", r, 0]] as const).map(([a, b, p, yy]) => <g key={a} stroke="none"><text x={-60} y={yy - 40} fontFamily="'Reel Elite'" fontSize={40} fill="#8b1a1a">{a}</text><text x={-60} y={yy + 34} fontFamily="'Reel Anton'" fontSize={74} fill="#2a1d16">{b.slice(0, Math.round(b.length * p))}</text><rect x={-60} y={yy + 50} width={440} height={5} fill="#2a1d16" opacity={0.5} /></g>)}
    <text x={-400} y={210} fontFamily="'Reel Elite'" fontSize={44} fill="#8b1a1a" stroke="none">NÚMERO</text><rect x={-400} y={232} width={780} height={5} fill="#2a1d16" stroke="none" opacity={0.0} />
    {num > 0 && <text x={-60} y={300} textAnchor="start" fontFamily="'Reel Anton'" fontSize={200} fill="#c41e2e" stroke="none" letterSpacing={14} opacity={num} transform={`translate(0, ${(1 - num) * -60})`}>253</text>}
  </g>
);

const Cachorro: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.chico7 - 1.0 ? "viaje" : t < M.cuentan9 - 0.5 ? "bolsa" : t < M.chiquito10 - 0.9 ? "trueque" : t < M.wojtek11 - 0.9 ? "leche" : "nombre";
  const casa = at(M.casa6 - 0.5, 0.4);
  return (
    <AbsoluteFill>
      {etapa === "viaje" && (
        <Dibujo pasos={[[ESC.cachorro.inicio, 1.0, 540, 1200], [M.chico7 - 1.0, 1.1, 540, 1200]]}>
          <Desierto y0={1380} f={f} hora="tarde" solX={820} solY={940} />
          <Camion x={lerp(1250, 830, at(ESC.cachorro.inicio, 6))} y={1450} k={0.85} mira={-1} />
          {[0, 1, 2].map((i) => <Polaco key={i} i={i} x={lerp(620 + i * 230, 170 + i * 250, at(ESC.cachorro.inicio - 0.6, 6))} y={1610 + (i % 2) * 30} k={0.98} gesto={t < ESC.cachorro.inicio + 5 ? "corre" : "nada"} f={f * 0.45 + i * 5} boca={t > M.presos6 - 0.5 ? "triste" : "seria"} cejas="pena" espejo />)}
          {casa > 0 && <g transform={`translate(420, 850) scale(${casa})`} stroke="#2a1d16" strokeWidth={6}><circle cx={-20} cy={190} r={14} fill="#fff" /><circle cx={-5} cy={155} r={22} fill="#fff" /><ellipse rx={230} ry={128} fill="#fff" /><path d="M -80 70 L -80 -10 L 0 -80 L 80 -10 L 80 70 Z" fill="#e8c890" /><path d="M -100 0 L 0 -90 L 100 0" fill="none" strokeWidth={14} stroke="#a8322f" /><rect x={-20} y={10} width={40} height={60} fill="#7a4a28" /></g>}
        </Dibujo>
      )}
      {etapa === "bolsa" && (
        <Dibujo pasos={[[M.chico7 - 1.0, 1.0, 540, 1200], [M.movía7, 1.08, 560, 1300], [M.osito8 - 0.3, 1.08, 560, 1300], [M.osito8 + 0.2, 1.2, 600, 1290], [M.cuentan9 - 0.5, 1.26, 600, 1290]]}>
          <Desierto y0={1400} f={f} solX={200} solY={900} />
          <Polaco i={1} x={910} y={1600} k={1.0} mira={-1.4} boca={t > M.osito8 ? "o" : "seria"} cejas={t > M.osito8 ? "feliz" : "normal"} />
          <Persona x={250} y={1610} k={0.84} ropa="remera" color="#c89a5a" pelo="#1a1210" piel="#c08860" gesto="señala" mira={1.4} boca={t > M.cazadores8 ? "triste" : "sonrisa"} cejas="pena" />
          <Bolsa x={590} y={1610} k={1.15} f={f} abre={at(M.osito8 - 0.4, 0.5)} />
        </Dibujo>
      )}
      {etapa === "trueque" && (
        <Dibujo pasos={[[M.cuentan9 - 0.5, 1.0, 540, 1200], [M.chiquito10 - 0.9, 1.06, 540, 1200]]}>
          <FondoFoco color="#5a4030" />
          <Osito x={800} y={1440} k={1.35} ojos={abre(f)} mira={-1} oreja={Math.sin(f / 8) * 0.5} />
          <path d="M 440 1190 L 560 1190 M 530 1160 L 566 1190 L 530 1220 M 560 1270 L 440 1270 M 470 1240 L 434 1270 L 470 1300" stroke={ORO} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Chocolate x={230} y={940} k={1.0 * at(M.chocolate9 - 0.2, 0.3)} /><Navaja x={210} y={1190} k={0.95 * at(M.navaja9 - 0.2, 0.3)} /><Lata x={240} y={1390} k={0.95 * at(M.lata9 - 0.2, 0.3)} />
        </Dibujo>
      )}
      {etapa === "leche" && (
        <Dibujo pasos={[[M.chiquito10 - 0.9, 1.0, 540, 1200], [M.leche10, 1.1, 520, 1250], [M.wojtek11 - 0.9, 1.22, 480, 1270]]}>
          <Adentro f={f} />
          <Polaco i={2} x={850} y={1660} k={1.12} mira={-1.4} boca="sonrisa" cejas="feliz" />
          <Osito x={400} y={1500} k={1.6} toma={t > M.leche10 - 0.4} ojos={t > M.leche10 ? 0 : abre(f)} boca={t > M.leche10 - 0.4 ? "o" : "triste"} pena={t < M.leche10} oreja={Math.sin(f / 5) * 0.6} />
        </Dibujo>
      )}
      {etapa === "nombre" && (
        <Dibujo pasos={[[M.wojtek11 - 0.9, 1.0, 540, 1200], [ESC.tropa.inicio, 1.12, 540, 1200]]}>
          <FondoFoco color="#2f4a5a" /><Rayos x={540} y={1230} f={f} />
          <Osito x={540} y={1560} k={2.0} ojos={abre(f)} oreja={Math.sin(f / 6)} boca="sonrisa" rot={Math.sin(f / 9) * 3} />
        </Dibujo>
      )}
      <Chip en={M["19425"] - 0.1} hasta={M.presos6 - 0.8} x={540} y={430} fondo={ORO} color="#111" tam={62}>📅 1942 · 📍 IRÁN</Chip>
      <Chip en={M.movía7 - 0.2} hasta={M.osito8 - 0.4} x={540} y={430} tam={66}>👀 ¿QUÉ HAY AHÍ?</Chip>
      <Chip en={M.cazadores8 - 0.2} hasta={M.cuentan9 - 0.6} x={540} y={430} tam={60}>💔 HUÉRFANO</Chip>
      <Chip en={M.leche10 - 0.2} hasta={M.wojtek11 - 1.0} x={540} y={430} tam={60}>🍼 SU PRIMERA MAMADERA</Chip>
      <Sello en={M.wojtek11} texto="WOJTEK" x={540} y={480} rot={-4} tam={150} color={ORO} />
      <Chip en={M.guerrero11 - 0.2} x={540} y={600} tam={52}>SE DICE “VÓITEK” = GUERRERO FELIZ</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Tropa: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.dormía13 - 0.5 ? "crece" : t < M.jugaba13 - 0.3 ? "duerme" : t < M.saludo13 - 0.9 ? "lucha" : t < M.cerveza14 - 0.9 ? "venia" : t < M.cigarrillos14 - 0.5 ? "birra" : t < M.calor15 - 0.8 ? "pucho" : t < M.dicen16 - 0.6 ? "ducha" : "espia";
  const g = at(M.creció12 - 0.2, 2.2);
  return (
    <AbsoluteFill>
      {etapa === "crece" && (
        <Dibujo pasos={[[ESC.tropa.inicio, 1.0, 540, 1200], [M.dormía13 - 0.5, 1.06, 540, 1200]]}>
          <Desierto y0={1380} f={f} /><Carpa x={170} y={1420} k={0.8} /><Carpa x={960} y={1430} k={0.8} />
          <Polaco i={0} x={190} y={1620} k={1.0} mira={1} boca="sonrisa" cejas="feliz" /><Polaco i={1} x={890} y={1620} k={1.0} mira={-1} boca={g > 0.6 ? "o" : "sonrisa"} cejas="feliz" />
          {g < 0.35 ? <Osito x={540} y={1630} k={lerp(0.8, 1.5, g)} /> : <Oso x={540} y={1640} k={lerp(0.55, 1.2, g)} chapita={false} boina={t > M.creía12} ojos={abre(f)} />}
        </Dibujo>
      )}
      {etapa === "duerme" && (
        <Dibujo pasos={[[M.dormía13 - 0.5, 1.0, 540, 1250], [M.jugaba13 - 0.3, 1.1, 540, 1280]]}>
          <Adentro f={f} />
          <OsoEchado x={540} y={1530} k={1.15} f={f * 1.6} ojos={0} boca="sonrisa" />
          {[150, 940].map((x, i) => <g key={x} transform={`translate(${x}, 1590)`}><g transform={`rotate(${i ? 12 : -12}) translate(0, 340) `}><Polaco i={i} x={0} y={0} k={0.95} cerrados boca="sonrisa" /></g></g>)}
          <path d="M -100 1520 L 1200 1520 L 1200 2100 L -100 2100 Z" fill="#7a7f5a" stroke="#2a1d16" strokeWidth={6} />
          {[0, 1, 2].map((i) => { const q = (f / 60 + i / 3) % 1; return <text key={i} x={700 + q * 130} y={1240 - q * 260} fontFamily="'Reel Anton'" fontSize={60 + q * 70} fill="#fff" opacity={1 - q}>Z</text>; })}
        </Dibujo>
      )}
      {etapa === "lucha" && (
        <Dibujo pasos={[[M.jugaba13 - 0.3, 1.1, 540, 1200], [M.saludo13 - 0.9, 1.16, 540, 1200]]}>
          <Desierto y0={1390} f={f} hora="tarde" solX={540} />
          <g transform={`rotate(${Math.sin(f / 4) * 5}, 540, 1620)`}><Oso x={600} y={1630} k={1.12} gesto="abraza" boca="o" /><Polaco i={2} x={400} y={1620} k={1.0} gesto="cabeza" boca="sonrisa" cejas="feliz" mira={1} /></g>
          {Array.from({ length: 7 }, (_, i) => { const q = (f / 24 + i / 7) % 1; return <circle key={i} cx={300 + i * 80 + (i - 3) * q * 40} cy={1630 - q * 60} r={14 + q * 40} fill="#e0b77c" opacity={0.7 * (1 - q)} />; })}
        </Dibujo>
      )}
      {etapa === "venia" && (
        <Dibujo pasos={[[M.saludo13 - 0.9, 1.0, 540, 1200], [M.cerveza14 - 0.9, 1.1, 540, 1180]]}>
          <Desierto y0={1390} f={f} />
          <Polaco i={0} x={150} y={1620} k={1.0} gesto="venia" /><Polaco i={1} x={930} y={1620} k={1.0} gesto="venia" />
          <Oso x={540} y={1640} k={1.2} gesto={t > M.saludo13 - 0.3 ? "venia" : "nada"} boina boca="seria" ojos={abre(f)} />
        </Dibujo>
      )}
      {etapa === "birra" && (
        <Dibujo pasos={[[M.cerveza14 - 0.9, 1.0, 540, 1200], [M.cigarrillos14 - 0.5, 1.1, 560, 1180]]}>
          <Adentro f={f} />
          <Polaco i={1} x={190} y={1640} k={1.05} mira={1.4} boca="sonrisa" cejas="feliz" gesto="saluda" />
          <Oso x={620} y={1650} k={1.25} sentado ojos={0} boca="o" gesto="toma" rot={-8}><Cerveza x={14} y={-474} rot={-38} k={0.85} /></Oso>
        </Dibujo>
      )}
      {etapa === "pucho" && (
        <Dibujo pasos={[[M.cigarrillos14 - 0.5, 1.0, 540, 1150], [M.comía14 + 0.4, 1.12, 540, 1150], [M.calor15, 1.14, 540, 1150]]}>
          <FondoFoco color="#4a3a2c" />
          <CabezaOso x={540} y={1130} k={2.7} ojos={t > M.comía14 ? 0 : 1} mira={0} boca={t > M.comía14 ? (Math.floor(f / 5) % 2 ? "sonrisa" : "seria") : "o"} oreja={Math.sin(f / 5) * 0.6}>
            {t < M.comía14 && <g transform={`translate(${lerp(120, 0, at(M.cigarrillos14 - 0.2, 0.6))}, 64) rotate(8)`} stroke="#2a1d16" strokeWidth={3}><rect x={0} y={-9} width={86} height={18} fill="#fff" /><rect x={0} y={-9} width={24} height={18} fill="#e0a03a" /></g>}
          </CabezaOso>
        </Dibujo>
      )}
      {etapa === "ducha" && (
        <Dibujo pasos={[[M.calor15 - 0.8, 1.0, 540, 1150], [M.dicen16 - 0.6, 1.08, 540, 1150]]}>
          <Desierto y0={1420} f={f} calor={0.8} solX={900} solY={820} />
          <Ducha x={470} y={1600} k={0.95} f={f} agua={t > M.duchas15 - 0.3}><Oso x={0} y={-6} k={0.98} gesto={t > M.duchas15 - 0.3 ? "levanta" : "nada"} ojos={t > M.duchas15 ? 0 : 1} boca="sonrisa" /></Ducha>
          <Persona x={930} y={1650} k={0.98} color="#e8e2d0" pelo={PELOS[3]} mira={-1.4} gesto={t > M.agua15 - 0.6 ? "cabeza" : "nada"} boca={t > M.agua15 - 0.6 ? "enojada" : "seria"} cejas="enojo" />
        </Dibujo>
      )}
      {etapa === "espia" && (
        <Dibujo pasos={[[M.dicen16 - 0.6, 1.0, 540, 1150], [M.espía16, 1.0, 540, 1150], [M.rindió16, 1.1, 560, 1150], [ESC.barco.inicio, 1.12, 560, 1150]]}>
          <Desierto y0={1420} hora="noche" f={f} />
          <Ducha x={700} y={1600} k={0.95} f={f} agua={false}><Persona x={0} y={-6} k={1.0} ropa="remera" color="#5a4a6a" pelo="#1a1210" sombrero="bombin" piel="#c99a6a" gesto={t > M.espía16 ? "levanta" : "nada"} boca={t > M.espía16 ? "o" : "seria"} cejas={t > M.espía16 ? "pena" : "enojo"} mira={-1} /></Ducha>
          <Oso x={lerp(-160, 240, at(M.dicen16 - 0.2, 1.5))} y={1650} k={1.1} mira={1.5} boca={t > M.espía16 ? "o" : "seria"} gesto={t > M.espía16 ? "saluda" : "nada"} camina={t < M.dicen16 + 1.3 ? t * 2 : undefined} />
        </Dibujo>
      )}
      <Chip en={M.creció12 - 0.1} hasta={M.creía12 - 0.3} x={540} y={430} tam={60}>📏 CRECIÓ… BASTANTE</Chip>
      <Chip en={M.creía12} hasta={M.dormía13 - 0.6} x={540} y={430} fondo={ORO} color="#111" tam={60}>“SOY UNO MÁS”</Chip>
      <Chip en={M.dormía13 - 0.2} hasta={M.jugaba13 - 0.4} x={540} y={430} tam={60}>😴 DORMÍA CON ELLOS</Chip>
      <Chip en={M.jugaba13 - 0.1} hasta={M.saludo13 - 1.0} x={540} y={430} tam={60}>🤼 JUGABA A LA LUCHA</Chip>
      <Chip en={M.saludo13 - 0.3} hasta={M.cerveza14 - 1.0} x={540} y={430} fondo={ORO} color="#111" tam={64}>🫡 ¡PRESENTE!</Chip>
      <Sello en={M.comía14} hasta={M.calor15 - 0.9} texto="¡ÑAM!" x={540} y={490} rot={-8} tam={140} color={ORO} />
      <Chip en={M.agua15 - 0.2} hasta={M.dicen16 - 0.7} x={540} y={430} tam={60}>🚿 ADIÓS AL AGUA</Chip>
      <Sello en={M.rindió16} texto="¡ME RINDO!" x={540} y={490} rot={-5} tam={120} color={ORO} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Barcos: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.regla18 - 1.4 ? "orden" : t < M.dejarlo19 - 0.4 ? "cartel" : "idea";
  const foco = at(M.idea19 - 0.1, 0.3);
  return (
    <AbsoluteFill>
      {etapa === "orden" && (
        <Dibujo pasos={[[ESC.barco.inicio, 1.0, 540, 1200], [M.regla18 - 1.4, 1.1, 540, 1250]]}>
          <Mar y={1330} f={f} /><Barco x={560} y={1400} k={1.05} f={f} />
          <rect x={-600} y={1540} width={2280} height={900} fill="#8a7a64" stroke="#2a1d16" strokeWidth={6} />
          {[0, 1, 2, 3].map((i) => <Polaco key={i} i={i} x={130 + i * 130} y={1700 + (i % 2) * 20} k={0.72} gesto="corre" f={f * 0.6 + i * 6} sombrero="casco" />)}
          <OsoLado x={800} y={1720} k={0.7} f={f} />
        </Dibujo>
      )}
      {etapa === "cartel" && (
        <Dibujo pasos={[[M.regla18 - 1.4, 1.0, 540, 1200], [M.permiten18, 1.0, 540, 1200], [M.dejarlo19 - 0.4, 1.12, 540, 1200]]}>
          <Mar y={1330} f={f} /><rect x={-600} y={1500} width={2280} height={900} fill="#8a7a64" stroke="#2a1d16" strokeWidth={6} />
          <g transform="translate(330, 1090)" stroke="#2a1d16" strokeWidth={8}><rect x={-14} y={200} width={28} height={360} fill="#7a4a28" /><rect x={-240} y={-250} width={480} height={470} rx={18} fill="#f7f3e8" /><CabezaOso y={-60} k={1.05} boca="seria" /><circle cy={-60} r={158} fill="none" stroke="#d7263d" strokeWidth={28} opacity={at(M.permiten18 - 0.3, 0.3)} /><path d="M -110 -170 L 110 50" stroke="#d7263d" strokeWidth={28} opacity={at(M.permiten18 - 0.3, 0.3)} /><text textAnchor="middle" y={188} fontFamily="'Reel Anton'" fontSize={72} fill="#b01c2e" stroke="none">SIN ANIMALES</text></g>
          <Oso x={800} y={1650} k={1.05} boca="triste" pena mira={-1.5} ojos={abre(f)} />
        </Dibujo>
      )}
      {etapa === "idea" && (
        <Dibujo pasos={[[M.dejarlo19 - 0.4, 1.0, 540, 1200], [M.idea19, 1.0, 540, 1200], [ESC.papeles.inicio, 1.12, 540, 1180]]}>
          <Adentro f={f} />
          <Oso x={540} y={1640} k={1.05} sentado boca={foco > 0.5 ? "sonrisa" : "triste"} pena={foco < 0.5} ojos={abre(f)} />
          <Polaco i={0} x={180} y={1640} k={1.05} mira={1.2} gesto={foco > 0.5 ? "levanta" : t < M.idea19 - 0.8 ? "cabeza" : "nada"} boca={foco > 0.5 ? "sonrisa" : "triste"} cejas={foco > 0.5 ? "feliz" : "pena"} /><Polaco i={1} x={900} y={1640} k={1.05} mira={-1.2} gesto={t > M.sea19 - 0.3 ? "levanta" : "nada"} boca={foco > 0.5 ? "sonrisa" : "triste"} cejas={foco > 0.5 ? "feliz" : "enojo"} />
        </Dibujo>
      )}
      <Chip en={M["194417"] - 0.1} hasta={M.barco17 - 0.3} x={540} y={430} fondo={ORO} color="#111" tam={62}>📅 1944 · RUMBO A ITALIA 🇮🇹</Chip>
      <Chip en={M.barco17 - 0.1} hasta={M.regla18 - 1.5} x={540} y={430} tam={62}>🚢 TODOS AL BARCO</Chip>
      <Sello en={M.ni19} hasta={M.idea19 - 0.6} texto="¡NI LOCOS!" x={540} y={490} rot={-5} tam={130} color="#ff5a6a" />
      <Chip en={M.idea19 - 0.1} hasta={M.sea19 - 0.4} x={540} y={420} fondo={ORO} color="#111" tam={66}>💡 UNA IDEA…</Chip>
      <Texto en={M.sea19 - 0.1} top={400} tam={118}>¡QUE SEA<br /><Caja>SOLDADO!</Caja></Texto>
      <Fundido />
    </AbsoluteFill>
  );
};

const NOMBRES = ["NOMBRE", "NÚMERO", "RANGO"];
/** Barra de los 3 pasos. */
const BarraPasos: React.FC<{ n: number; en: number }> = ({ n, en }) => {
  const at = useAt();
  return (
    <div style={{ position: "absolute", left: 40, top: 330, width: 1000, display: "flex", gap: 12, opacity: at(en, 0.4) }}>
      {NOMBRES.map((nom, i) => (
        <div key={nom} style={{ flex: 1, textAlign: "center", whiteSpace: "nowrap", fontFamily: TITULO, fontSize: 46, color: i + 1 <= n ? "#111" : "rgba(255,255,255,.6)", background: i + 1 < n ? "#f1ead8" : i + 1 === n ? ORO : "rgba(0,0,0,.55)", borderRadius: 14, padding: "8px 0 4px", boxShadow: i + 1 === n ? "0 0 0 4px #000" : undefined }}>
          {i + 1}. {nom}
        </div>
      ))}
    </div>
  );
};

const Papeles: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const n = t < M.uno20 - 0.2 ? 0 : t < M.dos21 - 0.3 ? 1 : t < M.tres22 - 0.3 ? 2 : 3;
  const e = Math.max(at(M.escalón22 - 0.8, 0.6), 0);
  const etapa = t < M.uno20 - 0.3 ? "mesa" : t < M.escalón22 - 0.9 ? "hoja" : t < M.papeles23 - 0.9 ? "escalera" : "sube";
  const sub = at(M.oso23 - 0.4, 2.6);
  return (
    <AbsoluteFill>
      {etapa === "mesa" && (
        <Dibujo pasos={[[ESC.papeles.inicio, 1.0, 540, 1200], [M.uno20, 1.1, 560, 1200]]}>
          <Adentro f={f} />
          <Oso x={730} y={1660} k={1.1} sentado boca="sonrisa" mira={-1} ojos={abre(f)} />
          <Persona x={270} y={1650} k={1.05} ropa="uniforme" sombrero="gorra" bigote mira={1.4} boca="seria" gesto="sostiene" />
          <rect x={-100} y={1450} width={700} height={36} rx={6} fill="#a8703c" stroke="#2a1d16" strokeWidth={6} /><rect x={-100} y={1486} width={660} height={400} fill="#7a4a28" stroke="#2a1d16" strokeWidth={6} />
          <path d="M 300 1448 L 330 1420 L 480 1420 L 460 1448 Z" fill="#fff" stroke="#2a1d16" strokeWidth={5} />
        </Dibujo>
      )}
      {etapa === "hoja" && (
        <Dibujo pasos={[[M.uno20 - 0.3, 1.0, 540, 1150], [M.dos21 - 0.2, 1.05, 540, 1050], [M["25321"], 1.12, 540, 1330], [M.tres22 - 0.4, 1.12, 540, 1330], [M.tres22 + 0.2, 1.06, 600, 1130]]}>
          <FondoFoco color="#4a3a2c" />
          <Libreta y={1150} f={f} rot={0} n={at(M.wojtek20 - 0.3, 0.5)} num={at(M["25321"] - 0.1, 0.35)} r={at(M.soldado22 - 0.3, 0.6)} />
        </Dibujo>
      )}
      {etapa === "escalera" && (
        <Dibujo pasos={[[M.escalón22 - 0.9, 1.0, 540, 1200], [M.papeles23 - 0.9, 1.06, 540, 1200]]}>
          <FondoFoco color="#2f4a5a" />
          {["SOLDADO", "CABO", "SARGENTO", "CAPITÁN", "GENERAL"].map((g, i) => <g key={g}><rect x={40 + i * 200} y={1400 - i * 130} width={1100} height={900} fill={i ? "#7f8d95" : ORO} stroke="#2a1d16" strokeWidth={7} /><text x={58 + i * 200} y={1460 - i * 130} fontFamily="'Reel Anton'" fontSize={44} fill="#2a1d16">{g}</text></g>)}
          <Oso x={140} y={1404} k={0.62} boina gesto={e > 0.8 ? "venia" : "nada"} boca="sonrisa" chapita />
        </Dibujo>
      )}
      {etapa === "sube" && (
        <Dibujo pasos={[[M.papeles23 - 0.9, 1.0, 540, 1200], [ESC.batalla.inicio, 1.08, 560, 1180]]}>
          <Mar y={1360} f={f} /><Barco x={760} y={1420} k={1.25} f={0} />
          <rect x={-600} y={1580} width={1000} height={900} fill="#8a7a64" stroke="#2a1d16" strokeWidth={6} /><path d="M 180 1590 L 640 1240" stroke="#2a1d16" strokeWidth={46} /><path d="M 180 1590 L 640 1240" stroke="#a8703c" strokeWidth={34} />
          <Polaco i={0} x={70} y={1640} k={0.8} gesto="venia" boca="sonrisa" />
          <Oso x={lerp(200, 640, sub)} y={lerp(1580, 1236, sub)} k={0.68} boina chapita camina={sub > 0 && sub < 1 ? t * 1.8 : undefined} gesto={sub >= 0.98 ? "venia" : "nada"} />
        </Dibujo>
      )}
      <BarraPasos n={n} en={M.uno20 - 0.3} />
      <Texto en={M.anotaron20 - 0.1} hasta={M.uno20 - 0.4} top={410} tam={104}><Caja>3 PASOS</Caja> Y LISTO</Texto>
      <Sello en={M.subió23} texto="A BORDO" x={300} y={560} rot={-7} tam={120} color={ORO} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Batalla: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.cañones25 - 0.5 ? "monte" : t < M.cuentan26 - 0.5 ? "canon" : "carga";
  const parado = t > M.paró26 - 0.3, carga = t > M.cargar26 - 0.2;
  return (
    <AbsoluteFill>
      {etapa === "monte" && (
        <Dibujo pasos={[[ESC.batalla.inicio, 1.25, 660, 900], [M.monte24 + 0.8, 1.0, 540, 1150], [M.alemanes25 + 0.6, 1.16, 660, 950], [M.polacos25 - 0.3, 1.16, 660, 950], [M.polacos25 + 0.4, 1.12, 440, 1500], [M.cañones25 - 0.5, 1.12, 440, 1500]]}>
          <Montana y0={1420} f={f} fogonazos />
          {[430, 590, 750, 890].map((x, i) => <Persona key={x} x={x} y={890 + (i % 2) * 14} k={0.26} ropa="uniforme" color="#6a7078" sombrero="casco" cejas="enojo" />)}
          {[150, 320, 490, 660, 830].map((x, i) => <Polaco key={x} i={i} x={x} y={1560 + (i % 2) * 40} k={0.52} sombrero="casco" />)}
        </Dibujo>
      )}
      {etapa === "canon" && (
        <Dibujo pasos={[[M.cañones25 - 0.5, 1.0, 540, 1200], [M.cuentan26 - 0.5, 1.1, 540, 1250]]}>
          <Montana y0={1420} f={f} fogonazos />
          <Canon x={820} y={1560} k={1.35} />
          {[0, 1, 2].map((i) => { const x = ((t * 190 + i * 330) % 1000) - 180; return <g key={i}><Polaco i={i} x={x} y={1640} k={0.95} sombrero="casco" gesto="sostiene" boca="o" cejas="pena" /><Municiones x={x} y={1350} k={0.62} /></g>; })}
        </Dibujo>
      )}
      {etapa === "carga" && (
        <Dibujo pasos={[[M.cuentan26 - 0.5, 1.0, 540, 1200], [M.paró26, 1.0, 540, 1200], [M.cargar26 + 0.4, 1.03, 520, 1330], [ESC.duda.inicio, 1.08, 540, 1330]]}>
          <Montana y0={1420} f={f} fogonazos />
          <Polaco i={0} x={930} y={1620} k={0.95} sombrero="casco" gesto={carga ? "cabeza" : "sostiene"} boca="o" cejas="pena" mira={-1.3} />{!carga && <Municiones x={930} y={1330} k={0.62} />}
          {!parado ? <OsoLado x={400} y={1640} k={1.05} f={f} /> : <Oso x={lerp(430, 540, at(M.cargar26, 2))} y={1640} k={1.2} casco chapita={!carga} gesto={carga ? "sostiene" : "nada"} camina={carga ? t * 1.5 : undefined} boca={carga ? "seria" : "o"}>{carga && <Municiones x={0} y={-292} k={0.86} />}</Oso>}
        </Dibujo>
      )}
      <Sello en={M.monte24} hasta={M.alemanes25 - 0.5} texto="MONTE CASSINO" x={540} y={490} rot={-4} tam={116} color={ORO} />
      <Chip en={M.alemanes25 - 0.1} hasta={M.polacos25 - 0.4} x={540} y={430} tam={60}>⬆ ALEMANES, ARRIBA</Chip>
      <Chip en={M.polacos25 - 0.1} hasta={M.cañones25 - 0.6} x={540} y={430} tam={60}>⬇ POLACOS, ABAJO</Chip>
      <Chip en={M.municiones25 - 0.6} hasta={M.cuentan26 - 0.6} x={540} y={430} fondo={ORO} color="#111" tam={60}>📦 UNOS 45 KILOS CADA UNA</Chip>
      <Texto en={M.cargar26} top={410} tam={108}>¡EL OSO <Caja>AYUDA!</Caja></Texto>
      <Fundido />
    </AbsoluteFill>
  );
};

const Duda: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.británico28 - 0.7 ? "pregunta" : t < M.seguro29 - 0.9 ? "tres" : "escudo";
  const voces: [number, number, string[], number, string][] = [[M.británico28, 200, ["¡Yo lo vi!"], 0, "#7a6a48"], [M.cuidadores28, 540, ["¡Estaban", "vacías!"], 1, "#6a7046"], [M.otro28, 880, ["¡Fue una", "broma!"], 2, "#6a7046"]];
  return (
    <AbsoluteFill>
      {etapa === "pregunta" && (
        <Dibujo pasos={[[ESC.duda.inicio, 1.0, 540, 1200], [M.británico28 - 0.7, 1.08, 540, 1400]]}>
          <FondoFoco color="#26304a" />
          <Oso x={540} y={1650} k={1.0} casco gesto="sostiene" boca="seria" mira={Math.sin(f / 10) * 1.6} oreja={Math.sin(f / 6)}><Municiones x={0} y={-292} k={0.86} /></Oso>
          {[[170, 1000, -14], [910, 960, 12], [210, 1330, 8], [880, 1300, -10]].map(([x, y, r], i) => <text key={i} x={x} y={y + Math.sin(f / 10 + i) * 14} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={210} fill={ORO} opacity={0.85 * at(M.pasó27 + i * 0.15, 0.3)} transform={`rotate(${r}, ${x}, ${y})`}>?</text>)}
        </Dibujo>
      )}
      {etapa === "tres" && (
        <Dibujo pasos={[[M.británico28 - 0.7, 1.0, 540, 1200], [M.seguro29 - 0.9, 1.02, 540, 1200]]}>
          <FondoFoco color="#26304a" />
          {voces.map(([m, x, txt, i, c]) => { const p = at(m - 0.3, 0.35), habla = i === 0 ? M.vio28 : i === 1 ? M.vacías28 : M.broma28; return p > 0 && <g key={x} opacity={p}>
            <Persona x={x} y={1640} k={0.98} ropa="uniforme" color={c} sombrero={i === 0 ? "gorra" : "boina"} pelo={PELOS[i]} bigote={i === 0} gesto={i === 0 ? "saluda" : i === 1 ? "sostiene" : "cabeza"} boca={i === 2 ? "sonrisa" : "seria"} cejas={i === 2 ? "feliz" : "normal"} />
            {i === 1 && <Municiones x={x} y={1385} k={0.7 * at(M.vacías28 - 0.3, 0.3)} vacio />}
            <Globo x={x} y={880} p={at(habla - 0.2, 0.25)} texto={txt} desdeX={x} desdeY={1050} ancho={168} tam={62} />
          </g>; })}
        </Dibujo>
      )}
      {etapa === "escudo" && (
        <Dibujo pasos={[[M.seguro29 - 0.9, 1.0, 540, 1180], [ESC.zoo.inicio, 1.1, 540, 1160]]}>
          <FondoFoco color="#3a2a2a" /><Rayos x={540} y={1150} f={f} />
          {t < M.escudo29 - 0.3 ? <g><Camion x={540} y={1480} k={1.35} /></g> : <Escudo x={540} y={1150} k={1.12 * (0.5 + 0.5 * at(M.escudo29 - 0.3, 0.35))} rot={lerp(-20, 0, at(M.escudo29 - 0.3, 0.4))} />}
        </Dibujo>
      )}
      <Texto en={M.pasó27 - 0.1} hasta={M.británico28 - 0.8} top={400} tam={118}>¿PASÓ<br /><Caja>DE VERDAD?</Caja></Texto>
      <Sello en={M.escudo29} hasta={M.bala29 - 0.6} texto="ESCUDO NUEVO" x={540} y={480} rot={-4} tam={112} color={ORO} />
      <Chip en={M.bala29 - 0.3} x={540} y={430} fondo={ORO} color="#111" tam={54}>🛡 22ª COMPAÑÍA DE ARTILLERÍA</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Zoo: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.dónde31 - 0.4 ? "escocia" : t < M["194731"] - 0.6 ? "donde" : t < M.otro32 - 0.6 ? "llega" : t < M.años33 - 0.7 ? "reja" : "anos";
  const anio = Math.round(interpolate(t, [M.años33 - 0.3, M.salía33 + 0.6], [1947, 1962], clamp));
  return (
    <AbsoluteFill>
      {etapa === "escocia" && (
        <Dibujo pasos={[[ESC.zoo.inicio, 1.0, 540, 1200], [M.dónde31 - 0.4, 1.1, 540, 1200]]}>
          <g style={{ filter: "saturate(.55) brightness(.8)" }}><Campo y0={1400} /></g>
          <Polaco i={0} x={220} y={1620} k={1.0} boca="triste" cejas="pena" /><Valija x={330} y={1630} k={1.0} />
          <Oso x={560} y={1640} k={1.1} boina boca="triste" pena ojos={abre(f)} />
          <Polaco i={1} x={890} y={1620} k={1.0} boca="triste" cejas="pena" espejo /><Valija x={780} y={1640} k={0.9} />
          <Lluvia f={f} />
        </Dibujo>
      )}
      {etapa === "donde" && (
        <Dibujo pasos={[[M.dónde31 - 0.4, 1.0, 540, 1200], [M["194731"] - 0.6, 1.1, 540, 1200]]}>
          <FondoFoco color="#33424a" />
          <Oso x={540} y={1650} k={1.2} sentado boina boca="seria" pena mira={Math.sin(f / 12) * 1.8} />
          <text x={860} y={1000} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={260} fill={ORO} transform={`rotate(${10 + Math.sin(f / 9) * 5}, 860, 920)`}>?</text>
        </Dibujo>
      )}
      {etapa === "llega" && (
        <Dibujo pasos={[[M["194731"] - 0.6, 1.0, 540, 1200], [M.otro32 - 0.6, 1.1, 600, 1200]]}>
          <Campo y0={1400} hora="tarde" />
          <g transform="translate(790, 1470)" stroke="#2a1d16" strokeWidth={7}><rect x={-250} y={-520} width={60} height={520} fill="#8f8a80" /><rect x={190} y={-520} width={60} height={520} fill="#8f8a80" /><path d="M -270 -510 Q 0 -760 270 -510 L 270 -430 Q 0 -650 -270 -430 Z" fill="#23683c" /><text textAnchor="middle" y={-540} fontFamily="'Reel Anton'" fontSize={110} fill="#fff" stroke="none" letterSpacing={12}>ZOO</text>{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-180 + i * 48} y={-440} width={13} height={440} fill="#2b3036" strokeWidth={3} />)}</g>
          <Polaco i={0} x={lerp(60, 380, at(M["194731"] - 0.6, 4))} y={1650} k={0.95} boca="triste" cejas="pena" gesto="señala" />
          <OsoLado x={lerp(-200, 170, at(M["194731"] - 0.6, 4))} y={1660} k={0.85} f={f} camina={t < M["194731"] + 3} />
        </Dibujo>
      )}
      {etapa === "reja" && (
        <Dibujo pasos={[[M.otro32 - 0.6, 1.0, 540, 1200], [M.reja32, 1.1, 540, 1180], [M.años33 - 0.7, 1.18, 540, 1180]]}>
          <CuevaZoo />
          <Oso x={540} y={1600} k={1.15} boca="triste" pena ojos={abre(f)} mira={t > M.compañeros32 ? 1.6 : 0} gesto={t > M.reja32 ? "sostiene" : "nada"} />
          <g transform={`translate(0, ${lerp(-1900, 0, at(M.reja32 - 0.35, 0.35))})`}><Reja y0={640} y1={1760} dx={40} /></g>
          {t < M.reja32 + 0.5 && <g opacity={1 - at(M.carpa32, 1.4)}><Polaco i={0} x={lerp(860, 1180, at(M.otro32, 2.6))} y={1680} k={1.0} gesto="saluda" boca="triste" cejas="pena" mira={-1.5} /></g>}
        </Dibujo>
      )}
      {etapa === "anos" && (
        <Dibujo pasos={[[M.años33 - 0.7, 1.0, 540, 1200], [ESC.final.inicio, 1.16, 540, 1260]]}>
          <CuevaZoo hora={t > M.viejo33 ? "tarde" : "dia"} />
          {t < M.viejo33 - 0.3 ? <OsoLado x={lerp(300, 700, at(M.años33 - 0.7, 3))} y={1570} k={1.0} f={f} camina /> : <OsoEchado x={540} y={1490} k={1.05} viejo f={f} ojos={0} boca="seria" pena />}
          <Reja y0={640} y1={1760} dx={40} />
        </Dibujo>
      )}
      <Chip en={M.escocia30 - 0.4} hasta={M.volver30 - 0.8} x={540} y={430} fondo={ORO} color="#111" tam={60}>📍 ESCOCIA</Chip>
      <Chip en={M.volver30 - 0.4} hasta={M.dónde31 - 0.5} x={540} y={430} tam={60}>🏚 SIN CASA A DONDE VOLVER</Chip>
      <Chip en={M["194731"] - 0.1} hasta={M.otro32 - 0.7} x={540} y={430} fondo={ORO} color="#111" tam={56}>📅 1947 · ZOO DE EDIMBURGO</Chip>
      <Sello en={M.reja32} hasta={M.años33 - 0.8} texto="SOLO" x={540} y={490} rot={-5} tam={150} color="#ffffff" />
      {t > M.años33 - 0.3 && <Chip en={M.años33 - 0.3} x={540} y={420} fondo="#f1ead8" color="#111" tam={96}>{anio}</Chip>}
      <Fundido />
    </AbsoluteFill>
  );
};

/** Veteranos de civil, ya canosos, con la boina puesta. */
const Viejo: React.FC<{ i: number } & Omit<P, "ropa">> = ({ i, ...p }) => <Persona ropa="traje" color={["#4a5568", "#5a4a3a", "#3f4a3a"][i % 3]} pelo="#d8d4cc" sombrero="boina" bigote={i % 2 === 0} {...p} />;

const Final: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.ellos34 - 0.5 ? "gente" : t < M.viejo35 - 0.5 ? "ellos" : t < M.todos36 - 0.6 ? "alza" : t < M.murió37 - 0.7 ? "dos" : "noche";
  const alza = at(M.levantaba35 - 0.1, 1.0), sale = at(M.salía35 - 0.2, 0.3);
  const mitad = at(M.ellos36 - 0.4, 0.6);
  return (
    <AbsoluteFill>
      {etapa === "gente" && (
        <Dibujo pasos={[[ESC.final.inicio, 1.0, 540, 1200], [M.ellos34 - 0.5, 1.1, 640, 1200]]}>
          <CuevaZoo /><OsoEchado x={540} y={1470} k={0.95} viejo f={f} ojos={0} oreja={t > M.polaco34 ? Math.sin(f / 3) : 0} boca="seria" pena /><Reja y0={640} y1={1620} dx={40} />
          {[["#c9414a", 100], ["#4a7ab0", 330], ["#6fae5a", 930]].map(([c, x], i) => <Persona key={i} x={x as number} y={1830} k={0.95} color={c as string} pelo={PELOS[i]} ropa={i === 1 ? "vestido" : "remera"} gesto={i === 0 ? "señala" : "nada"} boca="sonrisa" cejas="feliz" />)}
          <g opacity={at(M.alguien34 - 0.3, 0.4)}><Viejo i={0} x={690} y={1830} k={1.02} gesto="saluda" boca="sonrisa" cejas="feliz" /></g>
          <Globo x={760} y={940} p={at(M.alguien34 + 0.2, 0.3)} texto={["Wojtek!", "Jak leci?"]} desdeX={700} desdeY={1230} ancho={240} tam={86} />
        </Dibujo>
      )}
      {etapa === "ellos" && (
        <Dibujo pasos={[[M.ellos34 - 0.5, 1.0, 540, 1200], [M.viejo35 - 0.5, 1.14, 540, 1180]]}>
          <Campo y0={1400} hora="tarde" />
          {[0, 1, 2].map((i) => <Viejo key={i} i={i} x={210 + i * 330} y={1640 + (i % 2) * 24} k={1.12} gesto={i === 1 ? "levanta" : "saluda"} boca="sonrisa" cejas="feliz" />)}
        </Dibujo>
      )}
      {etapa === "alza" && (
        <Dibujo pasos={[[M.viejo35 - 0.5, 1.12, 540, 1250], [M.levantaba35, 1.12, 540, 1250], [M.salía35 - 0.2, 1.28, 540, 1150], [M.salía35 + 0.6, 1.0, 540, 1200], [M.todos36 - 0.6, 1.08, 540, 1200]]}>
          <CuevaZoo hora="tarde" />
          {sale < 0.5 ? <OsoEchado x={540} y={1540} k={1.15} viejo f={f} alza={alza} ojos={alza} oreja={alza < 1 ? Math.sin(f / 3) : 0} boca={alza > 0.9 ? "sonrisa" : "seria"} /> : <Oso x={540} y={1610} k={lerp(0.95, 1.2, at(M.salía35, 1.2))} viejo gesto="saluda" boca="sonrisa" ojos={abre(f)} camina={t < M.salía35 + 1.2 ? t * 1.6 : undefined} />}
          <Reja y0={640} y1={1760} dx={40} />
        </Dibujo>
      )}
      {etapa === "dos" && (
        <Dibujo pasos={[[M.todos36 - 0.6, 1.0, 540, 1200], [M.murió37 - 0.7, 1.08, 540, 1180]]}>
          <g style={{ filter: "grayscale(.85) brightness(.75)" }}><CuevaZoo /><Oso x={540} y={1610} k={1.2} viejo boca="seria" /><Reja y0={640} y1={1760} dx={40} /></g>
          {mitad > 0 && <g opacity={mitad}><Desierto y0={1420} f={f} hora="tarde" solX={540} solY={950} /><Carpa x={960} y={1460} k={0.8} /><Polaco i={0} x={170} y={1630} k={1.0} boca="sonrisa" cejas="feliz" gesto="saluda" /><Polaco i={1} x={920} y={1630} k={1.0} boca="sonrisa" cejas="feliz" gesto="levanta" /><Oso x={540} y={1640} k={1.2} boina chapita gesto="venia" boca="sonrisa" ojos={abre(f)} /></g>}
        </Dibujo>
      )}
      {etapa === "noche" && (
        <Dibujo pasos={[[M.murió37 - 0.7, 1.0, 540, 1200], [M.soldado38 - 0.6, 1.02, 540, 1200], [lt.duracion, 1.14, 540, 1130]]}>
          <Campo y0={1430} hora="noche" />
          <circle cx={540} cy={1140} r={620} fill="url(#farol)" opacity={0.35 * at(M.soldado38 - 0.8, 1.5)} />
          <g opacity={at(M.soldado38 - 0.9, 1.4)}><g style={{ filter: "drop-shadow(0 0 22px rgba(255,217,138,.8))" }}><Oso x={540} y={1610} k={1.2} boina chapita gesto="venia" boca="seria" ojos={t > M.descanse38 ? 0 : 1} /></g></g>
          {[130, 950].map((x, i) => <g key={x} opacity={at(M.murió37, 0.8)}><Viejo i={i} x={x} y={1640} k={1.0} gesto="venia" boca="seria" cejas="pena" espejo={i === 0} /></g>)}
        </Dibujo>
      )}
      <Chip en={M.alguien34 + 0.5} hasta={M.ellos34 - 0.6} x={540} y={430} fondo={ORO} color="#111" tam={60}>🇵🇱 “¿CÓMO ANDÁS, WOJTEK?”</Chip>
      <Texto en={M.ellos34 - 0.1} hasta={M.viejo35 - 0.6} top={410} tam={120}>ERAN <Caja>ELLOS</Caja></Texto>
      <Chip en={M.todos36 - 0.1} hasta={M.ellos36 - 0.5} x={540} y={430} tam={64}>UN OSO DE ZOOLÓGICO</Chip>
      <Chip en={M.ellos36 - 0.1} hasta={M.murió37 - 0.8} x={540} y={430} fondo={ORO} color="#111" tam={68}>🫡 UNO MÁS</Chip>
      <Chip en={M["196337"] - 0.2} hasta={M.acordás37 - 0.3} x={540} y={430} fondo="#f1ead8" color="#111" tam={80}>1942 – 1963</Chip>
      <Texto en={M.acordás37} hasta={M.soldado38 - 0.4} top={410} tam={112}>¿TE ACORDÁS <Caja>DEL N.º?</Caja></Texto>
      <Sello en={M["25338"]} hasta={lt.finVoz + 1.6} texto="SOLDADO 253" x={540} y={480} rot={-3} tam={136} color={ORO} />
      <Fundido />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- outro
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
      <div style={{ position: "absolute", left: 40, top: 620, width: 1000, textAlign: "center", fontFamily: TITULO, color: "white" }}>
        <div style={{ fontSize: 62, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>¿VOS QUÉ DECÍS?</div>
        <div style={{ fontSize: 108, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          ¿VOS LO
          <br />
          <Caja>ANOTABAS?</Caja>
        </div>
        <div style={{ fontSize: 46, marginTop: 30, color: "#fff4c4", fontFamily: MAQUINA, textShadow: contorno(3), opacity: Math.min(1, c * 1.5) }}>Would you have signed him up?</div>
        <div style={{ fontSize: 58, marginTop: 30, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>COMENTÁ ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const CAPITULOS: Record<string, string> = {
  gancho: "SEGUNDA GUERRA MUNDIAL", cachorro: "EL OSITO DE LA BOLSA", tropa: "UNO MÁS", barco: "EL PROBLEMA", papeles: "CÓMO ANOTAR A UN OSO", batalla: "MONTE CASSINO", duda: "¿VERDAD O CUENTO?",
  zoo: "DESPUÉS DE LA GUERRA", final: "SOLDADO 253",
};
type Pastilla = [string, string, string];
const OK: Pastilla = ["✓ COMPROBADO", VERDE, "#06210f"];
const CONTADA: Pastilla = ["★ LA VERSIÓN MÁS CONTADA", "#7de3ff", "#04212b"];
const LEYENDA: Pastilla = ["☾ LEYENDA", "#c9a6ff", "#1c0b33"];
const DUDOSO: Pastilla = ["? DUDOSO", "#ffb04a", "#2b1600"];
/** Qué tan segura es cada parte (ver descripcion.md). */
const certeza = (id: string, t: number) => {
  if (id === "gancho") return undefined;
  if (id === "cachorro") return t > M.cuentan9 - 0.5 && t < M.chiquito10 - 0.9 ? CONTADA : OK;
  if (id === "tropa") return t > M.dicen16 - 0.6 ? LEYENDA : OK;
  if (id === "barco" || id === "papeles") return CONTADA;
  if (id === "batalla") return t > M.cuentan26 - 0.5 ? DUDOSO : OK;
  if (id === "duda") return t > M.seguro29 - 0.9 ? OK : DUDOSO;
  return OK;
};

const Etiqueta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / FPS;
  const esc = [...lt.escenas].reverse().find((e) => t >= e.inicio) ?? lt.escenas[0];
  const p = spring({ frame: f - s(esc.inicio), fps, config: { damping: 14, stiffness: 200 } });
  const q = spring({ frame: f - s(esc.inicio + 0.35), fps, config: { damping: 14, stiffness: 200 } });
  const capitulo = esc.id !== "gancho";
  const cert = t < lt.finVoz + 0.3 ? certeza(esc.id, t) : undefined;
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
        <div style={{ position: "absolute", right: 30, top: 1758, fontFamily: TITULO, fontSize: 28, letterSpacing: 1.5, color: "white", background: "rgba(0,0,0,.6)", borderRadius: 999, padding: "4px 16px 2px", border: "2px solid rgba(255,255,255,.35)" }}>
          ✏ DIBUJO RECREADO
        </div>
      )}
    </>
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

const Destellos: React.FC = () => {
  const f = useCurrentFrame();
  const o = lt.golpes.reduce((acc, g) => {
    const d = f - s(g);
    return d < 0 || d > 8 ? acc : Math.max(acc, 0.22 * (1 - d / 8));
  }, 0);
  return <AbsoluteFill style={{ background: "#fff", opacity: o, mixBlendMode: "screen" }} />;
};

const ESCENAS: Record<string, React.FC> = {
  gancho: Gancho, cachorro: Cachorro, tropa: Tropa, barco: Barcos, papeles: Papeles, batalla: Batalla, duda: Duda, zoo: Zoo, final: Final,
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
      <Sequence name="outro" from={s(lt.finVoz + 1.9)}>
        <AbsoluteFill style={{ background: "rgba(0,0,0,.55)" }} />
        <Outro />
      </Sequence>
      <Etiqueta />
      <Firma />
      <Audio src={staticFile("audio/ambiente.wav")} volume={0.42} />
      <Audio src={staticFile("audio/musica.wav")} volume={0.32} />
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
        <Montana y0={1590} f={20} fogonazos />
        <Oso x={540} y={1860} k={1.42} casco chapita gesto="venia" boca="seria" />
      </Lienzo>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 860, background: "linear-gradient(180deg, rgba(0,0,0,.85), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 420, background: "linear-gradient(0deg, rgba(0,0,0,.75), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, top: 60, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 72, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2 }}>HISTORIA REAL</div>
      </div>
      <div style={{ position: "absolute", left: 30, top: 200, width: 1020, textAlign: "center", fontFamily: TITULO, color: "white", lineHeight: 1.18 }}>
        <div style={{ fontSize: 110, textShadow: contorno(6) }}>EL SOLDADO 253</div>
        <div style={{ fontSize: 160, marginTop: 34 }}><Caja>ERA UN OSO</Caja></div>
        <div style={{ fontSize: 62, color: ORO, textShadow: contorno(4), marginTop: 26 }}>WOJTEK, EL OSO SOLDADO</div>
        <div style={{ fontSize: 50, textShadow: contorno(4), marginTop: 6 }}>SEGUNDA GUERRA MUNDIAL</div>
        <div style={{ fontSize: 40, color: "#fff4c4", fontFamily: MAQUINA, textShadow: contorno(3), marginTop: 10 }}>Private 253 was a bear</div>
      </div>
      <Firma />
    </AbsoluteFill>
  );
};
