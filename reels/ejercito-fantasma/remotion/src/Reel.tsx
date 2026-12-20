/**
 * Reel "El Ejército Fantasma": la unidad 23rd Headquarters Special Troops (1944-1945), 1.100 soldados —muchos de ellos
 * artistas— que engañaron a los nazis con tanques inflables, ruidos grabados en parlantes gigantes, radio falsa y actuación.
 * Todas las escenas están dibujadas en SVG (src/dibujos.tsx), con zoom lento y paneos de cámara. Estilo "Misterio" con la
 * etiqueta magenta HISTORIA REAL, subtítulos grandes con la palabra en caja magenta, traducción al inglés debajo y
 * "@sebranda" abajo al centro. Los trucos se explican en 4 pasos.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import lt from "./linea-de-tiempo.json";
import ingles from "./ingles.json";
import { Avion, Bar, Camion, Campo, Canon, Carpeta, Ciclista, Elefante, Espia, Globo, Huellas, Medalla, MesaBar, OLIVA, Parlante, Radio, Soldado, Tanque, Topadora } from "./dibujos";
import type { GestoSoldado } from "./dibujos";
import {
  Caja, Chip, Desfase, Firma, Fundido, Grano, Lienzo, Marca, Sello, MAGENTA, MAQUINA, ORO, SANGRE, TITULO, VERDE,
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

/** Fondo oscuro con un círculo de luz (para primeros planos). */
const FondoFoco: React.FC<{ color?: string }> = ({ color = "#1b1d2a" }) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill={color} />
    <circle cx={540} cy={1100} r={700} fill="url(#lampara)" opacity={0.35} />
  </g>
);

/** Filas de tanques "enemigos" en el campo (en el gancho y en el final). */
const Filas: React.FC<{ p: number; goma: number; f: number; desinfla?: number }> = ({ p, goma, f, desinfla = 0 }) => (
  <g>
    {[
      [160, 1180, 0.32], [420, 1190, 0.32], [700, 1180, 0.32], [960, 1190, 0.32],
      [60, 1290, 0.45], [380, 1300, 0.45], [720, 1290, 0.45], [1040, 1300, 0.45],
      [220, 1450, 0.62], [800, 1460, 0.62],
    ].map(([x, y, k], i) => {
      const e = interpolate(p, [i / 12, i / 12 + 0.25], [0, 1], clamp);
      if (e <= 0) return null;
      const ultimo = i === 9;
      return <Tanque key={i} x={x} y={y} k={k * (0.7 + 0.3 * e)} goma={goma} f={f + i * 13} mira={i % 2 ? -1 : 1} inflado={ultimo ? 1 - desinfla * 0.95 : 1} />;
    })}
  </g>
);

/** Máscara de largavista: negro con dos círculos. */
const Largavista: React.FC<{ abre: number }> = ({ abre }) => {
  if (abre >= 1) return null;
  const r = interpolate(abre, [0, 1], [300, 1400]);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <mask id="lv">
          <rect width={1080} height={1920} fill="white" />
          <circle cx={540 - r * 0.62} cy={1000} r={r} fill="black" />
          <circle cx={540 + r * 0.62} cy={1000} r={r} fill="black" />
        </mask>
      </defs>
      <rect width={1080} height={1920} fill="#000" mask="url(#lv)" />
    </svg>
  );
};

/** Mapa visto desde arriba: el ejército falso, el enemigo y el ataque real. */
const MapaTactico: React.FC<{ falso: number; enemigo: number; real: number; rio?: boolean; f: number }> = ({ falso, enemigo, real, rio, f }) => {
  const icono = (x: number, y: number, color: string, punteado: boolean, k = 1) => (
    <g transform={`translate(${x}, ${y}) scale(${k})`}>
      <rect x={-46} y={-30} width={92} height={60} rx={6} fill={punteado ? "rgba(255,255,255,.15)" : color} stroke={color} strokeWidth={6} strokeDasharray={punteado ? "12 8" : undefined} />
      <path d="M -46 -30 L 46 30 M 46 -30 L -46 30" stroke={punteado ? color : "#fff"} strokeWidth={5} opacity={0.8} />
    </g>
  );
  const flecha = (x0: number, y0: number, x1: number, y1: number, p: number, color: string) => {
    if (p <= 0) return null;
    const x = lerp(x0, x1, p), y = lerp(y0, y1, p);
    const ang = Math.atan2(y1 - y0, x1 - x0);
    return (
      <g>
        <line x1={x0} y1={y0} x2={x} y2={y} stroke={color} strokeWidth={34} strokeLinecap="round" />
        <path d="M 0 -44 L 60 0 L 0 44 Z" fill={color} transform={`translate(${x}, ${y}) rotate(${(ang * 180) / Math.PI})`} />
      </g>
    );
  };
  return (
    <g>
      <rect x={-600} y={-400} width={2280} height={2720} fill="#d9cfa8" />
      {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-600 + i * 100} y1={-400} x2={-600 + i * 100} y2={2320} stroke="#b9ad82" strokeWidth={2} />)}
      {Array.from({ length: 30 }, (_, i) => <line key={`h${i}`} x1={-600} y1={-400 + i * 100} x2={1680} y2={-400 + i * 100} stroke="#b9ad82" strokeWidth={2} />)}
      {Array.from({ length: 18 }, (_, i) => <circle key={`b${i}`} cx={random(`bo${i}`) * 1080} cy={760 + random(`bp${i}`) * 560} r={30 + random(`bq${i}`) * 40} fill="#8fa86a" opacity={0.6} />)}
      {rio && <path d={`M -200 ${880 + Math.sin(f / 30) * 4} C 200 800, 400 960, 700 860 S 1100 810, 1300 880`} stroke="#5f8fc0" strokeWidth={90} fill="none" />}
      {rio && <text x={60} y={800} fontFamily="'Reel Anton'" fontSize={54} fill="#2a4a70" transform="rotate(-8, 60, 800)">RÍO RIN</text>}
      {/* enemigo arriba */}
      {[300, 540, 780].map((x, i) => <g key={i}>{icono(x, 700, "#a8262e", false, 0.9)}</g>)}
      {/* ejército falso a la izquierda */}
      <g opacity={falso}>
        {[[170, 1010], [300, 1060], [170, 1130], [300, 1180], [430, 1110]].map(([x, y], i) => <g key={i}>{icono(x, y, "#2e6ab0", true, 0.85)}</g>)}
        <text x={300} y={1260} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={50} fill="#2e6ab0">DE GOMA</text>
      </g>
      {/* ejército de verdad a la derecha */}
      <g opacity={Math.max(0.35, real > 0 ? 1 : 0.35)}>
        {[[790, 1060], [910, 1120], [790, 1180]].map(([x, y], i) => <g key={i}>{icono(x, y, "#2e6ab0", false, 0.85)}</g>)}
        <text x={850} y={1260} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={50} fill="#1d4a80">DE VERDAD</text>
      </g>
      {flecha(400, 760, 260, 960, enemigo, "#a8262e")}
      {flecha(850, 1010, 850, 770, real, "#2e6ab0")}
    </g>
  );
};

/** Personaje alemán: uniforme gris. */
const Aleman: React.FC<Omit<React.ComponentProps<typeof Soldado>, "uniforme">> = (p) => <Soldado uniforme="#5f6466" {...p} />;

// ---------------------------------------------------------------- escenas
const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const abre = at(M.nadie3 - 0.2, 0.9);
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[0, 1.25, 540, 1250], [M.cientos, 1.1, 540, 1250], [M.nadie3, 1.0, 540, 1200], [M.goma4, 1.0, 540, 1200], [M.goma4 + 0.8, 1.35, 800, 1400], [ESC.quien.inicio, 1.4, 800, 1400]]}>
        <Campo y0={1150} hora="dia" />
        <Filas p={at(M.cientos - 0.3, 1.6)} goma={at(M.goma4 - 0.1, 0.4)} f={f} desinfla={at(M.goma4 + 0.2, 1.2)} />
        {t > M.artistas4 - 0.3 && (
          <g opacity={at(M.artistas4 - 0.3, 0.4)}>
            <Soldado x={560} y={1640} k={0.75} gesto="pinta" boca="sonrisa" cejas="feliz" />
          </g>
        )}
      </Dibujo>
      <Largavista abre={abre} />
      {t < M.nadie3 && <AbsoluteFill style={{ background: "rgba(80,120,60,.12)" }} />}
      <Chip en={M.motores - 0.1} hasta={M.nadie3 - 0.3} x={540} y={440} tam={56}>🔊 MOTORES</Chip>
      <Chip en={M.radio2 - 0.1} hasta={M.nadie3 - 0.3} x={540} y={555} tam={56}>📻 RADIO</Chip>
      <Texto en={M.nadie3 - 0.05} hasta={M.goma4 - 0.2} top={430} tam={118}>
        NO HAY
        <br />
        <Caja>NADIE</Caja>
      </Texto>
      <Sello en={M.goma4} hasta={M.artistas4 - 0.2} texto="🎈 DE GOMA" x={540} y={560} rot={-7} tam={110} color={ORO} />
      <Sello en={M.artistas4} texto="🎨 ARTISTAS" x={540} y={560} rot={-6} tam={110} color={MAGENTA} />
      {t < 0.8 && <AbsoluteFill style={{ background: "#000", opacity: 1 - t / 0.8 }} />}
    </AbsoluteFill>
  );
};

const SOLDADOS: [number, string | undefined, GestoSoldado][] = [[140, undefined, "nada"], [340, undefined, "pinta"], [540, undefined, "saluda"], [740, undefined, "señala"], [940, undefined, "nada"]];

const Quien: React.FC = () => {
  const t = useT();
  const at = useAt();
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.quien.inicio, 1.0, 540, 1100], [M.mil, 1.0, 540, 1100], [M.pelear - 0.2, 1.1, 540, 1150], [M.fantasma, 1.18, 540, 1150], [ESC.idea.inicio, 1.22, 540, 1150]]}>
        <Campo y0={1250} hora="tarde" />
        {t > M.rara - 0.3 &&
          SOLDADOS.map(([x, , g], i) => (
            <g key={i} opacity={at(M.rara - 0.3 + i * 0.12, 0.3)}>
              <Soldado x={x} y={1660} k={0.78} gesto={t > M.pintores ? g : "nada"} mira={x < 540 ? 1 : -1} boca={t > M.engañar ? "picara" : "seria"} cejas={t > M.engañar ? "feliz" : "normal"} />
            </g>
          ))}
        {t > M.fantasma - 0.2 && (
          <g opacity={at(M.fantasma - 0.2, 0.6) * 0.5}>
            {SOLDADOS.map(([x], i) => <ellipse key={i} cx={x} cy={1400} rx={120} ry={300} fill="#fff" filter="url(#blurFuerte)" />)}
          </g>
        )}
      </Dibujo>
      <Chip en={M.pasó - 0.1} hasta={M.rara - 0.3} x={540} y={440} fondo={ORO} color="#111" tam={56}>📅 1944 · 2ª GUERRA MUNDIAL</Chip>
      <Chip en={M.aliados - 0.1} hasta={M.rara - 0.3} x={540} y={555} tam={54}>🇺🇸 EE.UU. Y ALIADOS</Chip>
      <Chip en={M.nazis6 - 0.1} hasta={M.rara - 0.3} x={540} y={665} fondo={SANGRE} tam={54}>VS. LOS NAZIS</Chip>
      <Chip en={M.mil - 0.1} hasta={M.pelear - 0.3} x={540} y={440} fondo={ORO} color="#111" tam={60}>👥 1.100 SOLDADOS</Chip>
      <Chip en={M.pintores - 0.1} hasta={M.pelear - 0.3} x={540} y={555} tam={52}>🎨 PINTORES</Chip>
      <Chip en={M.diseñadores - 0.1} hasta={M.pelear - 0.3} x={540} y={665} tam={52}>✏️ DISEÑADORES</Chip>
      <Chip en={M.escenógrafos - 0.1} hasta={M.pelear - 0.3} x={540} y={775} tam={44}>🎭 ESCENÓGRAFOS = DECORADOS DE TEATRO</Chip>
      <Chip en={M.pelear - 0.1} hasta={M.llamaron - 0.3} x={540} y={440} fondo={SANGRE} tam={60}>✗ PELEAR</Chip>
      <Sello en={M.engañar} hasta={M.llamaron - 0.2} texto="✓ ENGAÑAR" x={540} y={640} rot={-6} tam={110} color={VERDE} />
      <Texto en={M.fantasma - 0.1} top={430} tam={112}>
        EL EJÉRCITO
        <br />
        <Caja>FANTASMA</Caja>
      </Texto>
      <Chip en={M.fantasma + 0.4} x={540} y={740} tam={46}>👻 “GHOST ARMY”</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Idea: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  return (
    <AbsoluteFill>
      <Dibujo subir={0} pasos={[[ESC.idea.inicio, 1.0, 540, 1100], [M.cuatro15 - 0.2, 1.0, 540, 1100], [ESC.paso1.inicio, 1.08, 540, 1100]]}>
        <MapaTactico falso={at(M.enorme - 0.2, 0.6)} enemigo={at(M.equivocado - 0.4, 1.2)} real={at(M.verdad14 - 0.1, 1.2)} f={f} />
      </Dibujo>
      <Chip en={M.enorme - 0.1} hasta={M.equivocado - 0.3} x={540} y={440} tam={52}>🎈 EJÉRCITO ENORME… DE MENTIRA</Chip>
      <Chip en={M.equivocado - 0.1} hasta={M.verdad14 - 0.3} x={540} y={440} fondo={SANGRE} tam={54}>❌ AL LUGAR EQUIVOCADO</Chip>
      <Chip en={M.verdad14 - 0.1} hasta={M.cuatro15 - 0.3} x={540} y={440} fondo="#2e6ab0" tam={54}>✅ ATAQUE POR OTRO LADO</Chip>
      <Texto en={M.cuatro15 - 0.1} top={420} tam={104}>
        <Caja>4 TRUCOS</Caja>
      </Texto>
      <Chip en={M.cuatro15 + 0.2} x={540} y={580} fondo={ORO} color="#111" tam={50}>👁 OJOS · 👂 OÍDOS · 📻 RADIO · 🎭 ACTUAR</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

/** Barra de los 4 trucos. */
const BarraPasos: React.FC<{ n: number }> = ({ n }) => {
  const at = useAt();
  const e = at(ESC[`paso${n}`].inicio, 0.4);
  const nombres = ["👁 OJOS", "👂 OÍDOS", "📻 RADIO", "🎭 ACTUAR"];
  return (
    <div style={{ position: "absolute", left: 50, top: 330, width: 980, display: "flex", gap: 12, opacity: e }}>
      {nombres.map((nom, i) => {
        const k = i + 1;
        return (
          <div key={k} style={{ flex: 1, textAlign: "center", fontFamily: TITULO, fontSize: 36, color: k <= n ? "#111" : "rgba(255,255,255,.6)", background: k < n ? "#f1ead8" : k === n ? ORO : "rgba(0,0,0,.55)", borderRadius: 14, padding: "8px 0 4px", boxShadow: k === n ? "0 0 0 4px #000" : undefined }}>
            {k}. {nom}
          </div>
        );
      })}
    </div>
  );
};

const Paso1: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.siete - 0.3 ? "inflar" : t < M.topadoras - 0.3 ? "peso" : t < M.avión - 0.3 ? "huellas" : "avion";
  const inf = at(M.inflaban - 0.2, 2.0);
  return (
    <AbsoluteFill>
      {etapa === "inflar" && (
        <Dibujo pasos={[[ESC.paso1.inicio, 1.0, 540, 1250], [M.castillo, 1.05, 540, 1300], [M.siete, 1.1, 540, 1300]]}>
          <Campo y0={1150} hora="dia" />
          <Camion x={200} y={1290} k={0.42} goma={at(M.castillo - 0.5, 0.5)} />
          <Canon x={900} y={1300} k={0.5} goma={1} />
          <Tanque x={560} y={1520} k={0.9} goma={1} inflado={inf} f={f} />
          <Soldado x={150} y={1660} k={0.72} gesto="infla" mira={1} boca={inf > 0.9 ? "sonrisa" : "o"} />
          <path d={`M 210 1450 Q 300 ${1560 + Math.sin(f / 5) * 8} 330 1480`} stroke="#222" strokeWidth={10} fill="none" />
        </Dibujo>
      )}
      {etapa === "peso" && (
        <Dibujo pasos={[[M.siete - 0.3, 1.0, 540, 1100], [M.goma19 - 0.3, 1.0, 540, 1100], [ESC.paso1.inicio + 100, 1.0, 540, 1100]]}>
          <FondoFoco color="#22261a" />
          <rect x={60} y={1100} width={960} height={10} rx={5} fill="#e9e3c8" opacity={0.6} />
          {/* fila de arriba: tanque real vs 7 elefantes */}
          <Tanque x={260} y={1000} k={0.55} estrella />
          <text x={540} y={950} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={90} fill="white">=</text>
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i} opacity={at(M.elefantes - 0.3 + i * 0.08, 0.25)}>
              <Elefante x={640 + (i % 4) * 100} y={i < 4 ? 900 : 1010} k={0.48} />
            </g>
          ))}
          {/* fila de abajo: tanque de goma vs una persona */}
          {t > M.goma19 - 0.3 && (
            <g opacity={at(M.goma19 - 0.3, 0.4)}>
              <Tanque x={260} y={1450} k={0.55} goma={1} f={f} />
              <text x={540} y={1370} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={90} fill="white">&lt;</text>
              <Soldado x={800} y={1480} k={0.6} gesto="levanta" boca="sonrisa" />
            </g>
          )}
        </Dibujo>
      )}
      {etapa === "huellas" && (
        <Dibujo pasos={[[M.topadoras - 0.3, 1.0, 540, 1300], [M.avión - 0.3, 1.1, 540, 1400]]}>
          <Campo y0={1150} hora="dia" barro />
          <Huellas x0={1200} x1={-100} y={1500} p={at(M.topadoras, 2.4)} />
          <Topadora x={interpolate(t, [M.topadoras - 0.3, M.avión], [1250, 200], clamp)} y={1620} k={0.8} />
          <Tanque x={900} y={1330} k={0.45} goma={1} f={f} />
        </Dibujo>
      )}
      {etapa === "avion" && (
        <Dibujo pasos={[[M.avión - 0.3, 1.0, 540, 1100], [M.real21, 1.0, 540, 1100], [ESC.paso2.inicio, 1.1, 540, 1100]]}>
          {/* vista desde arriba */}
          <rect x={-600} y={-400} width={2280} height={2720} fill="#6f8a42" />
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-300 + (i % 5) * 380} y={200 + Math.floor(i / 5) * 520} width={340} height={480} fill={i % 2 ? "#7d9a4a" : "#62803a"} />)}
          {[[260, 800], [520, 760], [780, 820], [330, 1100], [640, 1080], [900, 1120]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x}, ${y})`}>
              <rect x={-60} y={-34} width={120} height={68} rx={10} fill={OLIVA} />
              <rect x={-60} y={-44} width={120} height={14} fill="#2d3020" />
              <rect x={-60} y={30} width={120} height={14} fill="#2d3020" />
              <circle cx={0} cy={0} r={22} fill="#3c4428" />
              <rect x={0} y={-6} width={90} height={12} fill="#3c4428" />
            </g>
          ))}
          <Huellas x0={-200} x1={1300} y={1350} p={1} />
          <Avion x={interpolate(t, [M.avión - 0.3, ESC.paso2.inicio], [-200, 1300], clamp)} y={600} k={0.9} rot={90} />
          <rect x={160} y={620} width={760} height={680} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="60 620" opacity={0.85} />
        </Dibujo>
      )}
      <BarraPasos n={1} />
      <Chip en={M.paso1 - 0.1} hasta={M.inflaban - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={56}>👁 ENGAÑAR A LOS OJOS</Chip>
      <Chip en={M.inflaban - 0.1} hasta={M.siete - 0.3} x={540} y={450} tam={52}>🎈 TANQUES, CAMIONES Y CAÑONES</Chip>
      <Chip en={M.castillo - 0.1} hasta={M.siete - 0.3} x={540} y={560} fondo={ORO} color="#111" tam={52}>🏰 COMO UN CASTILLO INFLABLE</Chip>
      <Chip en={M.siete - 0.1} hasta={M.topadoras - 0.3} x={540} y={450} tam={50}>TANQUE REAL ≈ 30 TONELADAS</Chip>
      <Chip en={M.goma19 - 0.1} hasta={M.topadoras - 0.3} x={540} y={560} fondo={ORO} color="#111" tam={50}>TANQUE DE GOMA ≈ 42 KG</Chip>
      <Chip en={M.huellas - 0.1} hasta={M.avión - 0.3} x={540} y={450} tam={50}>🚜 HUELLAS FALSAS EN EL BARRO</Chip>
      <Chip en={M.avión - 0.1} x={540} y={450} tam={50}>✈️ VISTO DESDE UN AVIÓN ESPÍA…</Chip>
      <Sello en={M.real21} texto="¡PARECE REAL!" x={540} y={640} rot={-6} tam={100} color={ORO} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Paso2: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const otroLado = t > M.lado26 - 0.3;
  return (
    <AbsoluteFill>
      {!otroLado && (
        <Dibujo pasos={[[ESC.paso2.inicio, 1.0, 540, 1300], [M.parlantes24, 1.0, 540, 1300], [M.lejos, 0.85, 540, 1200], [M.lado26, 0.85, 540, 1200]]}>
          <Campo y0={1250} hora={t > M.noche24 - 0.3 ? "noche" : "tarde"} />
          {t < M.noche24 - 0.3 && (
            <g>
              <Soldado x={360} y={1660} k={0.75} gesto="señala" auriculares mira={1} />
              <g transform="translate(700, 1300)">
                <rect x={-120} y={-60} width={240} height={140} rx={10} fill="#4a3a26" stroke="#2a1a10" strokeWidth={6} />
                {[-60, 60].map((cx) => <circle key={cx} cx={cx} cy={0} r={40 - 6 * Math.sin(f / 6)} fill="#c9a43a" stroke="#6a5418" strokeWidth={6} />)}
                <rect x={-120} y={80} width={240} height={14} fill="#2a1a10" />
                <text x={0} y={-90} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={46} fill="#fff">● REC</text>
              </g>
            </g>
          )}
          {t >= M.noche24 - 0.3 && <Parlante x={540} y={1600} k={0.95} f={f} ondas={at(M.parlantes24 - 0.2, 0.6)} />}
        </Dibujo>
      )}
      {otroLado && (
        <Dibujo pasos={[[M.lado26 - 0.3, 1.0, 540, 1300], [ESC.paso3.inicio, 1.12, 540, 1250]]}>
          <Campo y0={1250} hora="noche" />
          <g opacity={at(M.entero - 0.4, 1.0) * 0.85}>
            {[150, 380, 620, 860].map((x, i) => <Tanque key={i} x={x} y={1260} k={0.3} oscuro={1} estrella={false} mira={-1} />)}
            {[60, 260, 480, 700, 940].map((x, i) => <Tanque key={`b${i}`} x={x} y={1200} k={0.22} oscuro={1} estrella={false} mira={-1} />)}
          </g>
          <Aleman x={760} y={1680} k={0.85} mira={-1} boca="o" cejas="sospecha" />
        </Dibujo>
      )}
      <BarraPasos n={2} />
      <Chip en={M.paso2 - 0.1} hasta={M.grabaron - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={56}>👂 ENGAÑAR A LOS OÍDOS</Chip>
      <Chip en={M.grabaron - 0.1} hasta={M.noche24 - 0.3} x={540} y={450} tam={52}>🎙 RUIDOS GRABADOS DE VERDAD</Chip>
      <Chip en={M.parlantes24 - 0.1} hasta={M.lado26 - 0.3} x={540} y={450} tam={52}>📢 PARLANTES GIGANTES</Chip>
      <Chip en={M.lejos - 0.1} hasta={M.lado26 - 0.3} x={540} y={560} fondo={ORO} color="#111" tam={52}>SE OÍAN HASTA A 24 KM</Chip>
      <Chip en={M.lado26 - 0.1} x={540} y={450} fondo={SANGRE} tam={52}>🇩🇪 DEL LADO ALEMÁN…</Chip>
      <Sello en={M.entero} texto="¡UN EJÉRCITO!" x={540} y={640} rot={-6} tam={100} color={ORO} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Puntitos: React.FC<{ en: number; top: number; color?: string }> = ({ en, top, color = ORO }) => {
  const t = useT();
  if (t < en) return null;
  return (
    <div style={{ position: "absolute", left: 0, top, width: 1080, display: "flex", justifyContent: "center", gap: 40 }}>
      {[0, 1, 2, 3].map((i) => {
        const p = interpolate(t, [en + i * 0.16, en + i * 0.16 + 0.12], [0, 1], clamp);
        return <div key={i} style={{ width: 70, height: 70, borderRadius: 35, background: color, boxShadow: "0 0 0 6px #000, 0 0 30px " + color, transform: `scale(${p})` }} />;
      })}
    </div>
  );
};

const Paso3: React.FC = () => {
  const t = useT();
  const at = useAt();
  const yanqui = t > M.falsos29 - 0.4;
  const dos = t > M.copiaban - 0.3;
  return (
    <AbsoluteFill>
      {!yanqui && (
        <Dibujo pasos={[[ESC.paso3.inicio, 1.0, 540, 1150], [M.falsos29, 1.12, 540, 1150]]}>
          <FondoFoco color="#262626" />
          <Aleman x={540} y={1500} k={0.95} auriculares casco={false} gorra mira={1} cejas="sospecha" />
          <Radio x={540} y={1540} k={1.1} luz />
        </Dibujo>
      )}
      {yanqui && !dos && (
        <Dibujo pasos={[[M.falsos29 - 0.4, 1.0, 540, 1150], [M.puntitos, 1.25, 700, 1400], [M.copiaban, 1.25, 700, 1400]]}>
          <FondoFoco color="#1e2416" />
          <Soldado x={460} y={1500} k={0.95} gesto="telegrafo" auriculares casco={false} gorra boca={t > M.firma ? "picara" : "seria"} />
          <Radio x={540} y={1540} k={1.1} luz={Math.floor(t * 6) % 2 === 0} />
        </Dibujo>
      )}
      {dos && (
        <Dibujo pasos={[[M.copiaban - 0.3, 1.0, 540, 1150], [ESC.paso4.inicio, 1.05, 540, 1150]]}>
          <FondoFoco color="#1e2416" />
          <line x1={540} y1={-400} x2={540} y2={2320} stroke="#fff" strokeWidth={6} opacity={0.4} />
          <Soldado x={270} y={1560} k={0.7} auriculares casco={false} gorra parche="#c41e2e" />
          <Soldado x={810} y={1560} k={0.7} auriculares casco={false} gorra boca="picara" />
          <Marca tipo="si" x={540} y={1150} tam={110} p={at(M.sospechara - 0.2, 0.4)} />
        </Dibujo>
      )}
      <BarraPasos n={3} />
      <Chip en={M.paso3 - 0.1} hasta={M.escuchaban - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={52}>📻 ENGAÑAR A LOS ESPÍAS DE RADIO</Chip>
      <Chip en={M.escuchaban - 0.1} hasta={M.falsos29 - 0.4} x={540} y={450} fondo={SANGRE} tam={52}>🎧 LOS NAZIS ESCUCHABAN</Chip>
      <Chip en={M.falsos29 - 0.1} hasta={M.operador - 0.3} x={540} y={450} tam={52}>✉️ MENSAJES FALSOS</Chip>
      <Chip en={M.operador - 0.1} hasta={M.cuatro31 - 0.3} x={540} y={450} tam={46}>OPERADOR = EL QUE MANDA LOS MENSAJES</Chip>
      <Chip en={M.telégrafo - 0.1} hasta={M.cuatro31 - 0.3} x={540} y={560} tam={46}>📟 TELÉGRAFO = MENSAJES CON PITIDOS</Chip>
      <Sello en={M.firma} hasta={M.cuatro31 - 0.2} texto="✍️ COMO UNA FIRMA" x={540} y={720} rot={-6} tam={90} color={ORO} />
      {t < M.copiaban - 0.3 && <Puntitos en={M.puntitos - 0.1} top={480} />}
      {t < M.copiaban - 0.3 && <Chip en={M.puntitos} x={540} y={600} tam={48}>SIEMPRE EMPEZABA ASÍ</Chip>}
      {dos && <Puntitos en={M.copiaban - 0.2} top={470} />}
      {dos && <Chip en={M.copiaban} x={540} y={590} tam={48}>REAL  ·  COPIA</Chip>}
      <Fundido />
    </AbsoluteFill>
  );
};

const Paso4: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.parches - 0.3 ? "pinta" : t < M.bares - 0.3 ? "parche" : "bar";
  return (
    <AbsoluteFill>
      {etapa === "pinta" && (
        <Dibujo pasos={[[ESC.paso4.inicio, 1.0, 540, 1300], [M.números, 1.15, 420, 1300], [M.parches, 1.2, 420, 1300]]}>
          <Campo y0={1250} hora="dia" />
          <Camion x={520} y={1560} k={1.15} numero="6 ARM" pintado={at(M.pintaban - 0.1, 1.4)} />
          <Soldado x={180} y={1680} k={0.78} gesto="pinta" mira={1} />
        </Dibujo>
      )}
      {etapa === "parche" && (
        <Dibujo pasos={[[M.parches - 0.3, 1.0, 540, 1100], [M.mangas, 1.8, 470, 1100], [M.bares, 1.9, 470, 1100]]}>
          <FondoFoco color="#2a2e20" />
          <Soldado x={540} y={1650} k={1.2} parche={t > M.parches ? "#1f4fa8" : undefined} boca="picara" />
        </Dibujo>
      )}
      {etapa === "bar" && (
        <Dibujo pasos={[[M.bares - 0.3, 1.0, 540, 1150], [M.espías, 1.1, 800, 1250], [ESC.bici.inicio, 1.15, 800, 1250]]}>
          <Bar />
          <MesaBar x={330} y={1440} />
          <Soldado x={160} y={1660} k={0.72} gesto="brinda" mira={1} boca="sonrisa" casco={false} gorra parche="#1f4fa8" />
          <Soldado x={480} y={1660} k={0.72} mira={-1} boca="sonrisa" cejas="feliz" casco={false} gorra parche="#1f4fa8" />
          <g opacity={at(M.espías - 0.4, 0.5)}>
            <Espia x={880} y={1660} k={0.75} ojos={-Math.abs(Math.sin(f / 20))} />
          </g>
        </Dibujo>
      )}
      <BarraPasos n={4} />
      <Chip en={M.actuar - 0.2} hasta={M.pintaban - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={56}>🎭 ACTUAR</Chip>
      <Chip en={M.números - 0.1} hasta={M.parches - 0.3} x={540} y={450} tam={50}>🖌 NÚMEROS DE OTRA UNIDAD</Chip>
      <Chip en={M.parches - 0.1} hasta={M.bares - 0.3} x={540} y={450} tam={50}>🧵 PARCHES FALSOS</Chip>
      <Chip en={M.bares - 0.1} x={540} y={450} tam={50}>🍷 CHARLAS EN EL BAR</Chip>
      <Chip en={M.espías - 0.1} x={540} y={560} fondo={SANGRE} tam={50}>🕵️ ¿HABÍA ESPÍAS?</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Bici: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const llegan = interpolate(t, [ESC.bici.inicio, M.campamento + 0.3], [-260, 260], clamp);
  const sube = at(M.levantando - 0.2, 1.0);
  const frenaron = t > M.campamento + 0.3;
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.bici.inicio, 1.0, 540, 1300], [M.increíble, 1.0, 540, 1300], [M.levantando + 0.4, 1.12, 640, 1250], [M.fuertes, 1.12, 640, 1250], [ESC.rin.inicio, 1.2, 640, 1250]]}>
        <Campo y0={1200} hora="dia" />
        <Tanque x={720} y={1420 - sube * 190} k={0.62} f={f} />
        {[560, 660, 790, 890].map((x, i) => (
          <g key={i} opacity={at(M.increíble - 0.3, 0.4)}>
            <Soldado x={x} y={1680} k={0.58} gesto={sube > 0 ? "levanta" : "nada"} boca={t > M.dijo39 && i === 3 ? "picara" : "seria"} mira={-1} />
          </g>
        ))}
        <Ciclista x={llegan} y={1720} k={0.55} f={f} quieto={frenaron} boca={sube > 0 ? "o" : "seria"} />
        <Ciclista x={llegan - 200} y={1700} k={0.5} f={f + 7} quieto={frenaron} ropa="#8a5a3a" boca={sube > 0 ? "o" : "seria"} />
        <Globo x={680} y={720} p={at(M.dijo39, 0.4)} texto={["“¡ES QUE LOS NORTEAMERICANOS", "SOMOS MUY FUERTES!” 💪"]} desdeX={880} desdeY={1100} ancho={480} tam={48} />
      </Dibujo>
      <Chip en={M.bicicleta - 0.1} hasta={M.levantando - 0.3} x={540} y={440} tam={52}>🚲 DOS FRANCESES CURIOSOS</Chip>
      <Chip en={M.levantando} hasta={M.dijo39 - 0.2} x={540} y={440} fondo={ORO} color="#111" tam={52}>4 SOLDADOS · 1 TANQUE 😳</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Rin: React.FC = () => {
  const f = useCurrentFrame();
  const at = useAt();
  return (
    <AbsoluteFill>
      <Dibujo subir={0} pasos={[[ESC.rin.inicio, 1.0, 540, 1100], [M.divisiones, 1.0, 540, 1100], [M.vigilaron, 1.0, 540, 1100], [M.vidas - 0.2, 1.08, 540, 1100], [ESC.secreto.inicio, 1.1, 540, 1100]]}>
        <MapaTactico rio falso={at(M.divisiones - 0.3, 0.8)} enemigo={at(M.vigilaron - 0.3, 1.2)} real={at(M.cruzó - 0.2, 1.2)} f={f} />
      </Dibujo>
      <Chip en={M.rin - 0.2} hasta={M.divisiones - 0.3} x={540} y={440} fondo={ORO} color="#111" tam={54}>📅 MARZO 1945 · RÍO RIN</Chip>
      <Chip en={M.divisiones - 0.1} hasta={M.vigilaron - 0.3} x={540} y={440} tam={52}>👥 ≈ 40.000 SOLDADOS FALSOS</Chip>
      <Chip en={M.cientos42 - 0.1} hasta={M.vigilaron - 0.3} x={540} y={555} fondo={ORO} color="#111" tam={52}>🎈 +600 VEHÍCULOS INFLABLES</Chip>
      <Chip en={M.cruzó - 0.1} hasta={M.vidas - 0.3} x={540} y={440} fondo="#2e6ab0" tam={52}>✅ EL CRUCE REAL, MÁS AL NORTE</Chip>
      <Texto en={M.vidas - 0.1} top={420} tam={100}>
        <Caja>15.000 – 30.000</Caja>
        <br />
        VIDAS SALVADAS
      </Texto>
      <Chip en={M.vidas + 0.5} x={540} y={720} tam={40}>(ES UNA ESTIMACIÓN)</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Secreto: React.FC = () => {
  const t = useT();
  const at = useAt();
  const medalla = t > M.medalla - 0.3;
  return (
    <AbsoluteFill>
      {!medalla && (
        <Dibujo pasos={[[ESC.secreto.inicio, 1.0, 540, 1100], [M.secreto46, 1.08, 540, 1100], [M.medalla, 1.12, 540, 1100]]}>
          <FondoFoco color="#2a2018" />
          <Carpeta x={540} y={1150} k={1.05} rot={-3} sello={at(M.secreto46 - 0.1, 0.3)} />
        </Dibujo>
      )}
      {medalla && (
        <Dibujo pasos={[[M.medalla - 0.3, 1.0, 540, 1050], [ESC.final.inicio, 1.12, 540, 1050]]}>
          <FondoFoco color="#1a1d2a" />
          <Medalla x={540} y={1100} k={1.1} brillo={at(M.medalla, 0.6)} />
        </Dibujo>
      )}
      <Chip en={M.nadie45 - 0.1} hasta={M.secreto46 - 0.3} x={540} y={440} tam={54}>🤐 NI A SUS FAMILIAS</Chip>
      <Chip en={M.cincuenta - 0.1} hasta={M.medalla - 0.3} x={540} y={440} fondo={ORO} color="#111" tam={54}>🔒 SECRETO HASTA 1996</Chip>
      <Chip en={M.medalla - 0.1} x={540} y={440} fondo={ORO} color="#111" tam={50}>🏅 2024 · MEDALLA DE ORO DEL CONGRESO</Chip>
      <Chip en={M.poquitos - 0.1} x={540} y={555} tam={50}>QUEDABAN MUY POCOS VIVOS</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Final: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.final.inicio, 1.0, 540, 1250], [M.fijate - 0.2, 1.0, 540, 1250], [M.fijate + 0.6, 1.6, 800, 1430], [M.goma51 + 2, 1.6, 800, 1430]]}>
        <Campo y0={1150} hora="tarde" />
        <Filas p={1} goma={at(M.goma51 - 0.2, 0.4)} f={f} desinfla={at(M.goma51 + 0.2, 1.3)} />
      </Dibujo>
      <Chip en={M.goma49 - 0.1} hasta={M.fijate - 0.3} x={540} y={440} tam={52}>🎈 GOMA</Chip>
      <Chip en={M.pintura49 - 0.1} hasta={M.fijate - 0.3} x={540} y={550} tam={52}>🎨 PINTURA</Chip>
      <Chip en={M.parlantes49 - 0.1} hasta={M.fijate - 0.3} x={540} y={660} tam={52}>📢 PARLANTES</Chip>
      <Texto en={M.goma51 - 0.1} hasta={lt.finVoz + 0.3} top={430} tam={116}>
        CAPAZ QUE ES
        <br />
        <Caja>DE GOMA</Caja>
      </Texto>
      {t < 0 && <div />}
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
        <div style={{ fontSize: 62, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>SÉ SINCERO…</div>
        <div style={{ fontSize: 108, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          ¿VOS TE HABRÍAS
          <br />
          <Caja>DADO CUENTA?</Caja>
        </div>
        <div style={{ fontSize: 46, marginTop: 30, color: "#fff4c4", fontFamily: MAQUINA, textShadow: contorno(3), opacity: Math.min(1, c * 1.5) }}>Would you have noticed?</div>
        <div style={{ fontSize: 58, marginTop: 30, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>COMENTÁ ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const COMO = "LOS 4 TRUCOS";
const CAPITULOS: Record<string, string> = {
  gancho: "FRANCIA · 1944", quien: "UNA UNIDAD MUY RARA", idea: "EL PLAN", paso1: COMO, paso2: COMO, paso3: COMO, paso4: COMO,
  bici: "UNA VISITA INESPERADA", rin: "EL ENGAÑO MÁS GRANDE", secreto: "50 AÑOS DE SILENCIO", final: "EL EJÉRCITO FANTASMA",
};
type Pastilla = [string, string, string];
const OK: Pastilla = ["✓ COMPROBADO", VERDE, "#06210f"];
const CONTADA: Pastilla = ["★ LA VERSIÓN MÁS CONTADA", "#7de3ff", "#04212b"];
const CERTEZA: Record<string, Pastilla | undefined> = {
  quien: OK, idea: OK, paso1: OK, paso2: OK, paso3: OK, paso4: OK, bici: CONTADA, rin: OK, secreto: OK, final: OK,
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
  const o = [0, ...lt.golpes].reduce((acc, g) => {
    const d = f - s(g);
    return d < 0 || d > 8 ? acc : Math.max(acc, 0.22 * (1 - d / 8));
  }, 0);
  return <AbsoluteFill style={{ background: "#fff", opacity: o, mixBlendMode: "screen" }} />;
};

const ESCENAS: Record<string, React.FC> = {
  gancho: Gancho, quien: Quien, idea: Idea, paso1: Paso1, paso2: Paso2, paso3: Paso3, paso4: Paso4, bici: Bici, rin: Rin, secreto: Secreto, final: Final,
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
        <Campo y0={1250} hora="tarde" />
        <Tanque x={560} y={1640} k={1.0} goma={1} />
        <Tanque x={150} y={1380} k={0.45} goma={1} mira={-1} />
        <Tanque x={950} y={1390} k={0.45} goma={1} />
        <Soldado x={200} y={1830} k={0.7} gesto="levanta" boca="sonrisa" />
      </Lienzo>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 960, background: "linear-gradient(180deg, rgba(0,0,0,.85), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 420, background: "linear-gradient(0deg, rgba(0,0,0,.75), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, top: 60, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 72, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2 }}>HISTORIA REAL</div>
      </div>
      <div style={{ position: "absolute", left: 30, top: 200, width: 1020, textAlign: "center", fontFamily: TITULO, color: "white", lineHeight: 1.18 }}>
        <div style={{ fontSize: 110, textShadow: contorno(6) }}>EL EJÉRCITO</div>
        <div style={{ fontSize: 160, marginTop: 10 }}><Caja>FANTASMA</Caja></div>
        <div style={{ fontSize: 62, color: ORO, textShadow: contorno(4), marginTop: 26 }}>TANQUES DE GOMA CONTRA LOS NAZIS</div>
        <div style={{ fontSize: 50, textShadow: contorno(4), marginTop: 6 }}>1944 · 1.100 ARTISTAS</div>
        <div style={{ fontSize: 40, color: "#fff4c4", fontFamily: MAQUINA, textShadow: contorno(3), marginTop: 10 }}>The Ghost Army of WWII</div>
      </div>
      <Firma />
    </AbsoluteFill>
  );
};
