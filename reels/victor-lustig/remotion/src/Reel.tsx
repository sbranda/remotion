/**
 * Reel "El hombre que vendió la Torre Eiffel": Victor Lustig, el estafador que en 1925 se hizo pasar por un jefe del
 * gobierno francés y le "vendió" la torre como chatarra a André Poisson (y después intentó venderla otra vez).
 * Todas las escenas están dibujadas en SVG (src/dibujos.tsx), con zoom lento y paneos de cámara. Estilo "Misterio" con la
 * etiqueta magenta HISTORIA REAL, subtítulos grandes con la palabra en caja magenta, traducción al inglés debajo y
 * "@sebranda" abajo al centro. La estafa se explica en 5 pasos.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import lt from "./linea-de-tiempo.json";
import ingles from "./ingles.json";
import { Alcatraz, Barco, Billete, Caballero, CajaMagica, Chatarra, Diario, Documento, Escape, Globo, Mar, Mesa, Paris, Salon, Torre, Tren, Valija } from "./dibujos";
import {
  Caja, Chip, Desfase, Firma, Fundido, Grano, Lienzo, Sello, MAGENTA, MAQUINA, NARANJA, ORO, SANGRE, TITULO, VERDE,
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

/** Barra de los 5 pasos de la estafa. */
const BarraPasos: React.FC<{ n: number }> = ({ n }) => {
  const at = useAt();
  const e = at(ESC[`paso${n}`].inicio, 0.4);
  return (
    <div style={{ position: "absolute", left: 50, top: 330, width: 980, display: "flex", gap: 12, opacity: e }}>
      {[1, 2, 3, 4, 5].map((k) => (
        <div key={k} style={{ flex: 1, textAlign: "center", fontFamily: TITULO, fontSize: 38, color: k <= n ? "#111" : "rgba(255,255,255,.6)", background: k < n ? "#f1ead8" : k === n ? ORO : "rgba(0,0,0,.55)", borderRadius: 14, padding: "8px 0 4px", boxShadow: k === n ? "0 0 0 4px #000" : undefined }}>
          PASO {k}
        </div>
      ))}
    </div>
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


// ---------------------------------------------------------------- personajes
/** Victor Lustig: traje oscuro, fedora, bigote finito y bastón. */
const Lustig: React.FC<Omit<React.ComponentProps<typeof Caballero>, "traje" | "sombrero" | "bigote">> = (p) => (
  <Caballero traje="#1c1e28" sombrero="fedora" banda="#8b1a1a" bigote corbata="#b0202a" boca="picara" {...p} />
);
/** André Poisson: traje marrón, bombín, panza. */
const Poisson: React.FC<Omit<React.ComponentProps<typeof Caballero>, "traje" | "sombrero">> = (p) => (
  <Caballero traje="#6a4a32" sombrero="bombin" panza={1} corbata="#2e5a8a" {...p} />
);

/** Luz de reflector sobre un punto del dibujo (coordenadas del mundo). */
const Foco: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) => {
  if (p <= 0) return null;
  return (
    <g opacity={p}>
      <path d={`M ${x - 40} -200 L ${x + 40} -200 L ${x + 170} ${y} L ${x - 170} ${y} Z`} fill="#fff6c8" opacity={0.22} />
      <ellipse cx={x} cy={y} rx={180} ry={34} fill="#fff6c8" opacity={0.35} />
    </g>
  );
};

/** Fondo oscuro con un círculo de luz (para primeros planos). */
const FondoFoco: React.FC<{ color?: string }> = ({ color = "#1b1d2a" }) => (
  <g>
    <rect x={-600} y={-400} width={2280} height={2720} fill={color} />
    <circle cx={540} cy={1100} r={700} fill="url(#lampara)" opacity={0.35} />
  </g>
);

const useT = () => useAbs() / FPS;

// ---------------------------------------------------------------- escenas
const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const camina = t < M.señor + 0.6 ? t * 1.6 : undefined;
  const lx = interpolate(t, [0.3, M.señor + 0.6], [1300, 840], clamp);
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[0, 1.12, 540, 1000], [M.señor, 1.0, 540, 1000], [M.chatarra, 1.0, 540, 1000], [M.dos4 - 0.3, 1.0, 540, 1000], [M.dos4 + 0.6, 1.15, 540, 900], [ESC.quien.inicio, 1.2, 540, 900]]}>
        <Paris y0={1420} hora="tarde" />
        <Torre x={480} y={1430} k={1.02} cartel={at(M.desarmarla - 0.2, 0.5)} f={f} />
        {t > M.chatarra - 0.3 && (
          <g opacity={at(M.chatarra - 0.3, 0.4)}>
            <Chatarra x={170} y={1640} k={0.8} />
          </g>
        )}
        <Lustig x={lx} y={1590} k={1.0} camina={camina} gesto={t > M.señor + 0.5 ? "ofrece" : "nada"} bastón />
      </Dibujo>
      <Chip en={M.señor - 0.1} hasta={M.chatarra - 0.3} x={540} y={430} fondo={ORO} color="#111" tam={56}>🎩 “¿LE INTERESA LA TORRE?”</Chip>
      <Texto en={M.chatarra - 0.05} hasta={M.chiste - 0.2} top={420} tam={112}>
        ¿COMO
        <br />
        <Caja>CHATARRA?</Caja>
      </Texto>
      <Chip en={M.chiste - 0.1} hasta={M.verdad4 - 0.2} x={540} y={450} tam={60}>😂 ¿UN CHISTE?</Chip>
      <Texto en={M.verdad4 - 0.1} top={400} tam={112}>
        LA VENDIÓ
        <br />
        <Caja>DE VERDAD</Caja>
      </Texto>
      <Sello en={M.dos4} texto="¡DOS VECES!" x={540} y={780} rot={-7} tam={104} color={ORO} />
      {t < 0.8 && <AbsoluteFill style={{ background: "#000", opacity: 1 - t / 0.8 }} />}
    </AbsoluteFill>
  );
};

const Quien: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.quien.inicio, 1.0, 540, 1100], [M.estafadores - 0.2, 1.08, 540, 1100], [M.estafador8, 1.25, 540, 1050], [ESC.torre.inicio, 1.3, 540, 1050]]}>
        <FondoFoco />
        <Lustig x={540} y={1860} k={1.85} gesto={t > M.llamaba - 0.2 && t < M.idiomas ? "saluda" : t > M.estafador8 ? "sobre" : "nada"} billetes={1} cejas={t > M.estafadores ? "feliz" : "normal"} boca={t > M.estafadores ? "sonrisa" : "picara"} />
      </Dibujo>
      <Chip en={M.lustig5 - 0.2} hasta={M.idiomas - 0.3} x={540} y={430} fondo={MAGENTA} tam={66}>VICTOR LUSTIG</Chip>
      <Chip en={M.idiomas - 0.1} hasta={M.estafadores - 0.3} x={540} y={430} tam={52}>🗣 HABLABA VARIOS IDIOMAS</Chip>
      <Chip en={M.millonario - 0.1} hasta={M.estafadores - 0.3} x={540} y={545} tam={52}>💼 SE VESTÍA COMO UN MILLONARIO</Chip>
      <Chip en={M.conde - 0.1} hasta={M.estafadores - 0.3} x={540} y={660} fondo={ORO} color="#111" tam={54}>👑 “EL CONDE” (NO ERA CONDE)</Chip>
      <Sello en={M.estafadores} hasta={M.estafador8 - 0.2} texto="ESTAFADOR" x={540} y={520} rot={-7} tam={120} color={SANGRE} />
      <Chip en={M.estafador8 - 0.1} x={540} y={430} fondo={ORO} color="#111" tam={44}>ESTAFADOR = TE ENGAÑA PARA QUEDARSE</Chip>
      <Chip en={M.estafador8 + 0.2} x={540} y={530} fondo={ORO} color="#111" tam={44}>CON TU PLATA 💸</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const TorreEsc: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const diario = t > M.diario - 0.3;
  return (
    <AbsoluteFill>
      {!diario && (
        <Dibujo pasos={[[ESC.torre.inicio, 1.0, 540, 1100], [M.feria, 1.0, 540, 1100], [M.oxidada - 0.2, 1.0, 540, 1100], [M.oxidada + 0.6, 1.5, 540, 900], [M.diario, 1.55, 540, 900]]}>
          <Paris y0={1500} hora="dia" />
          <Torre x={540} y={1510} k={1.08} oxido={at(M.oxidada - 0.2, 0.8)} f={f} />
        </Dibujo>
      )}
      {diario && (
        <Dibujo pasos={[[M.diario - 0.3, 1.0, 540, 1000], [M.idea - 0.2, 1.05, 540, 1000], [ESC.paso1.inicio, 1.12, 540, 1000]]}>
          <FondoFoco color="#2a2018" />
          <Diario x={540} y={1060} k={1.25} rot={-3} titulo="LA TOUR EIFFEL" subtitulo="RÉPARATIONS TRÈS CHÈRES" />
        </Dibujo>
      )}
      <Chip en={M.cien - 0.1} hasta={M.feria - 0.3} x={540} y={430} fondo={ORO} color="#111" tam={58}>📅 1925 · PARÍS, FRANCIA</Chip>
      <Chip en={M.feria - 0.1} hasta={M.oxidada - 0.3} x={540} y={430} tam={50}>🎡 HECHA PARA LA FERIA DE 1889</Chip>
      <Chip en={M.siempre - 0.1} hasta={M.oxidada - 0.3} x={540} y={545} fondo={ORO} color="#111" tam={50}>⏳ PERMISO ORIGINAL: 20 AÑOS</Chip>
      <Chip en={M.oxidada - 0.1} hasta={M.diario - 0.3} x={540} y={430} fondo={NARANJA} color="#111" tam={56}>🟠 OXIDADA</Chip>
      <Chip en={M.plata11 - 0.1} hasta={M.diario - 0.3} x={540} y={545} tam={56}>💸 ARREGLARLA = CARÍSIMO</Chip>
      <Sello en={M.idea} texto="💡 UNA IDEA…" x={540} y={560} rot={-7} tam={100} color={ORO} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Paso1: React.FC = () => {
  const t = useT();
  const at = useAt();
  const doc = t > M.papeles - 0.3;
  return (
    <AbsoluteFill>
      {!doc && (
        <Dibujo pasos={[[ESC.paso1.inicio, 1.0, 540, 1100], [M.jefe, 1.15, 540, 1050], [M.papeles, 1.2, 540, 1050]]}>
          <FondoFoco color="#1f2233" />
          <Lustig x={540} y={1800} k={1.6} gesto="papel" cejas={t > M.jefe ? "feliz" : "normal"} />
        </Dibujo>
      )}
      {doc && (
        <Dibujo pasos={[[M.papeles - 0.3, 1.0, 540, 1050], [M.sellos, 1.1, 600, 1200], [ESC.paso2.inicio, 1.15, 600, 1200]]}>
          <FondoFoco color="#2a2018" />
          <Documento x={540} y={1050} k={1.15} rot={-2} firma={at(M.firmas - 0.2, 0.9)} sello={at(M.sellos - 0.1, 0.3)} />
        </Dibujo>
      )}
      <BarraPasos n={1} />
      <Chip en={M.paso1 - 0.1} hasta={M.jefe - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={56}>🎭 DISFRAZARSE</Chip>
      <Chip en={M.jefe - 0.1} hasta={M.papeles - 0.3} x={540} y={450} tam={44}>“SUBDIRECTOR DE CORREOS Y TELÉGRAFOS”</Chip>
      <Chip en={M.jefe + 0.4} hasta={M.papeles - 0.3} x={540} y={560} fondo={SANGRE} tam={50}>✗ CARGO FALSO</Chip>
      <Chip en={M.papeles - 0.1} x={540} y={450} tam={50}>📜 PAPELES FALSOS QUE PARECEN REALES</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const VENDEDORES: [number, string, "bombin" | "fedora", number][] = [
  [130, "#4a5a3a", "bombin", 0.4],
  [320, "#5a4a6a", "fedora", 0],
  [760, "#6a4a32", "bombin", 1],
  [950, "#3a4a5a", "fedora", 0.5],
];

const Reunion: React.FC<{ susurra?: boolean; felices?: boolean }> = ({ susurra, felices }) => (
  <g>
    <Salon />
    {VENDEDORES.map(([x, traje, sombrero, panza], i) => (
      <Caballero key={i} x={x} y={1560} k={0.78} traje={traje} sombrero={sombrero} panza={panza} bigote={i % 2 === 1} cejas={felices ? "feliz" : "normal"} boca={felices ? "sonrisa" : "seria"} mira={x < 540 ? 1 : -1} />
    ))}
    <Lustig x={540} y={1600} k={0.92} gesto={susurra ? "susurra" : "señala"} />
    <Mesa y={1330} />
  </g>
);

const Paso2: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.paso2.inicio, 1.0, 540, 1050], [M.hierro, 1.0, 540, 1050], [M.secreto19, 1.3, 540, 1000], [M.trampa - 0.2, 1.3, 540, 1000], [M.trampa + 0.4, 1.05, 540, 1050]]}>
        <Reunion susurra={t > M.secreto19 - 0.3 && t < M.trampa} felices={t > M.hierro - 0.2} />
      </Dibujo>
      <BarraPasos n={2} />
      <Chip en={M.paso2 - 0.1} hasta={M.vendedores - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={56}>🤫 LA REUNIÓN SECRETA</Chip>
      <Chip en={M.vendedores - 0.1} hasta={M.gobierno18 - 0.3} x={540} y={450} tam={50}>5 VENDEDORES DE CHATARRA</Chip>
      <Chip en={M.hotel - 0.1} hasta={M.gobierno18 - 0.3} x={540} y={560} fondo={ORO} color="#111" tam={50}>🏨 HOTEL DE CRILLON (DE LUJO)</Chip>
      <Chip en={M.hierro - 0.1} hasta={M.secreto19 - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={52}>⛓ ≈ 7.000 TONELADAS DE HIERRO</Chip>
      <Sello en={M.secreto19} hasta={M.trampa - 0.2} texto="🤫 SECRETO" x={540} y={560} rot={-7} tam={110} color={MAGENTA} />
      <Texto en={M.trampa - 0.1} top={420} tam={110}>
        LA <Caja>TRAMPA</Caja>
      </Texto>
      <Chip en={M.preguntar - 0.2} x={540} y={600} tam={46}>NADIE PREGUNTA SI ES VERDAD ✗📞</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Paso3: React.FC = () => {
  const t = useT();
  const at = useAt();
  const xs = [250, 400, 690, 830, 960];
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.paso3.inicio, 1.0, 540, 1100], [M.torre22, 0.95, 540, 1100], [M.miró, 1.0, 560, 1300], [M.eligió - 0.2, 1.0, 560, 1300], [M.eligió + 0.4, 1.65, 690, 2200], [ESC.paso4.inicio, 1.7, 690, 2200]]}>
        <Paris y0={1700} hora="dia" edificios={false} />
        <Torre x={540} y={1710} k={1.45} f={0} />
        <Foco x={690} y={1730} p={at(M.eligió - 0.1, 0.4)} />
        {xs.map((x, i) =>
          i === 2 ? (
            <Poisson key={i} x={x} y={1730} k={0.5} cejas={t > M.importante ? "feliz" : "normal"} boca={t > M.importante ? "sonrisa" : "o"} />
          ) : (
            <Caballero key={i} x={x} y={1730} k={0.5} traje={VENDEDORES[i % 4][1]} sombrero={VENDEDORES[i % 4][2]} panza={VENDEDORES[i % 4][3]} boca="o" />
          ),
        )}
        <Lustig x={110} y={1740} k={0.55} gesto="señala" />
      </Dibujo>
      <BarraPasos n={3} />
      <Chip en={M.paso3 - 0.1} hasta={M.torre22 - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={56}>🎯 ELEGIR A LA VÍCTIMA</Chip>
      <Chip en={M.torre22 - 0.1} hasta={M.miró - 0.3} x={540} y={450} tam={50}>👀 “MIREN… TODO ESTE HIERRO”</Chip>
      <Chip en={M.miró - 0.1} hasta={M.eligió - 0.3} x={540} y={450} tam={50}>🔍 ¿QUIÉN ES EL MÁS FÁCIL?</Chip>
      <Chip en={M.poisson24 - 0.2} x={540} y={450} fondo={MAGENTA} tam={62}>ANDRÉ POISSON</Chip>
      <Chip en={M.nuevo - 0.1} x={540} y={570} tam={48}>🆕 NUEVO EN PARÍS</Chip>
      <Chip en={M.importante - 0.2} x={540} y={680} fondo={ORO} color="#111" tam={48}>⭐ QUERÍA SER IMPORTANTE</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const DosPersonas: React.FC<{ lg?: React.ComponentProps<typeof Caballero>["gesto"]; pg?: React.ComponentProps<typeof Caballero>["gesto"]; pc?: "normal" | "sospecha" | "feliz" | "triste"; pb?: "sonrisa" | "seria" | "o" | "picara"; billetes?: number }> = ({ lg = "nada", pg = "nada", pc = "normal", pb = "seria", billetes = 0 }) => (
  <g>
    <Salon />
    <Lustig x={320} y={1640} k={1.2} gesto={lg} mira={1} />
    <Poisson x={770} y={1640} k={1.2} gesto={pg} cejas={pc} boca={pb} mira={-1} billetes={billetes} />
  </g>
);

const Paso4: React.FC = () => {
  const t = useT();
  const at = useAt();
  const sospecha = t > M.sospechar - 0.2 && t < M.tranquilo - 0.1;
  const feliz = t > M.tranquilo - 0.1;
  return (
    <AbsoluteFill>
      <Dibujo pasos={[[ESC.paso4.inicio, 1.0, 540, 1150], [M.sospechar - 0.2, 1.0, 540, 1150], [M.sospechar + 0.4, 1.4, 760, 1150], [M.baja - 0.2, 1.4, 760, 1150], [M.baja + 0.5, 1.15, 540, 1150], [M.pensó - 0.2, 1.0, 600, 1100], [ESC.paso5.inicio, 1.0, 600, 1100]]}>
        <DosPersonas lg={t > M.baja - 0.2 && t < M.tranquilo ? "susurra" : "nada"} pg={t > M.ayudita && t < M.pensó ? "sobre" : "nada"} billetes={1} pc={sospecha ? "sospecha" : feliz ? "feliz" : "normal"} pb={feliz ? "sonrisa" : sospecha ? "seria" : "seria"} />
        <Globo x={600} y={700} p={at(M.pensó - 0.2, 0.4)} texto={["Si me pide coima…", "¡es un jefe de verdad!"]} desdeX={790} desdeY={1080} />
      </Dibujo>
      <BarraPasos n={4} />
      <Chip en={M.paso4 - 0.1} hasta={M.coima26 - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={56}>💰 LA COIMA</Chip>
      <Chip en={M.coima26 - 0.1} hasta={M.sospechar - 0.3} x={540} y={450} tam={44}>COIMA = PLATA A ESCONDIDAS</Chip>
      <Chip en={M.escondidas + 0.2} hasta={M.sospechar - 0.3} x={540} y={560} tam={44}>PARA QUE TE HAGAN UN FAVOR</Chip>
      <Sello en={M.sospechar} hasta={M.baja - 0.3} texto="🤨 ¿Y SI ES MENTIRA?" x={540} y={560} rot={-6} tam={80} color={NARANJA} />
      <Chip en={M.baja - 0.1} hasta={M.tranquilo - 0.3} x={540} y={450} tam={48}>🤫 “GANO POCO… ¿ME AYUDA?”</Chip>
      <Chip en={M.tranquilo - 0.1} hasta={M.pensó - 0.3} x={540} y={450} fondo={VERDE} color="#06210f" tam={56}>😌 POISSON SE CALMA</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Paso5: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const fase = t < M.valija - 0.3 ? 0 : t < M.tren - 0.3 ? 1 : t < M.nunca34 - 0.3 ? 2 : 3;
  return (
    <AbsoluteFill>
      {fase === 0 && (
        <Dibujo zoom={[1.0, 1.1]} oy={1150}>
          <DosPersonas lg="ofrece" pg="sobre" pb="sonrisa" pc="feliz" billetes={1} />
          {t > M.torre32 - 0.3 &&
            Array.from({ length: 6 }, (_, i) => {
              const q = Math.max(0, Math.min(1, (t - M.torre32 + 0.3 - i * 0.15) / 0.8));
              return q > 0 && q < 1 ? <Billete key={i} x={lerp(830, 500, q)} y={1120 - Math.sin(q * Math.PI) * 220} k={0.8} rot={q * 200} /> : null;
            })}
        </Dibujo>
      )}
      {fase === 1 && (
        <Dibujo pasos={[[M.valija - 0.3, 1.0, 540, 1100], [M.tren - 0.3, 1.12, 540, 1050]]}>
          <FondoFoco color="#1f2233" />
          <Valija x={540} y={1150} k={1.5} abierta={at(M.valija - 0.1, 0.5)} />
        </Dibujo>
      )}
      {fase === 2 && (
        <Dibujo zoom={[1.0, 1.05]} oy={1100}>
          <Paris y0={1500} hora="tarde" />
          <Torre x={200} y={1510} k={0.55} />
          <Tren x={interpolate(t, [M.tren - 0.3, M.nunca34], [-200, 1700], clamp)} y={1600} k={0.8} f={f} />
        </Dibujo>
      )}
      {fase === 3 && (
        <Dibujo pasos={[[M.nunca34 - 0.3, 1.0, 540, 1100], [ESC.otravez.inicio, 1.1, 540, 1000]]}>
          <Paris y0={1500} hora="noche" />
          <Torre x={540} y={1510} k={1.08} luces={0.6} f={f} />
        </Dibujo>
      )}
      <BarraPasos n={5} />
      <Chip en={M.paso5 - 0.1} hasta={M.coima32 - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={56}>🏃 ESCAPAR</Chip>
      <Chip en={M.coima32 - 0.1} hasta={M.valija - 0.3} x={540} y={450} tam={52}>💰 PAGA LA COIMA + LA TORRE</Chip>
      <Chip en={M.valija - 0.1} hasta={M.tren - 0.3} x={540} y={450} fondo={VERDE} color="#06210f" tam={52}>💼 ≈ 70.000 FRANCOS</Chip>
      <Chip en={M.tren - 0.1} hasta={M.nunca34 - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={56}>🚂 PARÍS → AUSTRIA</Chip>
      <Sello en={M.nadie34} texto="NUNCA FUE DE NADIE" x={540} y={560} rot={-6} tam={82} color={SANGRE} />
      <Fundido />
    </AbsoluteFill>
  );
};

const OtraVez: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const fase = t < M.denuncia - 0.3 ? 0 : t < M.volvió - 0.3 ? 1 : t < M.estados - 0.3 ? 2 : 3;
  return (
    <AbsoluteFill>
      {fase === 0 && (
        <Dibujo zoom={[1.1, 1.0]} oy={1000}>
          <Paris y0={1500} hora="noche" />
          <Torre x={540} y={1510} k={1.08} luces={0.6} f={f} />
        </Dibujo>
      )}
      {fase === 1 && (
        <Dibujo pasos={[[M.denuncia - 0.3, 1.0, 540, 1100], [M.volvió, 1.15, 540, 1080]]}>
          <FondoFoco color="#2a1a1e" />
          <Poisson x={540} y={1850} k={1.75} gesto="cara" cejas="triste" boca="seria" rubor={at(M.vergüenza - 0.3, 0.6)} />
        </Dibujo>
      )}
      {fase === 2 && (
        <Dibujo pasos={[[M.volvió - 0.3, 1.0, 540, 1100], [M.policía - 0.2, 1.0, 540, 1100], [M.policía + 0.5, 1.1, 540, 1100]]}>
          <Paris y0={1420} hora="dia" />
          <Torre x={480} y={1430} k={1.02} cartel={at(M.otra - 0.2, 0.5)} />
          <Lustig x={840} y={1590} k={1.0} gesto={t > M.policía ? "nada" : "ofrece"} cejas={t > M.policía ? "sospecha" : "normal"} boca={t > M.policía ? "o" : "picara"} />
          {t > M.policía - 0.5 && <Caballero x={interpolate(t, [M.policía - 0.5, M.policía + 0.6], [-150, 220], clamp)} y={1600} k={1.0} traje="#1f2c5a" sombrero="kepi" bigote gesto="señala" cejas="sospecha" boca="o" />}
        </Dibujo>
      )}
      {fase === 3 && (
        <Dibujo zoom={[1.0, 1.08]} oy={1200}>
          <Paris y0={1300} hora="dia" edificios={false} />
          <Mar y0={1300} f={f} />
          <Barco x={interpolate(t, [M.estados - 0.3, ESC.usa.inicio], [300, 760], clamp)} y={1420} k={0.9} f={f} />
        </Dibujo>
      )}
      <Texto en={M.loco - 0.1} hasta={M.denuncia - 0.3} top={420} tam={120}>
        LO MÁS
        <br />
        <Caja>LOCO…</Caja>
      </Texto>
      <Chip en={M.denuncia - 0.1} hasta={M.volvió - 0.3} x={540} y={450} tam={52}>🚫 NO FUE A LA POLICÍA</Chip>
      <Chip en={M.vergüenza - 0.1} hasta={M.volvió - 0.3} x={540} y={565} fondo={SANGRE} tam={56}>😳 LE DABA VERGÜENZA</Chip>
      <Sello en={M.otra} hasta={M.policía - 0.3} texto="¡OTRA VEZ!" x={540} y={560} rot={-7} tam={120} color={ORO} />
      <Chip en={M.policía - 0.1} hasta={M.estados - 0.3} x={540} y={450} fondo="#1f4fa8" tam={50}>👮 ESTA VEZ, ALGUIEN AVISÓ</Chip>
      <Chip en={M.estados - 0.1} x={540} y={450} fondo={ORO} color="#111" tam={54}>🚢 → ESTADOS UNIDOS</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Usa: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const fase = t < M.capone - 0.3 ? 0 : t < M.falsos - 0.3 ? 1 : t < M.escapó42 - 0.3 ? 2 : t < M.agarrar - 0.3 ? 3 : 4;
  return (
    <AbsoluteFill>
      {fase === 0 && (
        <Dibujo pasos={[[ESC.usa.inicio, 1.0, 540, 1100], [M.caja, 1.0, 540, 1100], [M.billetes39, 1.2, 540, 1050], [M.capone, 1.25, 540, 1050]]}>
          <FondoFoco color="#1f2233" />
          <CajaMagica x={540} y={1300} k={1.4} sale={at(M.billetes39 - 0.1, 0.8)} f={t > M.billetes39 - 0.5 ? f : 0} />
        </Dibujo>
      )}
      {fase === 1 && (
        <Dibujo pasos={[[M.capone - 0.3, 1.0, 540, 1150], [M.honestidad, 1.0, 540, 1150], [M.más40, 1.15, 600, 1100]]}>
          <Salon />
          <Lustig x={320} y={1640} k={1.2} gesto={t > M.entera - 0.3 && t < M.más40 ? "sobre" : "nada"} billetes={1} mira={1} cejas={t > M.más40 ? "feliz" : "normal"} boca={t > M.más40 ? "sonrisa" : "picara"} />
          <Caballero x={770} y={1640} k={1.2} traje="#5a5a66" sombrero="fedora" banda="#f2efe6" corbata="#f2efe6" panza={0.6} puro mira={-1} gesto={t > M.más40 - 0.3 ? "sobre" : "nada"} billetes={1} cejas={t > M.honestidad - 0.2 ? "feliz" : "sospecha"} boca={t > M.honestidad - 0.2 ? "sonrisa" : "seria"} />
        </Dibujo>
      )}
      {fase === 2 && (
        <Dibujo zoom={[1.0, 1.12]} oy={1100}>
          <FondoFoco color="#14261a" />
          {Array.from({ length: 30 }, (_, i) => {
            const y0 = ((t - M.falsos) * 300 + random(`by${i}`) * 1900) % 2000 - 100;
            return <Billete key={i} x={random(`bx${i}`) * 1080} y={y0} k={0.9} rot={random(`br${i}`) * 360 + t * 40} />;
          })}
        </Dibujo>
      )}
      {fase === 3 && (
        <Dibujo pasos={[[M.escapó42 - 0.3, 1.6, 560, 760], [M.escapó42, 1.7, 560, 818], [M.agarrar - 0.3, 1.7, 560, 1911]]}>
          <Escape baja={interpolate(t, [M.escapó42, M.agarrar - 0.3], [0, 1], clamp)} />
        </Dibujo>
      )}
      {fase === 4 && (
        <Dibujo pasos={[[M.agarrar - 0.3, 1.5, 560, 1000], [ESC.final.inicio, 1.7, 560, 1000]]}>
          <Alcatraz f={f} />
        </Dibujo>
      )}
      <Chip en={M.estafando - 0.1} hasta={M.caja - 0.3} x={540} y={450} tam={52}>🇺🇸 SIGUIÓ ESTAFANDO</Chip>
      <Chip en={M.caja - 0.1} hasta={M.capone - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={50}>📦 “LA CAJA QUE HACE BILLETES”</Chip>
      <Chip en={M.billetes39 + 0.3} hasta={M.capone - 0.3} x={540} y={565} fondo={SANGRE} tam={50}>✗ ERA UN TRUCO</Chip>
      <Chip en={M.capone - 0.2} hasta={M.falsos - 0.3} x={540} y={450} fondo={MAGENTA} tam={60}>AL CAPONE (GÁNSTER)</Chip>
      <Chip en={M.prestada - 0.1} hasta={M.entera - 0.3} x={540} y={565} tam={50}>💵 LE PRESTA $50.000</Chip>
      <Chip en={M.entera - 0.1} hasta={M.más40 - 0.3} x={540} y={565} tam={50}>↩ SE LOS DEVUELVE ENTEROS</Chip>
      <Chip en={M.más40 - 0.1} hasta={M.falsos - 0.3} x={540} y={565} fondo={VERDE} color="#06210f" tam={50}>🎁 CAPONE LE REGALA $5.000</Chip>
      <Chip en={M.falsos - 0.1} hasta={M.escapó42 - 0.3} x={540} y={450} fondo={VERDE} color="#06210f" tam={56}>💵 BILLETES FALSOS</Chip>
      <Sello en={M.atraparon} hasta={M.escapó42 - 0.3} texto="ATRAPADO · 1935" x={540} y={620} rot={-7} tam={100} color={SANGRE} />
      <Chip en={M.sábanas - 0.2} hasta={M.agarrar - 0.3} x={540} y={450} tam={50}>🛏 CUERDA DE SÁBANAS</Chip>
      <Chip en={M.alcatraz - 0.1} hasta={M.murió - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={54}>🏝 ALCATRAZ · 20 AÑOS DE CONDENA</Chip>
      <Chip en={M.murió - 0.1} x={540} y={450} tam={54}>✝ MURIÓ PRESO EN 1947</Chip>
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
      <Dibujo pasos={[[ESC.final.inicio, 1.2, 540, 900], [M.sigue, 1.0, 540, 1000], [M.increíble - 0.3, 1.0, 540, 1000], [M.acordate, 1.08, 540, 950], [lt.finVoz + 0.5, 1.12, 540, 950]]}>
        <Paris y0={1500} hora="noche" />
        <Torre x={540} y={1510} k={1.08} luces={at(ESC.final.inicio + 0.3, 1.2)} f={f} />
        <g opacity={interpolate(t, [M.increíble - 0.3, M.increíble + 0.3], [0, 1], clamp)}>
          <Lustig x={interpolate(t, [M.increíble - 0.3, lt.finVoz + 3], [760, 1200], clamp)} y={1600} k={1.0} camina={t * 1.4} bastón gesto={t > M.acordate ? "saluda" : "nada"} />
        </g>
      </Dibujo>
      <Texto en={M.torre45 - 0.2} hasta={M.sigue - 0.2} top={420} tam={112}>
        ¿Y LA <Caja>TORRE?</Caja>
      </Texto>
      <Chip en={M.sigue - 0.1} hasta={M.increíble - 0.3} x={540} y={450} fondo={VERDE} color="#06210f" tam={56}>✓ SIGUE AHÍ</Chip>
      <Sello en={M.dos46} hasta={M.increíble - 0.3} texto="VENDIDA 2 VECES" x={540} y={620} rot={-6} tam={92} color={ORO} />
      <Chip en={M.increíble - 0.1} hasta={M.acordate - 0.3} x={540} y={430} fondo={SANGRE} tam={54}>🚩 ALGO INCREÍBLE</Chip>
      <Chip en={M.secreto47 - 0.1} hasta={M.acordate - 0.3} x={540} y={545} fondo={SANGRE} tam={54}>🚩 EN SECRETO</Chip>
      <Chip en={M.apuro - 0.1} hasta={M.acordate - 0.3} x={540} y={660} fondo={SANGRE} tam={54}>🚩 CON APURO</Chip>
      <Texto en={M.acordate - 0.1} hasta={lt.finVoz + 0.3} top={400} tam={104}>
        ACORDATE DE LA
        <br />
        <Caja>TORRE EIFFEL</Caja>
      </Texto>
      <Fundido />
    </AbsoluteFill>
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
      <div style={{ position: "absolute", left: 40, top: 640, width: 1000, textAlign: "center", fontFamily: TITULO, color: "white" }}>
        <div style={{ fontSize: 62, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>SÉ SINCERO…</div>
        <div style={{ fontSize: 108, lineHeight: 1.2, marginTop: 8, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          ¿VOS TE LA
          <br />
          <Caja>HABRÍAS COMPRADO?</Caja>
        </div>
        <div style={{ fontSize: 46, marginTop: 30, color: "#fff4c4", fontFamily: MAQUINA, textShadow: contorno(3), opacity: Math.min(1, c * 1.5) }}>Would you have bought it?</div>
        <div style={{ fontSize: 58, marginTop: 30, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>COMENTÁ ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const COMO = "CÓMO VENDER LA TORRE";
const CAPITULOS: Record<string, string> = {
  gancho: "PARÍS · 1925", quien: "EL “CONDE”", torre: "UNA TORRE CON PROBLEMAS", paso1: COMO, paso2: COMO, paso3: COMO, paso4: COMO, paso5: COMO,
  otravez: "¿Y DESPUÉS?", usa: "EL FINAL DEL CONDE", final: "100 AÑOS DESPUÉS",
};
type Pastilla = [string, string, string];
const OK: Pastilla = ["✓ COMPROBADO", VERDE, "#06210f"];
const CONTADA: Pastilla = ["★ LA VERSIÓN MÁS CONTADA", "#7de3ff", "#04212b"];
const CERTEZA: Record<string, Pastilla | undefined> = {
  quien: OK, torre: OK, paso1: CONTADA, paso2: CONTADA, paso3: CONTADA, paso4: CONTADA, paso5: CONTADA, otravez: CONTADA, usa: OK, final: OK,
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
  gancho: Gancho, quien: Quien, torre: TorreEsc, paso1: Paso1, paso2: Paso2, paso3: Paso3, paso4: Paso4, paso5: Paso5, otravez: OtraVez, usa: Usa, final: Final,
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
        <Paris y0={1560} hora="tarde" />
        <Torre x={430} y={1570} k={1.05} cartel={1} />
        <Caballero x={830} y={1830} k={0.95} traje="#1c1e28" sombrero="fedora" banda="#8b1a1a" bigote corbata="#b0202a" boca="picara" gesto="ofrece" bastón />
      </Lienzo>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 900, background: "linear-gradient(180deg, rgba(0,0,0,.85), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 420, background: "linear-gradient(0deg, rgba(0,0,0,.75), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, top: 60, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 72, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2 }}>HISTORIA REAL</div>
      </div>
      <div style={{ position: "absolute", left: 30, top: 200, width: 1020, textAlign: "center", fontFamily: TITULO, color: "white", lineHeight: 1.18 }}>
        <div style={{ fontSize: 104, textShadow: contorno(6) }}>EL HOMBRE QUE</div>
        <div style={{ fontSize: 104, textShadow: contorno(6) }}>VENDIÓ LA</div>
        <div style={{ fontSize: 150, marginTop: 10 }}><Caja>TORRE EIFFEL</Caja></div>
        <div style={{ fontSize: 60, color: ORO, textShadow: contorno(4), marginTop: 22 }}>…DOS VECES · PARÍS 1925</div>
        <div style={{ fontSize: 40, color: "#fff4c4", fontFamily: MAQUINA, textShadow: contorno(3), marginTop: 10 }}>The man who sold the Eiffel Tower</div>
      </div>
      <Firma />
    </AbsoluteFill>
  );
};
