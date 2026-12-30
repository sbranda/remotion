/**
 * Reel de Pickles (1966), el perro que encontró la Copa del Mundo robada.
 * Todas las escenas están dibujadas en SVG (src/dibujos.tsx). Estilo "Misterio" con la etiqueta magenta HISTORIA REAL,
 * subtítulos con la palabra en caja magenta, traducción al inglés debajo y "@sebranda" abajo al centro.
 * El gancho avisa que a la Copa la robaron dos veces; el cierre lo retoma: la segunda vez faltaba Pickles.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import lt from "./linea-de-tiempo.json";
import ingles from "./ingles.json";
import {
  Auto, Cabina, CabezaPickles, Calle, Campo, Casa, Comisaria, Copa, Estadio, Estampilla, Foto, Gato, Globo, Hotel, Medalla, Mostrador, Olor, Paquete, Persona, Pickles, PicklesLado, Rio, Salon, Valija, Vitrina,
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
const T = "#2a1d16";
const abre = (f: number, cada = 95) => (f % cada < 5 ? 0 : 1);
/** David Corbett: campera marrón y pelo oscuro. */
const David: React.FC<Omit<P, "ropa">> = (p) => <Persona ropa="remera" color="#8a5a34" pelo="#2a1d16" {...p} />;
/** Policía londinense con casco. */
const Poli: React.FC<Omit<P, "ropa">> = (p) => <Persona ropa="policia" sombrero="bobby" {...p} />;
/** "Jackson", el hombre del rescate. */
const Jackson: React.FC<Omit<P, "ropa">> = (p) => <Persona ropa="traje" color="#4a4a58" pelo="#1a1210" sombrero="bombin" {...p} />;
const Jefe: React.FC<Omit<P, "ropa">> = (p) => <Persona ropa="traje" color="#3a4a6a" pelo="#b8b4ac" bigote {...p} />;
/** Ladrón: silueta oscura con antifaz. */
const Ladron: React.FC<Omit<P, "ropa">> = (p) => (
  <Persona ropa="remera" color="#23222c" pelo="#111" {...p}><path d="M -50 -520 L 50 -520 L 50 -484 Q 24 -478 0 -492 Q -24 -478 -50 -484 Z" fill="#111" /><circle cx={-18} cy={-502} r={9} fill="#fff" /><circle cx={18} cy={-502} r={9} fill="#fff" /><circle cx={-18 + (p.mira ?? 0) * 4} cy={-502} r={5} fill="#111" /><circle cx={18 + (p.mira ?? 0) * 4} cy={-502} r={5} fill="#111" />{p.children}</Persona>
);

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.busca3 - 0.7 ? "robo" : t < M.encuentra4 - 0.8 ? "policia" : t < M.final5 - 1.1 ? "perro" : "dos";
  const roba = at(M.roban1 - 0.1, 0.45);
  const luz = at(M.perro4 - 0.1, 0.25);
  return (
    <AbsoluteFill>
      {etapa === "robo" && (
        <Dibujo subir={130} pasos={[[0, 1.0, 540, 1150], [M.roban1 - 0.2, 1.1, 540, 1150], [M.roban1 + 0.4, 1.22, 540, 1100], [M.copia2, 1.12, 540, 1120], [M.busca3 - 0.7, 1.2, 540, 1120]]}>
          <Salon y0={1430} /><circle cx={540} cy={1080} r={620} fill="url(#farol)" opacity={0.5} />
          <Vitrina x={540} y={1620} k={1.05} abierta={roba}>
            {t < M.copia2 - 0.3 ? <g transform={`translate(${roba * 1100}, ${-240 - Math.sin(roba * Math.PI) * 120}) rotate(${roba * 40})`}><Copa x={0} y={0} k={1.06} f={f} brillo={roba < 0.1} /></g> : <Copa x={0} y={-240} k={1.06} silueta="rgba(255,255,255,.28)" />}
          </Vitrina>
          {t > M.copia2 - 0.2 && <text x={540} y={1230} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={300} fill={ORO} stroke={T} strokeWidth={14} paintOrder="stroke" opacity={at(M.copia2 - 0.2, 0.3)} transform={`rotate(${Math.sin(f / 10) * 5}, 540, 1130)`}>?</text>}
        </Dibujo>
      )}
      {etapa === "policia" && (
        <Dibujo pasos={[[M.busca3 - 0.7, 1.0, 540, 1200], [M.encuentra4 - 0.8, 1.12, 540, 1180]]}>
          <Calle hora="noche" y0={1430} f={f} dx={-f * 1.2} />
          <circle cx={540} cy={1000} r={700} fill="url(#brilloAzul)" opacity={0.3 + 0.3 * Math.sin(f / 4)} />
          {[0, 1, 2].map((i) => <Poli key={i} x={190 + i * 350} y={1610 + (i % 2) * 40} k={1.05} gesto={t < M.nada3 - 0.3 ? "corre" : "cabeza"} f={f + i * 7} mira={t < M.nada3 - 0.3 ? Math.sin(f / 9 + i) * 2 : 0} boca={t < M.nada3 - 0.3 ? "o" : "triste"} cejas={t < M.nada3 - 0.3 ? "enojo" : "pena"} pelo={PELOS[i]} bigote={i === 1} />)}
        </Dibujo>
      )}
      {etapa === "perro" && (
        <Dibujo pasos={[[M.encuentra4 - 0.8, 1.0, 540, 1180], [M.perro4 - 0.2, 1.08, 540, 1120], [M.perro4 + 0.2, 1.2, 540, 1080], [M.final5 - 1.1, 1.26, 540, 1080]]}>
          <FondoFoco color="#2f4a5a" /><Rayos x={540} y={1130} f={f} o={0.24 * luz} />
          <g style={{ filter: luz < 1 ? `brightness(${lerp(0.03, 1, luz)})` : undefined }}>
            <Pickles x={540} y={1700} k={1.75} f={f} ojos={abre(f)} oreja={Math.sin(f / 6) * 0.7} boca={t > M.perro4 + 0.3 && t < M.perro4 + 0.9 && Math.floor(f / 5) % 2 === 0 ? "guau" : "sonrisa"} rot={Math.sin(f / 14) * 5} cola={luz} />
          </g>
        </Dibujo>
      )}
      {etapa === "dos" && (
        <Dibujo pasos={[[M.final5 - 1.1, 1.0, 540, 1150], [M.dos5, 1.06, 540, 1150], [ESC.robo.inicio, 1.16, 540, 1150]]}>
          <FondoFoco color="#33203a" />
          <Copa x={t < M.robaron5 - 0.2 ? 540 : lerp(540, 290, at(M.robaron5 - 0.2, 0.4))} y={1440} k={1.2} f={f} brillo />
          {t > M.robaron5 - 0.2 && <g opacity={at(M.dos5 - 0.2, 0.3)}><Copa x={790} y={1440} k={1.2} silueta="#0d0814" /><text x={790} y={1250} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={190} fill={ORO}>?</text></g>}
        </Dibujo>
      )}
      <Texto en={-1} hasta={M.roban1 - 0.3} top={300} tam={96}>FALTA POCO PARA<br /><Caja>EL MUNDIAL</Caja></Texto>
      <Sello en={M.roban1} hasta={M.copia2 - 0.4} texto="¡SE LA ROBAN!" x={540} y={480} rot={-6} tam={130} color="#ff5a6a" />
      <Chip en={M.verdad2 - 0.7} hasta={M.busca3 - 0.8} x={540} y={430} fondo={ORO} color="#111" tam={64}>🏆 LA DE VERDAD</Chip>
      <Chip en={M.busca3 - 0.2} hasta={M.días3 - 0.2} x={540} y={430} tam={62}>🚨 TODA LA POLICÍA</Chip>
      <Chip en={M.nada3 - 0.1} hasta={M.encuentra4 - 0.9} x={540} y={430} tam={74}>NADA. CERO.</Chip>
      <Sello en={M.perro4} hasta={M.final5 - 1.2} texto="¡UN PERRO!" x={540} y={470} rot={-5} tam={140} color={ORO} />
      <Texto en={M.robaron5 - 0.1} top={390} tam={116}>LA ROBARON<br /><Caja>2 VECES</Caja></Texto>
    </AbsoluteFill>
  );
};

const Robo: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.copa7 - 0.5 ? "londres" : t < M.lado8 - 0.6 ? "muestra" : t < M.domingo9 - 0.6 ? "precio" : t < M.arriba10 - 0.4 ? "misa" : t < M.estampillas11 - 0.6 ? "puerta" : "roba";
  const pasa = at(M.entró10 - 0.4, 0.8), lleva = at(M.llevó11 - 0.2, 0.7);
  return (
    <AbsoluteFill>
      {etapa === "londres" && (
        <Dibujo pasos={[[ESC.robo.inicio, 1.0, 540, 1150], [M.copa7 - 0.5, 1.12, 540, 1150]]}>
          <Calle hora="dia" y0={1430} f={f} /><Cabina x={170} y={1590} k={0.98} />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <path key={i} d={`M ${i * 135 - 50} ${880 + Math.sin((i / 8) * Math.PI) * 50} l 90 0 l -45 90 Z`} fill={["#d7263d", "#fff", "#2f5fb0"][i % 3]} stroke={T} strokeWidth={5} />)}
          <path d="M -80 880 Q 540 985 1160 880" stroke={T} strokeWidth={6} fill="none" />
          <Persona x={470} y={1620} k={1.0} ropa="futbol" pelo={PELOS[2]} gesto="levanta" boca="sonrisa" cejas="feliz" /><Persona x={800} y={1640} k={1.0} ropa="vestido" color="#2f5fb0" pelo={PELOS[0]} gesto="saluda" boca="sonrisa" cejas="feliz" />
          {(() => { const q = Math.abs(Math.sin(f / 9)); return <g transform={`translate(640, ${1590 - q * 300}) rotate(${f * 6})`}><circle r={46} fill="#c98a4a" stroke={T} strokeWidth={6} /><path d="M -46 0 Q 0 24 46 0 M 0 -46 Q 24 0 0 46 M -34 -30 Q 0 -8 34 -30" stroke={T} strokeWidth={4} fill="none" /></g>; })()}
        </Dibujo>
      )}
      {etapa === "muestra" && (
        <Dibujo pasos={[[M.copa7 - 0.5, 1.2, 540, 1080], [M.estampillas7, 1.0, 540, 1150], [M.lado8 - 0.6, 1.06, 540, 1150]]}>
          <Salon y0={1430} />
          <Vitrina x={540} y={1600} k={0.98}><Copa x={0} y={-240} k={1.04} f={f} brillo /></Vitrina>
          {[150, 930].map((x, i) => <g key={x} opacity={at(M.guardias7 - 0.3, 0.3)}><Poli x={x} y={1640} k={1.05} mira={i ? -0.6 : 0.6} boca="seria" pelo={PELOS[i]} bigote={i === 0} /></g>)}
        </Dibujo>
      )}
      {etapa === "precio" && (
        <Dibujo pasos={[[M.lado8 - 0.6, 1.0, 540, 1150], [M.domingo9 - 0.6, 1.08, 540, 1150]]}>
          <FondoFoco color="#5a3a40" />
          {(() => { const b = at(M.millones8 - 0.3, 0.8); return <g stroke={T} strokeWidth={9} strokeLinejoin="round"><path d="M 540 960 L 540 1480" strokeWidth={30} stroke="#c98f1e" /><path d="M 420 1490 L 660 1490" strokeWidth={34} stroke="#c98f1e" strokeLinecap="round" />
            <g transform={`rotate(${b * -9}, 540, 960)`}><path d="M 200 960 L 880 960" strokeWidth={24} stroke="#c98f1e" strokeLinecap="round" /></g><circle cx={540} cy={960} r={26} fill={ORO} />
            <g transform={`translate(${206}, ${960 + b * 54})`}><path d="M 0 0 L -130 260 M 0 0 L 130 260" strokeWidth={6} /><path d="M -160 260 L 160 260 Q 130 330 0 330 Q -130 330 -160 260 Z" fill="#e2b84a" />{[0, 1, 2, 3].map((i) => <Estampilla key={i} x={-78 + (i % 3) * 78} y={178 - Math.floor(i / 3) * 90} k={0.8} rot={-10 + i * 7} tipo={i} color={["#b0404a", "#3a6ea8", "#4f8a4a", "#8a5aa8"][i]} />)}</g>
            <g transform={`translate(${874}, ${960 - b * 54})`}><path d="M 0 0 L -130 260 M 0 0 L 130 260" strokeWidth={6} /><path d="M -160 260 L 160 260 Q 130 330 0 330 Q -130 330 -160 260 Z" fill="#e2b84a" /><Copa x={0} y={258} k={0.56} f={f} /></g></g>; })()}
        </Dibujo>
      )}
      {etapa === "misa" && (
        <Dibujo pasos={[[M.domingo9 - 0.6, 1.0, 540, 1200], [M.arriba10 - 0.4, 1.1, 540, 1080]]}>
          <rect x={-600} y={-400} width={2280} height={2800} fill="#d8c8a8" /><rect x={-600} y={1140} width={2280} height={36} fill="#6b4226" stroke={T} strokeWidth={6} />
          {/* arriba: la Copa sola */}
          <rect x={-600} y={700} width={2280} height={440} fill="#7c4a44" /><g><Copa x={540} y={1100} k={0.74} f={f} brillo /></g><path d="M 430 1130 L 430 760 L 650 760 L 650 1130" fill="none" stroke="#dff3f8" strokeWidth={8} />
          <Estampilla x={230} y={930} k={1.1} tipo={0} color="#b0404a" /><Estampilla x={850} y={930} k={1.1} tipo={1} />
          {/* abajo: gente rezando */}
          {[0, 1, 2, 3, 4].map((i) => <Persona key={i} x={90 + i * 225} y={1700 + (i % 2) * 16} k={0.72} ropa={i % 2 ? "traje" : "vestido"} color={["#4a7ab0", "#4a4a58", "#6fae5a", "#6a4a3a", "#8a5aa8"][i]} pelo={PELOS[i % 4]} gesto="sostiene" cerrados boca="sonrisa" />)}
          <text x={90} y={1250} fontFamily="'Reel Anton'" fontSize={54} fill="#6b4226">⬇ ABAJO</text><text x={90} y={790} fontFamily="'Reel Anton'" fontSize={54} fill="#fff4c4">⬆ ARRIBA</text>
        </Dibujo>
      )}
      {etapa === "puerta" && (
        <Dibujo pasos={[[M.arriba10 - 0.4, 1.3, 800, 1080], [M.puerta10, 1.36, 820, 1080], [M.entró10, 1.0, 540, 1150], [M.estampillas11 - 0.6, 1.04, 540, 1150]]}>
          <Salon y0={1430} puerta={at(M.puerta10 + 0.2, 0.6)} oscuro={0.32} />
          {pasa > 0 && <Ladron x={lerp(880, 640, pasa)} y={1610} k={1.05} gesto="corre" f={f} mira={-1.6} />}
          {t < M.puerta10 + 0.3 && [0, 1, 2, 3].map((i) => { const q = at(M.tornillos10 - 0.3 + i * 0.22, 0.6); return q > 0 && q < 1 ? <g key={i} transform={`translate(${760 + q * 30}, ${870 + i * 140 + q * q * 300}) rotate(${q * 400})`} stroke={T} strokeWidth={4}><circle r={17} fill="#e6e9ec" /><path d="M -10 0 L 10 0" /></g> : null; })}
        </Dibujo>
      )}
      {etapa === "roba" && (
        <Dibujo pasos={[[M.estampillas11 - 0.6, 1.0, 540, 1150], [M.tocó11, 1.05, 420, 1120], [M.llevó11, 1.12, 560, 1130], [ESC.carta.inicio, 1.18, 560, 1130]]}>
          <Salon y0={1430} oscuro={0.25} />
          <Vitrina x={380} y={1600} k={0.98} abierta={at(M.tocó11, 0.4)}>{lleva < 0.1 && <Copa x={0} y={-240} k={1.04} f={f} brillo />}</Vitrina>
          <Ladron x={lerp(760, 1320, at(M.copa11 + 0.2, 1.0))} y={1640} k={1.12} gesto={t > M.copa11 + 0.2 ? "corre" : t > M.llevó11 ? "sostiene" : "nada"} f={f} mira={t < M.tocó11 ? -1.6 : 1} boca={lleva > 0.5 ? "sonrisa" : "seria"}>{lleva > 0.1 && <g transform="translate(0, -210) rotate(-10)"><Copa x={0} y={0} k={0.62} f={f} brillo /></g>}</Ladron>
        </Dibujo>
      )}
      <Chip en={M["19666"] - 0.1} hasta={M.faltaban6 - 0.2} x={540} y={430} fondo={ORO} color="#111" tam={62}>📅 1966 · 📍 LONDRES</Chip>
      <Chip en={M.faltaban6} hasta={M.copa7 - 0.6} x={540} y={430} tam={58}>⚽ EMPEZABA EL 11 DE JULIO</Chip>
      <Chip en={M.estampillas7 - 0.2} hasta={M.guardias7 - 0.4} x={540} y={430} tam={58}>✉ EXPOSICIÓN DE ESTAMPILLAS</Chip>
      <Chip en={M.guardias7 - 0.2} hasta={M.lado8 - 0.7} x={540} y={430} tam={62}>👮 CON GUARDIAS</Chip>
      <Chip en={M.millones8 - 0.2} hasta={M.domingo9 - 0.7} x={270} y={1010} fondo={ORO} color="#111" tam={50}>£ 3.000.000</Chip>
      <Chip en={M.copa8 - 0.2} hasta={M.domingo9 - 0.7} x={810} y={900} tam={50}>£ 3.000</Chip>
      <Chip en={M.domingo9 - 0.1} hasta={M.arriba10 - 0.5} x={540} y={390} tam={56}>📅 DOMINGO 20 DE MARZO</Chip>
      <Chip en={M.tornillos10 - 0.2} hasta={M.entró10 - 0.3} x={540} y={430} tam={60}>🔩 SIN HACER RUIDO</Chip>
      <Chip en={M.tocó11 - 0.2} hasta={M.llevó11 - 0.3} x={540} y={430} tam={58}>✉ ESTAMPILLAS: NI UNA</Chip>
      <Sello en={M.copa11} texto="¡CHAU, COPA!" x={540} y={480} rot={-5} tam={124} color={ORO} />
      <Fundido />
    </AbsoluteFill>
  );
};

/** Carta hecha con letras recortadas de diarios. n = cuántas palabras se ven. */
const CartaRescate: React.FC<{ n: number }> = ({ n }) => {
  const filas: [string, number, number, number][] = [["QUIERO", -200, -190, 90], ["PLATA", 150, -180, 120], ["SI AVISAN", -170, -20, 74], ["A LA POLICÍA…", 130, 70, 66], ["DERRITO", -190, 210, 94], ["LA COPA", 200, 225, 80]];
  const col = ["#fff", "#ffc857", "#f3b0a8", "#bcd8ea", "#1c1c22", "#d8e8b0"];
  return (
    <g transform="translate(540, 1100) rotate(-3)">
      <rect x={-400} y={-340} width={800} height={690} fill="#000" opacity={0.35} transform="translate(16, 20)" /><rect x={-400} y={-340} width={800} height={690} fill="#f3ead2" stroke={T} strokeWidth={6} />
      {filas.slice(0, n).map(([p, x, y, tam], i) => { const an = p.length * tam * 0.46 + 36; return <g key={p} transform={`translate(${x}, ${y}) rotate(${[-6, 4, 3, -4, 5, -5][i]})`}><rect x={-an / 2} y={-tam * 0.86} width={an} height={tam * 1.2} fill={col[i]} stroke={T} strokeWidth={4} /><text textAnchor="middle" y={tam * 0.1} fontFamily={i % 2 ? "'Reel Anton'" : "'Reel Elite'"} fontSize={i % 2 ? tam : tam * 0.8} fill={i === 4 ? "#fff" : "#1c1c22"}>{p}</text></g>; })}
    </g>
  );
};

const Carta: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.adentro13 - 0.4 ? "paquete" : t < M.carta14 - 1.0 ? "pedazo" : t < M.avisaron15 - 0.5 ? "carta" : "aviso";
  const n = [M.carta14 + 0.3, M.plata14, M.policía14 - 0.9, M.policía14, M.derrito14, M.derrito14 + 0.6].filter((x) => t >= x - 0.1).length;
  return (
    <AbsoluteFill>
      {etapa === "paquete" && (
        <Dibujo pasos={[[ESC.carta.inicio, 1.0, 540, 1150], [M.adentro13 - 0.4, 1.12, 560, 1200]]}>
          <Oficina /><Jefe x={330} y={1640} k={1.12} mira={1.4} boca={t > M.paquete12 ? "o" : "seria"} cejas={t > M.paquete12 ? "pena" : "normal"} />
          <Escritorio />
          <g transform={`translate(${lerp(1300, 760, at(M.paquete12 - 0.6, 0.7))}, 1440)`} stroke={T} strokeWidth={7}><rect x={-120} y={-150} width={240} height={150} fill="#c9a06a" /><path d="M 0 -150 L 0 0 M -120 -76 L 120 -76" stroke="#8a5a2a" strokeWidth={9} /><rect x={20} y={-136} width={84} height={44} fill="#fff" strokeWidth={4} /></g>
        </Dibujo>
      )}
      {etapa === "pedazo" && (
        <Dibujo pasos={[[M.adentro13 - 0.4, 1.0, 540, 1150], [M.carta14 - 1.0, 1.14, 540, 1120]]}>
          <FondoFoco color="#4a3a2c" /><Rayos x={540} y={1080} f={f} o={0.2 * at(M.pedacito13, 0.4)} />
          <g transform="translate(540, 1460)" stroke={T} strokeWidth={8} strokeLinejoin="round"><path d="M -260 -220 L -400 -330 L -250 -350 L -170 -240 Z M 260 -220 L 400 -330 L 250 -350 L 170 -240 Z" fill="#b98a54" /><rect x={-270} y={-230} width={540} height={260} fill="#c9a06a" /></g>
          <g transform={`translate(540, ${lerp(1330, 1060, at(M.pedacito13 - 0.3, 0.6))})`} opacity={at(M.pedacito13 - 0.3, 0.2)} stroke={T} strokeWidth={8} strokeLinejoin="round"><circle r={260} fill="url(#brilloOro)" stroke="none" /><path d="M -130 -60 L -96 60 L -46 96 L 46 96 L 96 60 L 130 -60 Z" fill="#f4c542" /><ellipse cy={-60} rx={130} ry={34} fill="#c98f1e" /><path d="M -100 -14 L -78 50" stroke="#fff" strokeWidth={12} opacity={0.8} /></g>
        </Dibujo>
      )}
      {etapa === "carta" && (
        <Dibujo pasos={[[M.carta14 - 1.0, 1.0, 540, 1120], [M.derrito14, 1.06, 540, 1120], [M.avisaron15 - 0.5, 1.14, 540, 1160]]}>
          <FondoFoco color="#3a2430" /><CartaRescate n={n} />
        </Dibujo>
      )}
      {etapa === "aviso" && (
        <Dibujo pasos={[[M.avisaron15 - 0.5, 1.0, 540, 1150], [ESC.trampa.inicio, 1.12, 540, 1150]]}>
          <Oficina /><Jefe x={230} y={1640} k={1.08} mira={1} boca="seria" cejas="enojo" gesto="señala" /><Poli x={560} y={1640} k={1.08} mira={t > M.trampa15 ? 0 : -1} boca={t > M.trampa15 ? "sonrisa" : "seria"} cejas={t > M.trampa15 ? "feliz" : "enojo"} gesto={t > M.trampa15 ? "levanta" : "nada"} bigote /><Persona x={880} y={1640} k={1.08} ropa="traje" color="#5a4a3a" sombrero="bombin" mira={-1} boca="sonrisa" pelo={PELOS[2]} />
        </Dibujo>
      )}
      <Chip en={M.jefe12 - 0.1} hasta={M.paquete12 - 0.6} x={540} y={430} tam={56}>⚽ EL JEFE DEL FÚTBOL INGLÉS</Chip>
      <Chip en={M.paquete12 - 0.2} hasta={M.adentro13 - 0.5} x={540} y={430} fondo={ORO} color="#111" tam={62}>📦 ¿QUIÉN LO MANDA?</Chip>
      <Chip en={M.pedacito13} hasta={M.serio13 - 0.9} x={540} y={430} fondo={ORO} color="#111" tam={60}>🏆 UN PEDACITO REAL</Chip>
      <Sello en={M.serio13} hasta={M.carta14 - 1.1} texto="VA EN SERIO" x={540} y={480} rot={-4} tam={116} color="#ff5a6a" />
      <Chip en={M.plata14} hasta={M.avisaron15 - 0.6} x={540} y={430} tam={60}>💰 PEDÍA £ 15.000</Chip>
      <Chip en={M.avisaron15 - 0.1} hasta={M.trampa15 - 0.5} x={540} y={430} tam={64}>☎ AVISARON IGUAL</Chip>
      <Texto en={M.trampa15 - 0.1} top={390} tam={128}>UNA <Caja>TRAMPA</Caja></Texto>
      <Fundido />
    </AbsoluteFill>
  );
};
const Oficina: React.FC = () => (
  <g stroke={T} strokeWidth={6}><rect x={-600} y={-400} width={2280} height={2800} fill="#5a6a5a" stroke="none" /><rect x={-600} y={1380} width={2280} height={1000} fill="#8a5a34" />
    <g transform="translate(300, 900)"><rect x={-150} y={-180} width={300} height={330} fill="#bcd8ea" stroke="#f1ead8" strokeWidth={18} /><path d="M 0 -180 L 0 150 M -150 -20 L 150 -20" stroke="#f1ead8" strokeWidth={12} /></g>
    <g transform="translate(790, 900)"><rect x={-130} y={-150} width={260} height={280} fill="#4f8f3e" stroke="#c98f1e" strokeWidth={18} /><circle r={60} fill="none" stroke="#fff" /><path d="M -120 0 L 120 0" stroke="#fff" /><circle r={16} fill="#fff" /></g></g>
);
const Escritorio: React.FC = () => <g stroke={T} strokeWidth={7}><rect x={-600} y={1440} width={2280} height={46} fill="#a8703c" /><rect x={-600} y={1486} width={2280} height={900} fill="#6b4226" /></g>;

const NOMBRES = ["LA VALIJA", "EL DISFRAZ", "ATRAPARLO"];
/** Barra de los 3 pasos. */
const BarraPasos: React.FC<{ n: number; en: number; hasta: number }> = ({ n, en, hasta }) => {
  const at = useAt();
  return (
    <div style={{ position: "absolute", left: 40, top: 330, width: 1000, display: "flex", gap: 12, opacity: at(en, 0.4) * (1 - at(hasta, 0.3)) }}>
      {NOMBRES.map((nom, i) => (
        <div key={nom} style={{ flex: 1, textAlign: "center", whiteSpace: "nowrap", fontFamily: TITULO, fontSize: 44, color: i + 1 <= n ? "#111" : "rgba(255,255,255,.6)", background: i + 1 < n ? "#f1ead8" : i + 1 === n ? ORO : "rgba(0,0,0,.55)", borderRadius: 14, padding: "8px 0 4px", boxShadow: i + 1 === n ? "0 0 0 4px #000" : undefined }}>
          {i + 1}. {nom}
        </div>
      ))}
    </div>
  );
};

const Trampa: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const n = t < M.dos17 - 0.2 ? 1 : t < M.tres18 - 0.2 ? 2 : 3;
  const etapa = t < M.dos17 - 0.4 ? "valija" : t < M.ayudante17 - 0.4 ? "disfraz" : t < M.tres18 - 0.3 ? "cita" : t < M.agarran18 - 0.6 ? "auto" : t < M.mensajero20 - 1.1 ? "agarrado" : "perdida";
  const cam = at(M.policía17 + 0.3, 0.3), salto = at(M.salta18 - 0.1, 1.3);
  return (
    <AbsoluteFill>
      {etapa === "valija" && (
        <Dibujo pasos={[[ESC.trampa.inicio, 1.0, 540, 1150], [M.billetes16, 1.06, 540, 1150], [M.dos17 - 0.4, 1.16, 540, 1200]]}>
          <FondoFoco color="#2f4a3a" /><Valija x={540} y={1500} k={1.35} trampa={at(M.abajo16 - 0.1, 0.6)} />
        </Dibujo>
      )}
      {etapa === "disfraz" && (
        <Dibujo pasos={[[M.dos17 - 0.4, 1.0, 540, 1150], [M.ayudante17 - 0.4, 1.1, 540, 1120]]}>
          <FondoFoco color="#33405a" /><Rayos x={540} y={1150} f={f} o={0.18 * cam} />
          {cam < 0.5 ? <Poli x={540} y={1690} k={1.45} mira={0} boca="seria" bigote pelo={PELOS[0]} /> : <Persona x={540} y={1690} k={1.45} ropa="traje" color="#6a5a48" bigote pelo={PELOS[0]} sombrero="bombin" boca="sonrisa" cejas="feliz" gesto="saluda" />}
          {cam > 0 && cam < 1 && <circle cx={540} cy={1200} r={620 * Math.sin(cam * Math.PI)} fill="#fff" opacity={0.85} />}
        </Dibujo>
      )}
      {etapa === "cita" && (
        <Dibujo pasos={[[M.ayudante17 - 0.4, 1.0, 540, 1150], [M.tres18 - 0.3, 1.1, 540, 1150]]}>
          <Campo y0={1400} hora="tarde" /><Farol x={540} y={1470} />
          <Persona x={290} y={1640} k={1.1} ropa="traje" color="#6a5a48" bigote pelo={PELOS[0]} sombrero="bombin" boca="sonrisa" mira={1.4} /><g transform="translate(400, 1640)"><Maletin /></g>
          <Jackson x={lerp(1250, 800, at(M.ayudante17 - 0.3, 1.2))} y={1640} k={1.1} mira={-1.4} boca="seria" cejas="enojo" />
        </Dibujo>
      )}
      {etapa === "auto" && (
        <Dibujo pasos={[[M.tres18 - 0.3, 1.0, 540, 1150], [M.salta18, 1.06, 540, 1150], [M.agarran18 - 0.6, 1.12, 440, 1150]]}>
          <Calle hora="tarde" y0={1380} dx={-((t - M.tres18) * 340) % 400} />
          <g transform={`translate(${lerp(0, 330, salto)}, 0)`}><Auto x={600} y={1660} k={1.12} f={f} anda color="#3f5f94">
            {t < M.salta18 && <g transform="translate(-104, 20) scale(.72)"><circle cy={-370} r={46} fill="#e8b98f" /><path d="M -46 -396 Q -52 -446 0 -446 Q 52 -446 46 -396 Z" fill="#2a2430" /><circle cx={-20 + Math.sin(f / 4) * 6} cy={-372} r={7} fill="#111" stroke="none" /><path d="M -12 -346 L 14 -346" strokeWidth={5} /></g>}
          </Auto></g>
          {t > M.salta18 - 0.1 && <g transform={`translate(${lerp(520, 200, salto)}, ${lerp(1500, 1650, salto) - Math.sin(salto * Math.PI) * 220}) rotate(${-salto * 360 * (salto < 1 ? 1 : 0)}, 0, -280)`}><Jackson x={0} y={0} k={0.95} gesto="levanta" boca="o" cejas="pena" /></g>}
          {salto > 0.05 && salto < 1 && [0, 1, 2, 3].map((i) => <circle key={i} cx={430 - i * 60} cy={1640 - (i % 2) * 24} r={(26 + i * 8) * (1 - salto)} fill="#e8dcc4" opacity={0.8} />)}
        </Dibujo>
      )}
      {etapa === "agarrado" && (
        <Dibujo pasos={[[M.agarran18 - 0.6, 1.0, 540, 1150], [M.tenían19, 1.08, 540, 1130], [M.problema19 + 0.2, 1.08, 540, 1130], [M.mensajero20 - 1.1, 1.2, 540, 1100]]}>
          <Campo y0={1420} hora="tarde" /><Casa x={540} y={1430} k={1.15} />{[60, 1010].map((x) => <g key={x}>{[0, 1, 2, 3].map((i) => <circle key={i} cx={x - 60 + i * 40} cy={1460 - (i % 2) * 30} r={26} fill={["#e88a94", "#ffc857", "#fff", "#d7263d"][i]} stroke={T} strokeWidth={5} />)}</g>)}
          <Jackson x={540} y={1650} k={1.1} gesto="levanta" boca={t > M.problema19 ? "seria" : "o"} cejas="pena" mira={t > M.problema19 ? Math.sin(f / 10) * 1.5 : 0} />
          <Poli x={210} y={1650} k={1.12} mira={1.4} gesto="señala" boca={t > M.problema19 ? "o" : "sonrisa"} cejas={t > M.problema19 ? "pena" : "feliz"} bigote /><Poli x={870} y={1650} k={1.12} mira={-1.4} gesto={t > M.problema19 ? "cabeza" : "levanta"} boca={t > M.problema19 ? "o" : "sonrisa"} cejas={t > M.problema19 ? "pena" : "feliz"} pelo={PELOS[2]} />
        </Dibujo>
      )}
      {etapa === "perdida" && (
        <Dibujo pasos={[[M.mensajero20 - 1.1, 1.0, 540, 1150], [M.copa20 - 0.3, 1.0, 540, 1150], [ESC.perro.inicio, 1.14, 540, 1120]]}>
          <FondoFoco color="#22222e" />
          {t < M.copa20 - 0.3 ? <g><Jackson x={540} y={1690} k={1.35} gesto="nada" boca="seria" cejas="pena" mira={1} /><path d="M -600 700 L 1680 700" stroke="none" />{[90, 270, 450, 630, 810, 990].map((x) => <path key={x} d={`M ${x} 500 L ${x} 2100`} stroke={T} strokeWidth={34} />)}{[90, 270, 450, 630, 810, 990].map((x) => <path key={x} d={`M ${x} 500 L ${x} 2100`} stroke="#8d939a" strokeWidth={20} />)}</g>
            : <g><Copa x={540} y={1440} k={1.7} silueta="#0b0b12" /><text x={540} y={1190} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={300} fill={ORO} transform={`rotate(${Math.sin(f / 12) * 5}, 540, 1100)`}>?</text></g>}
        </Dibujo>
      )}
      <BarraPasos n={n} en={ESC.trampa.inicio + 0.2} hasta={M.tenían19 - 0.5} />
      <Chip en={M.billetes16 - 0.1} hasta={M.abajo16 - 0.05} x={540} y={450} tam={58}>💷 BILLETES DE VERDAD</Chip>
      <Chip en={M.papel16 - 0.1} hasta={M.dos17 - 0.5} x={540} y={450} fondo={ORO} color="#111" tam={58}>📰 ABAJO, PURO DIARIO</Chip>
      <Chip en={M.ayudante17 - 0.1} hasta={M.tres18 - 0.4} x={540} y={450} tam={56}>🕵 “SOY EL AYUDANTE”</Chip>
      <Sello en={M.salta18 + 0.1} hasta={M.agarran18 - 0.7} texto="¡SALTÓ!" x={540} y={560} rot={-7} tam={130} color={ORO} />
      <Sello en={M.agarran18} hasta={M.problema19 - 0.4} texto="¡AGARRADO!" x={540} y={530} rot={-5} tam={122} color={ORO} />
      <Texto en={M.copa19 - 0.1} hasta={M.mensajero20 - 1.2} top={390} tam={120}>¿Y LA <Caja>COPA?</Caja></Texto>
      <Chip en={M.mensajero20 - 0.2} hasta={M.copa20 - 0.4} x={540} y={430} tam={60}>✉ “YO SOLO LLEVO MENSAJES”</Chip>
      <Chip en={M.perdida20 - 0.2} x={540} y={430} fondo={ORO} color="#111" tam={66}>SIGUE PERDIDA</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};
const Farol: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${k})`} stroke={T} strokeWidth={6}><circle cy={-560} r={300} fill="url(#farol)" stroke="none" /><rect x={-9} y={-500} width={18} height={500} fill="#2a2a34" /><path d="M -34 -590 L 34 -590 L 24 -500 L -24 -500 Z" fill="#ffe9b0" /><path d="M -44 -590 L 0 -630 L 44 -590 Z" fill="#2a2a34" /></g>
);
const Maletin: React.FC = () => <g stroke={T} strokeWidth={6}><path d="M -34 -170 Q -34 -204 0 -204 Q 34 -204 34 -170" fill="none" strokeWidth={13} /><rect x={-100} y={-170} width={200} height={140} rx={10} fill="#8a5a34" /><rect x={-14} y={-120} width={28} height={30} fill={ORO} strokeWidth={4} /></g>;

const Perro: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.golpe22 - 0.5 ? "paseo" : t < M.paquete23 - 0.6 ? "huele" : t < M.mujer25 - 0.6 ? "paquete" : t < M.entró26 - 0.5 ? "copa" : t < M.creo26 - 0.3 ? "corre" : "grito";
  const sale = at(M.teléfono21 - 0.8, 0.3), va = at(ESC.perro.inicio, 8.5);
  const cab = at(M.frena22, 0.4), rompe = at(M.rompió24 - 0.1, 0.9), miedo = t > M.bomba24 - 0.2 && t < M.igual24;
  return (
    <AbsoluteFill>
      {etapa === "paseo" && (
        <Dibujo subir={300} pasos={[[ESC.perro.inicio, 1.0, 540, 1150], [M.perro21 - 0.3, 1.02, 540, 1150], [M.pickles21 + 0.2, 1.2, 680, 1330], [M.golpe22 - 0.5, 1.22, 680, 1330]]}>
          <Calle hora="tarde" y0={1420} dx={-va * 560} /><Cabina x={lerp(1500, 950, va)} y={1560} k={0.95} />
          <David x={330} y={1630 - (sale ? 0 : 0)} k={1.06} gesto="corre" f={f * 0.42} mira={1} boca="sonrisa" />
          <PicklesLado x={700} y={1640} k={0.92} f={f} camina correa={[-330, -290]} veloz={1.1} />
        </Dibujo>
      )}
      {etapa === "huele" && (
        <Dibujo subir={330} pasos={[[M.golpe22 - 0.5, 1.0, 540, 1200], [M.huele22, 1.08, 560, 1300], [M.quiere22, 1.2, 620, 1330], [M.paquete23 - 0.6, 1.24, 620, 1330]]}>
          <Calle hora="tarde" y0={1360} dx={-560} /><Auto x={960} y={1530} k={1.0} color="#5f8f86" />
          <Paquete x={830} y={1640} k={0.5} rot={10} />
          <Olor x={800} y={1430} f={f} o={at(M.huele22 - 0.3, 0.4)} />
          <David x={110} y={1610} k={1.0} mira={1.5} gesto={t > M.quiere22 - 0.2 ? "cabeza" : "nada"} boca={t > M.quiere22 - 0.2 ? "o" : "seria"} cejas={t > M.quiere22 - 0.2 ? "pena" : "normal"} />
          <PicklesLado x={480} y={1650} k={0.98} f={f} cabeza={t > M.quiere22 + 0.6 ? 1 - at(M.quiere22 + 0.6, 0.2) : cab} ladra={t > M.quiere22 + 0.75 && Math.floor(f / 5) % 2 === 0} correa={t > M.quiere22 - 0.2 ? undefined : [-300, -250]} />
        </Dibujo>
      )}
      {etapa === "paquete" && (
        <Dibujo pasos={[[M.paquete23 - 0.6, 1.0, 540, 1150], [M.atado23, 1.08, 540, 1150], [M.bomba24 - 0.3, 1.0, 540, 1150], [M.igual24, 1.0, 540, 1150], [M.rompió24 + 0.8, 1.16, 540, 1050], [M.mujer25 - 0.6, 1.2, 540, 1040]]}>
          <Calle hora="tarde" y0={1360} dx={-560} /><rect x={-600} y={-400} width={2280} height={2800} fill="#120c1e" opacity={0.45} />
          <circle cx={540} cy={1150} r={640} fill="url(#farol)" opacity={0.45} />
          <g transform={miedo ? `translate(${Math.sin(f * 1.7) * 5}, 0)` : undefined}><Paquete x={540} y={1470} k={1.5} rot={-4} rompe={rompe} f={f} /></g>
          {t > M.bomba24 - 0.8 && <David x={130} y={1660} k={1.06} mira={1.5} gesto={miedo ? "cabeza" : "señala"} boca={miedo ? "o" : rompe > 0.6 ? "o" : "seria"} cejas="pena" />}
          <PicklesLado x={990} y={1680} k={0.8} espejo f={f} />
          {miedo && [[840, 940], [250, 900]].map(([x, y], i) => <g key={x} transform={`translate(${x}, ${y}) rotate(${Math.sin(f / 4 + i) * 8})`} stroke={T} strokeWidth={7}><circle r={62} fill="#23222c" /><rect x={-16} y={-84} width={32} height={26} fill="#4a4954" /><path d="M 0 -84 Q 20 -124 52 -112" fill="none" stroke="#c9a06a" strokeWidth={9} /><path d="M 52 -150 L 60 -124 L 88 -118 L 64 -104 L 66 -76 L 48 -98 L 24 -92 L 40 -112 L 28 -136 L 48 -124 Z" fill={ORO} strokeWidth={4} /></g>)}
        </Dibujo>
      )}
      {etapa === "copa" && (
        <Dibujo pasos={[[M.mujer25 - 0.6, 1.12, 540, 900], [M.brazos25, 1.12, 540, 900], [M.nombres25 - 0.8, 1.0, 540, 1150], [M.alemania25, 1.32, 540, 1560], [M.brasil25 + 0.4, 1.36, 540, 1560], [M.entró26 - 0.5, 1.36, 540, 1560]]}>
          <FondoFoco color="#1f2c4a" /><Rayos x={540} y={1050} f={f} o={0.3} />
          <Copa x={540} y={1530} k={1.75} f={f} brillo nombres={t < M.alemania25 - 0.3 ? 0 : at(M.alemania25 - 0.1, 0.2) + at(M.uruguay25 - 0.1, 0.2) + at(M.brasil25 - 0.1, 0.2)} />
        </Dibujo>
      )}
      {etapa === "corre" && (
        <Dibujo pasos={[[M.entró26 - 0.5, 1.0, 540, 1150], [M.creo26 - 0.3, 1.08, 580, 1150]]}>
          <Calle hora="tarde" y0={1420} dx={-f * 9 % 400} />
          <David x={390} y={1620} k={1.1} gesto="corre" f={f} mira={1} boca="o" cejas="feliz"><g transform="translate(66, -250) rotate(14)"><Copa x={0} y={0} k={0.56} f={f} brillo /></g></David>
          <PicklesLado x={800} y={1650} k={0.85} f={f} camina veloz={2.1} ladra={Math.floor(f / 6) % 2 === 0} />
        </Dibujo>
      )}
      {etapa === "grito" && (
        <Dibujo pasos={[[M.creo26 - 0.3, 1.0, 540, 1150], [M.mundo26, 1.06, 540, 1130], [ESC.sospechoso.inicio, 1.14, 540, 1130]]}>
          <rect x={-600} y={-400} width={2280} height={2800} fill="#c9a87a" />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-600 + i * 190} y={-400} width={60} height={1840} fill="#bd9a6a" />)}<rect x={-600} y={1430} width={2280} height={900} fill="#6b4a3a" stroke={T} strokeWidth={6} />
          <g transform="translate(910, 1000)" stroke={T} strokeWidth={6}><rect x={-100} y={-120} width={200} height={230} fill="#bcd8ea" /><path d="M 0 -120 L 0 110" /></g>
          <David x={270} y={1640} k={1.14} gesto="sostiene" mira={1.3} boca="o" cejas="feliz"><g transform="translate(0, -270) rotate(8)"><Copa x={0} y={0} k={0.42} f={f} brillo /></g></David>
          <Persona x={830} y={1640} k={1.08} ropa="vestido" color="#3f7a6a" pelo="#a8743a" mira={-1.4} gesto="cabeza" boca="o" cejas="feliz" />
          <Pickles x={555} y={1660} k={0.74} f={f} ojos={abre(f)} boca={Math.floor(f / 6) % 2 && t > M.mundo26 ? "guau" : "sonrisa"} />
        </Dibujo>
      )}
      <Chip en={M.siete21 - 0.1} hasta={M.vecino21 - 0.1} x={540} y={430} fondo={ORO} color="#111" tam={62}>📅 7 DÍAS DESPUÉS</Chip>
      <Chip en={M.david21 - 0.1} hasta={M.teléfono21 - 0.3} x={540} y={430} tam={62}>DAVID CORBETT, 26 AÑOS</Chip>
      <Sello en={M.pickles21} hasta={M.golpe22 - 0.6} texto="PICKLES" x={540} y={480} rot={-4} tam={140} color={ORO} />
      <Chip en={M.huele22} hasta={M.quiere22 - 0.3} x={540} y={430} tam={68}>👃 SNIF, SNIF…</Chip>
      <Sello en={M.quiere22 + 0.7} hasta={M.paquete23 - 0.7} texto="¡GUAU!" x={540} y={480} rot={-7} tam={150} color={ORO} />
      <Chip en={M.paquete23 - 0.1} hasta={M.bomba24 - 0.9} x={540} y={430} tam={58}>📦 DIARIO, HILO… ¿Y ADENTRO?</Chip>
      <Sello en={M.bomba24} hasta={M.igual24 - 0.1} texto="¿UNA BOMBA?" x={540} y={480} rot={-4} tam={124} color="#ff5a6a" />
      <Chip en={M.nombres25 - 0.2} hasta={M.entró26 - 0.6} x={540} y={430} tam={58}>🏆 LOS QUE YA LA GANARON</Chip>
      <Texto en={M.creo26 - 0.1} top={360} tam={96}>“¡ENCONTRÉ LA<br /><Caja>COPA DEL MUNDO!</Caja>”</Texto>
      <Fundido />
    </AbsoluteFill>
  );
};

const Sospechoso: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.creyeron28 - 1.0 ? "mostrador" : t < M.interrogaron29 - 0.7 ? "foto" : t < M.probar29 - 0.8 ? "lampara" : "libre";
  return (
    <AbsoluteFill>
      {etapa === "mostrador" && (
        <Dibujo pasos={[[ESC.sospechoso.inicio, 1.0, 540, 1150], [M.parece27 - 0.4, 1.02, 540, 1150], [M.mundial27, 1.14, 640, 1130], [M.creyeron28 - 1.0, 1.16, 640, 1130]]}>
          <Comisaria cartel={t < M.parece27 - 0.3} /><Poli x={750} y={1680} k={1.2} mira={-1.2} boca={t > M.parece27 ? "enojada" : "seria"} cejas="enojo" bigote gesto={t > M.parece27 - 0.2 ? "cabeza" : "nada"} />
          <David x={230} y={1680} k={1.12} mira={1.4} boca={t > M.parece27 ? "o" : "sonrisa"} cejas={t > M.parece27 ? "pena" : "feliz"} gesto="señala" />
          <Mostrador y={1450} /><Copa x={lerp(330, 480, at(M.copa27 - 0.3, 0.4))} y={1456} k={0.86} f={f} brillo />
        </Dibujo>
      )}
      {etapa === "foto" && (
        <Dibujo pasos={[[M.creyeron28 - 1.0, 1.0, 540, 1150], [M.sospechoso28, 1.06, 540, 1150], [M.interrogaron29 - 0.7, 1.16, 540, 1120]]}>
          <FondoFoco color="#5a4030" /><Foto x={540} y={1080} k={1.6} rot={-4} pie="D. Corbett"><rect x={-200} y={-230} width={400} height={400} fill="#c9c2b0" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M -200 ${-190 + i * 80} L 200 ${-190 + i * 80}`} stroke="#8d8474" strokeWidth={5} />)}<David x={0} y={560} k={1.12} boca="o" cejas="pena" /></Foto>
          <circle cx={540} cy={820} r={24} fill="#d7263d" stroke={T} strokeWidth={6} />
        </Dibujo>
      )}
      {etapa === "lampara" && (
        <Dibujo pasos={[[M.interrogaron29 - 0.7, 1.0, 540, 1150], [M.probar29 - 0.8, 1.1, 540, 1130]]}>
          <rect x={-600} y={-400} width={2280} height={2800} fill="#1c1e2a" /><g transform={`rotate(${Math.sin(f / 20) * 5}, 540, 500)`}><path d="M 540 400 L 540 800" stroke={T} strokeWidth={9} /><path d="M 470 860 L 610 860 L 900 1700 L 180 1700 Z" fill="#ffe9b0" opacity={0.2} /><path d="M 440 860 Q 460 780 540 780 Q 620 780 640 860 Z" fill="#3f7a4a" stroke={T} strokeWidth={7} /><circle cx={540} cy={868} r={26} fill="#fff4c4" /></g>
          <David x={540} y={1700} k={1.16} gesto="cabeza" boca="triste" cejas="pena" mira={Math.sin(f / 12) * 1.4} />
          <Poli x={150} y={1690} k={1.14} mira={1.5} boca="enojada" cejas="enojo" gesto="señala" bigote /><Persona x={930} y={1690} k={1.14} ropa="traje" color="#5a4a3a" sombrero="bombin" mira={-1.5} boca="enojada" cejas="enojo" />
          <rect x={-600} y={1500} width={2280} height={40} fill="#a8703c" stroke={T} strokeWidth={6} /><rect x={-600} y={1540} width={2280} height={900} fill="#5a3a24" />
        </Dibujo>
      )}
      {etapa === "libre" && (
        <Dibujo pasos={[[M.probar29 - 0.8, 1.0, 540, 1150], [M.inocente29, 1.04, 540, 1150], [ESC.heroe.inicio, 1.14, 540, 1130]]}>
          <Comisaria cartel={false} /><Poli x={860} y={1650} k={1.12} mira={-1.2} boca={t > M.inocente29 ? "sonrisa" : "seria"} cejas={t > M.inocente29 ? "feliz" : "normal"} bigote gesto={t > M.inocente29 ? "saluda" : "nada"} />
          <David x={330} y={1650} k={1.14} gesto={t > M.inocente29 ? "levanta" : "señala"} boca="sonrisa" cejas="feliz" mira={t > M.inocente29 ? 0 : 1.2} /><Pickles x={600} y={1660} k={0.78} f={f} boca="sonrisa" ojos={abre(f)} />
        </Dibujo>
      )}
      <Texto en={M.parece27 - 0.2} hasta={M.creyeron28 - 1.1} top={370} tam={92}>“NO ME PARECE<br /><Caja>MUY MUNDIAL</Caja>”</Texto>
      <Sello en={M.sospechoso28} hasta={M.interrogaron29 - 0.8} texto="SOSPECHOSO N.º 1" x={540} y={470} rot={-4} tam={112} color="#ff5a6a" />
      <Chip en={M.interrogaron29} hasta={M.probar29 - 0.9} x={540} y={430} tam={60}>⏱ HORAS DE PREGUNTAS</Chip>
      <Chip en={M.probar29 - 0.1} hasta={M.inocente29 - 0.4} x={540} y={430} tam={56}>🙋 “ESE DÍA YO NO ESTABA AHÍ”</Chip>
      <Sello en={M.inocente29} texto="INOCENTE" x={540} y={480} rot={-5} tam={140} color="#5fe39a" />
      <Fundido />
    </AbsoluteFill>
  );
};

const Heroe: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.comida30 - 0.5 ? "medalla" : t < M.película30 - 0.9 ? "comida" : t < M.julio31 - 0.5 ? "cine" : t < M.quién32 - 0.5 ? "final" : t < M.cuentan32 - 0.4 ? "cena" : t < M.recompensa33 - 0.9 ? "pis" : "casa";
  const fl = (x: number) => Math.max(0, 1 - Math.abs(t - x) / 0.12);
  const flash = Math.max(fl(M.famoso30), fl(M.famoso30 + 0.5), fl(M.medalla30 + 0.4));
  return (
    <AbsoluteFill>
      {etapa === "medalla" && (
        <Dibujo pasos={[[ESC.heroe.inicio, 1.0, 540, 1150], [M.medalla30, 1.06, 540, 1200], [M.comida30 - 0.5, 1.18, 540, 1240]]}>
          <FondoFoco color="#6a2438" /><Rayos x={540} y={1150} f={f} />
          {[80, 1000].map((x, i) => <Persona key={x} x={x} y={1650} k={1.05} ropa="traje" color="#5a5a68" sombrero="bombin" mira={i ? -1.4 : 1.4} gesto="cabeza" pelo={PELOS[i]}><g transform="translate(0, -500)"><rect x={-54} y={-36} width={108} height={70} rx={8} fill="#23222c" stroke={T} strokeWidth={5} /><circle r={25} fill="#9fc4d4" stroke={T} strokeWidth={5} /></g></Persona>)}
          <Pickles x={540} y={1690} k={1.5} f={f} medalla={t > M.medalla30 - 0.1} ojos={abre(f)} boca="sonrisa" oreja={Math.sin(f / 7) * 0.5} />
          {flash > 0 && <rect x={-600} y={-400} width={2280} height={2800} fill="#fff" opacity={flash * 0.55} />}
        </Dibujo>
      )}
      {etapa === "comida" && (
        <Dibujo pasos={[[M.comida30 - 0.5, 1.0, 540, 1150], [M.película30 - 0.9, 1.08, 540, 1180]]}>
          <FondoFoco color="#2f5a4a" />
          {Array.from({ length: 15 }, (_, i) => { const fila = Math.floor(i / 5); const q = at(M.comida30 - 0.4 + i * 0.05, 0.3); return <g key={i} transform={`translate(${140 + (i % 5) * 200}, ${1440 - fila * 180 - (1 - q) * 500})`} opacity={q} stroke={T} strokeWidth={6}><rect x={-80} y={-160} width={160} height={160} rx={14} fill={["#d7263d", "#2f5fb0", "#4f8a4a"][(i + fila) % 3]} /><rect x={-80} y={-116} width={160} height={72} fill="#f7f4ec" /><g fill="#c98a4a" strokeWidth={4} transform="translate(0, -80)"><path d="M -38 -10 a 12 12 0 1 1 14 -10 L 24 -10 a 12 12 0 1 1 14 10 a 12 12 0 1 1 -14 10 L -24 10 a 12 12 0 1 1 -14 -10 Z" /></g></g>; })}
          <Pickles x={540} y={1690} k={1.2} f={f} medalla ojos={1} boca="sonrisa" mira={Math.sin(f / 6)} rot={Math.sin(f / 5) * 6} />
        </Dibujo>
      )}
      {etapa === "cine" && (
        <Dibujo pasos={[[M.película30 - 0.9, 1.0, 540, 1150], [M.julio31 - 0.5, 1.08, 540, 1130]]}>
          <rect x={-600} y={-400} width={2280} height={2800} fill="#2a1420" /><path d="M -100 700 Q 60 1100 -60 1700 L -400 1700 L -400 700 Z M 1180 700 Q 1020 1100 1140 1700 L 1500 1700 L 1500 700 Z" fill="#b01c2e" stroke={T} strokeWidth={8} />
          <rect x={110} y={760} width={860} height={620} fill="#efe9dc" stroke={T} strokeWidth={12} /><g style={{ filter: "grayscale(.9)" }}><CabezaPickles x={540} y={1100} k={1.9} ojos={abre(f)} boca="sonrisa" rot={Math.sin(f / 14) * 5} /></g>
          {[0, 1, 2].map((i) => <rect key={i} x={130 + ((f * 23 + i * 311) % 800)} y={770} width={3} height={600} fill="#000" opacity={0.18} />)}
          {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} fill="#150a10"><circle cx={40 + i * 200} cy={1500} r={62} /><rect x={-50 + i * 200} y={1560} width={180} height={400} rx={40} /></g>)}
        </Dibujo>
      )}
      {etapa === "final" && (
        <Dibujo pasos={[[M.julio31 - 0.5, 1.0, 540, 1150], [M.levantó31, 1.08, 540, 1100], [M.encontrado31, 1.08, 540, 1100], [M.perro31, 1.16, 600, 1130], [M.quién32 - 0.5, 1.18, 600, 1130]]}>
          <Estadio y0={1400} f={f} />
          {[150, 930].map((x, i) => <Persona key={x} x={x} y={1640} k={1.0} ropa="futbol" pelo={PELOS[i]} gesto="levanta" boca="sonrisa" cejas="feliz" />)}
          <Persona x={450} y={1660} k={1.0} ropa="futbol" pelo="#c9a04a" gesto="levanta" boca="sonrisa" cejas="feliz"><g transform={`translate(0, ${lerp(-560, -622, at(M.levantó31 - 0.2, 0.4))})`}><Copa x={0} y={0} k={0.5} f={f} brillo /></g></Persona>
          <g opacity={at(M.encontrado31 - 0.2, 0.3)}><Pickles x={720} y={1660} k={0.72} f={f} medalla boca="sonrisa" ojos={abre(f)} /></g>
          {Array.from({ length: 40 }, (_, i) => <rect key={i} x={random(`px${i}`) * 1080} y={600 + ((random(`py${i}`) * 1000 + f * (4 + random(`pv${i}`) * 5)) % 1000)} width={16} height={24} fill={["#d7263d", "#fff", ORO, "#2f5fb0"][i % 4]} transform={`rotate(${f * 6 + i * 40}, ${random(`px${i}`) * 1080 + 8}, ${612 + ((random(`py${i}`) * 1000 + f * (4 + random(`pv${i}`) * 5)) % 1000)})`} />)}
        </Dibujo>
      )}
      {etapa === "cena" && (
        <Dibujo pasos={[[M.quién32 - 0.5, 1.0, 540, 1150], [M.pickles32, 1.05, 540, 1150], [M.cuentan32 - 0.4, 1.16, 540, 1160]]}>
          <rect x={-600} y={-400} width={2280} height={2800} fill="#4a2438" /><circle cx={540} cy={900} r={620} fill="url(#farol)" opacity={0.6} />
          {[150, 930].map((x, i) => <Persona key={x} x={x} y={1640} k={1.1} ropa="traje" color="#23222c" pelo={PELOS[i + 1]} mira={i ? -1.3 : 1.3} boca="sonrisa" cejas="feliz" gesto={i ? "saluda" : "levanta"} />)}
          <g opacity={at(M.pickles32 - 0.15, 0.15)}><Pickles x={540} y={1560} k={1.12} f={f} mono boca="sonrisa" ojos={abre(f)} /></g>
          <path d="M -600 1470 L 1680 1470 L 1680 2300 L -600 2300 Z" fill="#fff" stroke={T} strokeWidth={7} />
          {[170, 540, 910].map((x) => <g key={x} stroke={T} strokeWidth={5}><ellipse cx={x} cy={1480} rx={120} ry={22} fill="#e6e9ec" /><path d={`M ${x - 60} 1474 Q ${x - 50} 1410 ${x + 6} 1416 Q ${x + 60} 1420 ${x + 60} 1474 Z`} fill="#b06a3a" /><path d={`M ${x + 54} 1440 l 40 -22`} stroke="#f7f4ec" strokeWidth={12} /></g>)}
        </Dibujo>
      )}
      {etapa === "pis" && (
        <Dibujo pasos={[[M.cuentan32 - 0.4, 1.0, 540, 1150], [M.pis32 + 0.2, 1.12, 600, 1250], [M.recompensa33 - 0.9, 1.18, 600, 1250]]}>
          <Hotel y0={1430} />
          <PicklesLado x={390} y={1600} k={1.05} espejo f={f} pis={at(M.pis32 - 0.3, 0.25)} />
          {t > M.pis32 && <path d="M 540 1450 Q 620 1410 660 1500" stroke="#ffe14a" strokeWidth={13} fill="none" strokeDasharray="22 14" strokeDashoffset={-f * 7} strokeLinecap="round" />}
          <ellipse cx={690} cy={1520} rx={130 * at(M.pis32 + 0.1, 2)} ry={18 * at(M.pis32 + 0.1, 2)} fill="#ffe14a" stroke="#c9a820" strokeWidth={4} />
          <Persona x={960} y={1640} k={1.05} ropa="traje" color="#8b1a2a" sombrero="gorra" mira={-1.5} boca="o" cejas="pena" gesto="cabeza" />
        </Dibujo>
      )}
      {etapa === "casa" && (
        <Dibujo pasos={[[M.recompensa33 - 0.9, 1.0, 540, 1150], [M.casa33, 1.04, 540, 1150], [ESC.final.inicio, 1.12, 540, 1130]]}>
          <Campo y0={1430} />
          {(() => { const c = at(M.casa33 - 0.4, 0.4); return c > 0 && <g transform={`translate(560, 1440) scale(${c})`}><Casa x={0} y={0} k={1.35} /></g>; })()}
          {t < M.casa33 && Array.from({ length: 16 }, (_, i) => { const x = random(`bx${i}`) * 1080, y = 640 + ((random(`by${i}`) * 900 + f * 7) % 900); return <g key={i} transform={`translate(${x}, ${y}) rotate(${Math.sin(f / 8 + i) * 30})`} stroke={T} strokeWidth={4}><rect x={-48} y={-26} width={96} height={52} fill="#7fb07a" /><text textAnchor="middle" y={15} fontFamily="'Reel Anton'" fontSize={40} fill="#2a4a2a" stroke="none">£</text></g>; })}
          <David x={230} y={1650} k={1.08} gesto={t > M.casa33 ? "levanta" : "sostiene"} boca="sonrisa" cejas="feliz" /><Pickles x={860} y={1660} k={0.86} f={f} medalla boca="sonrisa" ojos={abre(f)} />
        </Dibujo>
      )}
      <Chip en={M.medalla30 - 0.1} hasta={M.comida30 - 0.6} x={540} y={430} fondo={ORO} color="#111" tam={62}>🥈 MEDALLA DE PLATA</Chip>
      <Chip en={M.comida30} hasta={M.película30 - 1.0} x={540} y={430} tam={62}>🦴 1 AÑO DE COMIDA GRATIS</Chip>
      <Chip en={M.película30 - 0.2} hasta={M.julio31 - 0.6} x={540} y={430} tam={62}>🎬 ESTRELLA DE CINE</Chip>
      <Chip en={M.inglaterra31 - 0.1} hasta={M.encontrado31 - 0.4} x={540} y={430} tam={60}>🏴󠁧󠁢󠁥󠁮󠁧󠁿 INGLATERRA 4 – ALEMANIA 2</Chip>
      <Chip en={M.perro31 - 0.1} hasta={M.quién32 - 0.6} x={540} y={430} fondo={ORO} color="#111" tam={66}>🐶 DE NADA</Chip>
      <Chip en={M.cena32 - 0.1} hasta={M.cuentan32 - 0.5} x={540} y={430} tam={60}>🍽 LA CENA DE LOS CAMPEONES</Chip>
      <Sello en={M.pis32} hasta={M.recompensa33 - 1.0} texto="¡UPS!" x={540} y={480} rot={-7} tam={150} color={ORO} />
      <Chip en={M.recompensa33 - 0.1} hasta={M.casa33 - 0.5} x={540} y={430} fondo={ORO} color="#111" tam={60}>💷 UNAS £ 5.000</Chip>
      <Chip en={M.casa33} x={540} y={430} tam={66}>🏠 GRACIAS, PICKLES</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Final: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.enterraron34 - 0.5 ? "gato" : t < M.acordás35 - 0.7 ? "jardin" : t < M["197036"] - 0.6 ? "dos" : t < M.siempre37 - 0.4 ? "brasil" : t < M.buscaron38 - 0.5 ? "robo" : t < M.esta38 - 0.4 ? "busca" : "falta";
  const vacia = at(M.robaron37 - 0.2, 0.4);
  return (
    <AbsoluteFill>
      {etapa === "gato" && (
        <Dibujo pasos={[[ESC.final.inicio, 1.0, 540, 1200], [M.enterraron34 - 0.5, 1.08, 560, 1220]]}>
          <Campo y0={1400} hora="tarde" /><Gato x={lerp(600, 1060, at(ESC.final.inicio + 0.2, 3.6))} y={1560} k={1.05} f={f} /><PicklesLado x={lerp(-60, 480, at(ESC.final.inicio + 0.2, 3.8))} y={1620} k={0.98} f={f} camina veloz={2} />
        </Dibujo>
      )}
      {etapa === "jardin" && (
        <Dibujo pasos={[[M.enterraron34 - 0.5, 1.0, 540, 1200], [M.acordás35 - 0.7, 1.14, 540, 1260]]}>
          <Campo y0={1400} hora="noche" /><Casa x={260} y={1420} k={0.85} luz />
          <circle cx={650} cy={1370} r={420} fill="url(#farol)" opacity={0.6} />
          <g transform="translate(650, 1500)" stroke={T} strokeWidth={7}><ellipse cy={10} rx={210} ry={40} fill="#4a3426" /><path d="M -120 0 L -120 -190 Q -120 -300 0 -300 Q 120 -300 120 -190 L 120 0 Z" fill="#c3c0b8" /><text textAnchor="middle" y={-150} fontFamily="'Reel Anton'" fontSize={58} fill="#3a3630" stroke="none">PICKLES</text><g transform="translate(0, -76)" fill="#3a3630" stroke="none"><ellipse cy={14} rx={24} ry={19} />{[-28, -10, 10, 28].map((d) => <ellipse key={d} cx={d} cy={-12 - (Math.abs(d) < 20 ? 9 : 0)} rx={8} ry={11} />)}</g>
            {[-170, -130, 140, 180].map((x, i) => <g key={x}><path d={`M ${x} 10 L ${x} -44`} stroke="#4d6a34" strokeWidth={8} /><circle cx={x} cy={-54} r={20} fill={["#e88a94", ORO, "#fff", "#d7263d"][i]} strokeWidth={4} /></g>)}</g>
          <David x={930} y={1620} k={1.0} mira={-1.2} boca="triste" cejas="pena" />
        </Dibujo>
      )}
      {etapa === "dos" && (
        <Dibujo pasos={[[M.acordás35 - 0.7, 1.0, 540, 1150], [M["197036"] - 0.6, 1.12, 540, 1150]]}>
          <FondoFoco color="#33203a" /><Copa x={290} y={1440} k={1.2} f={f} brillo /><g opacity={at(M.robaron35 - 0.2, 0.3)}><Copa x={790} y={1440} k={1.2} silueta="#0d0814" /><text x={790} y={1250} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={190} fill={ORO}>?</text></g>
        </Dibujo>
      )}
      {etapa === "brasil" && (
        <Dibujo pasos={[[M["197036"] - 0.6, 1.0, 540, 1150], [M.siempre36, 1.1, 540, 1120], [M.siempre37 - 0.4, 1.14, 540, 1120]]}>
          <Estadio y0={1400} f={f} colores={["#ffd42a", "#2f9a4a", "#ffd42a", "#2f5fb0"]} />
          {[170, 910].map((x, i) => <Persona key={x} x={x} y={1640} k={1.02} ropa="futbol" color="#ffd42a" pelo="#1a1210" piel={i ? "#c08860" : "#7a4a2a"} gesto="levanta" boca="sonrisa" cejas="feliz" />)}
          <Persona x={540} y={1660} k={1.0} ropa="futbol" color="#ffd42a" pelo="#1a1210" piel="#9a6038" gesto="levanta" boca="sonrisa" cejas="feliz"><g transform="translate(0, -622)"><Copa x={0} y={0} k={0.5} f={f} brillo /></g></Persona>
        </Dibujo>
      )}
      {etapa === "robo" && (
        <Dibujo pasos={[[M.siempre37 - 0.4, 1.0, 540, 1150], [M.robaron37, 1.06, 540, 1150], [M.buscaron38 - 0.5, 1.2, 540, 1130]]}>
          <Rio y0={1430} hora={t < M["198337"] - 0.5 ? "dia" : "noche"} />
          <Vitrina x={540} y={1610} k={1.0} abierta={vacia}>{vacia < 0.5 ? <Copa x={0} y={-240} k={1.04} f={f} brillo /> : <Copa x={0} y={-240} k={1.04} silueta="rgba(255,255,255,.22)" />}</Vitrina>
          {t > M["198337"] - 0.3 && [0, 1].map((i) => <Ladron key={i} x={vacia < 0.5 ? (i ? lerp(1250, 890, at(M["198337"], 1)) : lerp(-170, 190, at(M["198337"], 1))) : i ? lerp(890, 1400, at(M.robaron37 + 0.3, 1.2)) : lerp(190, -320, at(M.robaron37 + 0.3, 1.2))} y={1650} k={1.08} gesto={vacia > 0.5 || t < M["198337"] + 0.9 ? "corre" : "nada"} f={f} mira={i ? -1.4 : 1.4}>{i === 1 && vacia > 0.5 && <g transform="translate(0, -210) rotate(10)"><Copa x={0} y={0} k={0.58} f={f} brillo /></g>}</Ladron>)}
        </Dibujo>
      )}
      {etapa === "busca" && (
        <Dibujo pasos={[[M.buscaron38 - 0.5, 1.0, 540, 1150], [M.esta38 - 0.4, 1.08, 540, 1150]]}>
          <Rio y0={1430} /><circle cx={540} cy={1000} r={700} fill="url(#brilloAzul)" opacity={0.3 + 0.3 * Math.sin(f / 4)} />
          {[0, 1, 2].map((i) => <Persona key={i} x={200 + i * 340} y={1620 + (i % 2) * 40} k={1.05} ropa="policia" color="#6a7a8a" sombrero="gorra" pelo="#1a1210" piel={["#c08860", "#7a4a2a", "#e8b98f"][i]} gesto={i === 1 ? "cabeza" : "señala"} espejo={i === 2} mira={Math.sin(f / 8 + i * 2) * 2} boca="triste" cejas="pena" />)}
        </Dibujo>
      )}
      {etapa === "falta" && (
        <Dibujo pasos={[[M.esta38 - 0.4, 1.0, 540, 1150], [M.faltaba38, 1.0, 540, 1150], [lt.duracion, 1.18, 540, 1120]]}>
          <Calle hora="noche" y0={1430} dx={-560} /><Farol x={540} y={1470} k={1.12} /><circle cx={540} cy={1250} r={620} fill="url(#farol)" opacity={0.55} />
          <g opacity={at(M.faltaba38 - 0.2, 0.6)}><Pickles x={540} y={1650} k={1.5} f={f} medalla ojos={abre(f)} oreja={Math.sin(f / 7) * 0.5} rot={Math.sin(f / 16) * 6} boca={t > lt.finVoz + 0.5 && t < lt.finVoz + 1.1 && Math.floor(f / 4) % 2 === 0 ? "guau" : "sonrisa"} /></g>
        </Dibujo>
      )}
      <Chip en={M.murió34 - 0.1} hasta={M.enterraron34 - 0.6} x={540} y={430} tam={68}>🐾 1967</Chip>
      <Chip en={M.jardín34 - 0.1} hasta={M.acordás35 - 0.8} x={540} y={430} fondo="#f1ead8" color="#111" tam={62}>CHAU, PICKLES 💛</Chip>
      <Texto en={M.acordás35 - 0.1} hasta={M["197036"] - 0.7} top={390} tam={116}>¿Y LA <Caja>SEGUNDA?</Caja></Texto>
      <Chip en={M["197036"] - 0.1} hasta={M.quedó36 - 0.2} x={540} y={430} tam={60}>🇧🇷 1970 · TRICAMPEÓN</Chip>
      <Chip en={M.siempre36 - 0.2} hasta={M.siempre37 - 0.5} x={540} y={430} fondo={ORO} color="#111" tam={66}>🏆 PARA SIEMPRE</Chip>
      <Chip en={M.trece37 - 0.1} hasta={M["198337"] - 0.2} x={540} y={430} tam={72}>⏳ 13 AÑOS</Chip>
      <Chip en={M["198337"]} hasta={M.robaron37 - 0.4} x={540} y={430} tam={60}>📅 1983 · 📍 RÍO DE JANEIRO</Chip>
      <Sello en={M.nunca37} hasta={M.buscaron38 - 0.6} texto="NUNCA APARECIÓ" x={540} y={480} rot={-4} tam={116} color="#ff5a6a" />
      <Texto en={M.faltaba38 - 0.1} hasta={lt.finVoz + 1.7} top={380} tam={124}>FALTABA <Caja>PICKLES</Caja></Texto>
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
        <div style={{ fontSize: 62, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>Y HOY, ¿DÓNDE ESTÁ?</div>
        <div style={{ fontSize: 108, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          ¿LA FUNDIERON
          <br />
          O <Caja>LA ESCONDEN?</Caja>
        </div>
        <div style={{ fontSize: 46, marginTop: 30, color: "#fff4c4", fontFamily: MAQUINA, textShadow: contorno(3), opacity: Math.min(1, c * 1.5) }}>Melted down, or hidden somewhere?</div>
        <div style={{ fontSize: 58, marginTop: 30, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>COMENTÁ ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const CAPITULOS: Record<string, string> = {
  gancho: "INGLATERRA, 1966", robo: "EL ROBO", carta: "EL RESCATE", trampa: "LA TRAMPA, EN 3 PASOS", perro: "EL PASEO", sospechoso: "¿EL HÉROE O EL LADRÓN?", heroe: "PICKLES, LA ESTRELLA", final: "LA SEGUNDA VEZ",
};
type Pastilla = [string, string, string];
const OK: Pastilla = ["✓ COMPROBADO", VERDE, "#06210f"];
const CONTADA: Pastilla = ["★ LA VERSIÓN MÁS CONTADA", "#7de3ff", "#04212b"];
/** Qué tan segura es cada parte (ver descripcion.md). */
const certeza = (id: string, t: number) => {
  if (id === "gancho") return undefined;
  if (id === "heroe") return (t > M.cuentan32 - 0.4 && t < M.recompensa33 - 0.9) || t > M.dicen33 - 0.2 ? CONTADA : OK;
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
  gancho: Gancho, robo: Robo, carta: Carta, trampa: Trampa, perro: Perro, sospechoso: Sospechoso, heroe: Heroe, final: Final,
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
        <Calle hora="tarde" y0={1560} dx={-560} />
        <circle cx={540} cy={1330} r={760} fill="url(#farol)" opacity={0.7} />
        <Copa x={800} y={1720} k={1.42} brillo f={14} />
        <Pickles x={380} y={1740} k={1.6} ojos={1} mira={0.6} rot={-5} boca="sonrisa" />
      </Lienzo>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 860, background: "linear-gradient(180deg, rgba(0,0,0,.85), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 420, background: "linear-gradient(0deg, rgba(0,0,0,.75), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, top: 60, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 72, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2 }}>HISTORIA REAL</div>
      </div>
      <div style={{ position: "absolute", left: 30, top: 200, width: 1020, textAlign: "center", fontFamily: TITULO, color: "white", lineHeight: 1.18 }}>
        <div style={{ fontSize: 110, textShadow: contorno(6) }}>ROBARON LA COPA</div>
        <div style={{ fontSize: 160, marginTop: 34 }}><Caja>LA ENCONTRÓ ÉL</Caja></div>
        <div style={{ fontSize: 62, color: ORO, textShadow: contorno(4), marginTop: 26 }}>PICKLES, EL PERRO DEL MUNDIAL</div>
        <div style={{ fontSize: 50, textShadow: contorno(4), marginTop: 6 }}>INGLATERRA, 1966</div>
        <div style={{ fontSize: 40, color: "#fff4c4", fontFamily: MAQUINA, textShadow: contorno(3), marginTop: 10 }}>The dog who found the World Cup</div>
      </div>
      <Firma />
    </AbsoluteFill>
  );
};
