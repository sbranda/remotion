/**
 * Reel "Acoustic Kitty, el gato espía de la CIA" (años 60): la CIA le pone un micrófono a un gato para escuchar
 * a los soviéticos. Imágenes de Seba (recreaciones hechas con IA en vertical 9:16) a pantalla completa con zoom lento.
 * Estilo "Misterio" con la etiqueta magenta HISTORIA REAL, subtítulos grandes con la palabra en caja magenta y
 * "@sebranda" abajo al centro. Debajo del capítulo, una pastilla dice si lo que se cuenta está comprobado o es dudoso.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import lt from "./linea-de-tiempo.json";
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

/**
 * Imagen a pantalla completa recortada a vertical. `x` es la posición horizontal del recorte (0 = borde izquierdo
 * de la imagen, 100 = borde derecho) y puede ir de un valor a otro durante la escena; `escala` hace un zoom lento.
 * `pasos` permite que el paneo se detenga en momentos clave: lista de [segundo absoluto, x].
 */
const Foto: React.FC<{ src: string; x?: [number, number]; pasos?: [number, number][]; escala?: [number, number]; origen?: string; y?: number; filtro?: string; opacidad?: number }> = ({
  src, x = [50, 50], pasos, escala = [1.02, 1.12], origen = "50% 50%", y = 50, filtro, opacidad = 1,
}) => {
  const f = useCurrentFrame();
  const abs = useAbs();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(f, [0, durationInFrames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const t = temblor(abs);
  const sc = lerp(escala[0], escala[1], p) + golpe(abs);
  const px = pasos
    ? interpolate(abs / FPS, pasos.map((q) => q[0]), pasos.map((q) => q[1]), { ...clamp, easing: Easing.inOut(Easing.cubic) })
    : lerp(x[0], x[1], p);
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: opacidad }}>
      <Img
        src={staticFile(`imagenes/${src}.jpg`)}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${px}% ${y}%`, transformOrigin: origen, filter: filtro, transform: `translate(${t.x}px, ${t.y}px) scale(${sc})` }}
      />
    </AbsoluteFill>
  );
};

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

/** Línea magenta que recorre un camino (el cable escondido hasta la cola). */
const Cable: React.FC<{ en: number; d: string; dur?: number }> = ({ en, d, dur = 1.6 }) => {
  const at = useAt();
  const p = at(en, dur);
  if (p <= 0) return null;
  return (
    <Lienzo>
      <path d={d} fill="none" stroke={MAGENTA} strokeWidth={22} strokeLinecap="round" opacity={0.35} strokeDasharray={3000} strokeDashoffset={3000 * (1 - p)} filter="url(#blurSuave)" />
      <path d={d} fill="none" stroke="#ff7aa3" strokeWidth={8} strokeLinecap="round" strokeDasharray={3000} strokeDashoffset={3000 * (1 - p)} />
    </Lienzo>
  );
};

// posiciones sobre las imágenes (se ajustan cuando llegan las imágenes definitivas)
const OREJA_GANCHO = { x: 640, y: 760 };
const OREJA_OPERACION = { x: 560, y: 900 };
const CABLE_ANTENA = "M 380 820 C 480 860, 620 880, 760 900 S 900 760, 930 560";
const OREJA_FINAL = { x: 790, y: 640 };

// ---------------------------------------------------------------- escenas
const Gancho: React.FC = () => {
  const abs = useAbs();
  return (
    <AbsoluteFill>
      <Foto src="1-gato" escala={[1.02, 1.3]} origen="55% 45%" />
      <Anillo en={M.micrófono - 0.05} x={OREJA_GANCHO.x} y={OREJA_GANCHO.y} />
      <Texto en={M.cia3 - 0.05} top={420} tam={130}>
        UN GATO
        <br />
        <Caja>ESPÍA</Caja>
      </Texto>
      {abs < s(0.8) && <AbsoluteFill style={{ background: "#000", opacity: 1 - abs / s(0.8) }} />}
    </AbsoluteFill>
  );
};

const Guerra: React.FC = () => (
  <AbsoluteFill>
    <Foto src="2-guerra" escala={[1.15, 1.02]} />
    <Chip en={M.sesenta - 0.1} hasta={M.armas - 0.3} x={540} y={330} fondo={ORO} color="#111" tam={56}>📍 AÑOS 60 · HACE UNOS 60 AÑOS</Chip>
    <Chip en={M.armas - 0.3} hasta={M.fría - 0.3} x={540} y={330} tam={56}>ESTADOS UNIDOS ⚔ UNIÓN SOVIÉTICA</Chip>
    <Texto en={M.fría - 0.05} top={420} tam={130}>
      GUERRA
      <br />
      <Caja>FRÍA</Caja>
    </Texto>
    <Fundido />
  </AbsoluteFill>
);

const Cia: React.FC = () => (
  <AbsoluteFill>
    <Foto src="3-espias" escala={[1.02, 1.18]} origen="50% 55%" />
    <Chip en={M.grupo - 0.1} hasta={M.problema9 - 0.3} x={540} y={330} fondo={ORO} color="#111" tam={56}>CIA = LOS ESPÍAS DE EE.UU.</Chip>
    <Chip en={M.escuchar - 0.1} hasta={M.problema9 - 0.3} x={540} y={450} tam={52}>🎧 OBJETIVO: ESCUCHAR A LOS SOVIÉTICOS</Chip>
    <Sello en={M.atención} texto="DEMASIADO VISIBLE" x={540} y={460} rot={-6} tam={84} color={NARANJA} />
    <Fundido />
  </AbsoluteFill>
);

const Idea: React.FC = () => (
  <AbsoluteFill>
    <Foto src="4-idea" escala={[1.04, 1.2]} />
    <Texto en={M.gato11 - 0.6} hasta={M.acoustic - 0.3} top={400} tam={112}>
      ¿QUIÉN SE FIJA
      <br />
      EN UN <Caja>GATO</Caja>?
    </Texto>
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

const Paso1: React.FC = () => (
  <AbsoluteFill>
    <Foto src="5-operacion" escala={[1.02, 1.22]} origen={`${(OREJA_OPERACION.x / 1080) * 100}% ${(OREJA_OPERACION.y / 1920) * 100}%`} />
    <BarraPasos n={1} />
    <Texto en={ESC.paso1.inicio + 0.3} hasta={M.veterinario - 0.2} top={460} tam={120}>
      LA <Caja>OPERACIÓN</Caja>
    </Texto>
    <Chip en={M.anestesia - 0.1} hasta={M.micrófono16 - 0.3} x={540} y={450} tam={50}>😴 ANESTESIA = DORMIR SIN DOLOR</Chip>
    <Chip en={M.micrófono16 - 0.1} x={540} y={450} fondo={ORO} color="#111" tam={56}>🎤 MICRÓFONO EN LA OREJA</Chip>
    <Anillo en={M.oreja16 - 0.05} x={OREJA_OPERACION.x} y={OREJA_OPERACION.y} r={60} />
    <Fundido />
  </AbsoluteFill>
);

const Paso2: React.FC = () => (
  <AbsoluteFill>
    <Foto src="6-antena" escala={[1.04, 1.1]} />
    <BarraPasos n={2} />
    <Texto en={ESC.paso2.inicio + 0.3} hasta={M.cabeza - 0.2} top={460} tam={120}>
      EL <Caja>TRANSMISOR</Caja>
    </Texto>
    <Chip en={M.cabeza - 0.1} hasta={M.cable - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={54}>📻 RADIO CHIQUITA ≈ 2 CM</Chip>
    <Chip en={M.cable - 0.1} hasta={M.antena - 0.3} x={540} y={450} tam={52}>〰 CABLE ESCONDIDO EN EL PELO</Chip>
    <Cable en={M.cable} d={CABLE_ANTENA} dur={2.2} />
    <Sello en={M.antena} texto="COLA = ANTENA" x={540} y={500} rot={-6} tam={96} color={ORO} />
    <Fundido />
  </AbsoluteFill>
);

const Paso3: React.FC = () => (
  <AbsoluteFill>
    <Foto src="7-entrenar" escala={[1.02, 1.15]} />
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

const Plata: React.FC = () => (
  <AbsoluteFill>
    <Foto src="8-laboratorio" escala={[1.02, 1.16]} />
    <Chip en={M.operaron - 0.1} hasta={M.años - 0.3} x={540} y={330} tam={50}>✂ OTRA OPERACIÓN (SEGÚN UN EXAGENTE)</Chip>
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

const Mision: React.FC = () => (
  <AbsoluteFill>
    <Foto src="9-camioneta" escala={[1.18, 1.02]} />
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

const Taxi: React.FC = () => {
  const abs = useAbs();
  const at = useAt();
  const faros = interpolate(abs, [s(M.taxi - 0.5), s(M.taxi), s(M.taxi + 0.25)], [0, 1, 0], clamp);
  const negro = at(M.taxi + 0.2, 0.3);
  return (
    <AbsoluteFill>
      <Foto src="10-taxi" escala={[1.0, 1.35]} origen="50% 60%" />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 70%, #fff8d0, rgba(255,248,208,0) 70%)", opacity: faros }} />
      <AbsoluteFill style={{ background: "#000", opacity: 0.88 * negro }} />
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
    <Foto src="11-marchetti" escala={[1.02, 1.15]} />
    <Ficha en={M.marchetti - 0.1} lineas={["DECLARACIÓN", "VICTOR MARCHETTI", "EXAGENTE DE LA CIA:", "\"LO ATROPELLÓ", "UN TAXI\""]} x={170} y={340} ancho={740} rot={-2} tam={50} />
    <Sello en={M.no36} texto="DUDOSO" x={560} y={760} rot={-10} tam={110} color={NARANJA} />
    <Fundido entrada={14} />
  </AbsoluteFill>
);

const Otra: React.FC = () => {
  const at = useAt();
  const tacha = at(M.feliz, 0.5);
  return (
    <AbsoluteFill>
      <Foto src="12-feliz" escala={[1.02, 1.14]} />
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
    <Foto src="13-papel" escala={[1.04, 1.2]} />
    <Sello en={M.papel - 0.1} hasta={M.entrenar - 0.3} texto="TOP SECRET · 1967" x={540} y={420} rot={-7} tam={86} color={SANGRE} />
    <Chip en={M.después - 0.2} hasta={M.entrenar - 0.3} x={540} y={560} tam={48}>SE CONOCIÓ EN 2001</Chip>
    <Censura en={M.papel} />
    <Ficha en={M.entrenar - 0.2} lineas={["CIA · MARZO DE 1967", "LOS GATOS SE PUEDEN", "ENTRENAR PARA IR", "DISTANCIAS CORTAS...", "PERO NO SERÍA", "PRÁCTICO."]} x={150} y={340} ancho={780} rot={-2} tam={52} />
    <Sello en={M.cerró} texto="CERRADO" x={560} y={940} rot={-10} tam={120} color={SANGRE} />
    <Fundido />
  </AbsoluteFill>
);

const Final: React.FC = () => (
  <AbsoluteFill>
    <Foto src="14-mirada" escala={[1.0, 1.45]} origen="50% 40%" />
    <Texto en={M.tranquilo - 0.05} hasta={M.probablemente - 0.2} top={420} tam={118}>
      NO TE ESTÁ
      <br />
      <Caja>ESPIANDO</Caja>
    </Texto>
    <Texto en={M.probablemente + 0.1} hasta={lt.finVoz + 0.3} top={420} tam={130}>
      <Caja>¿O SÍ?</Caja>
    </Texto>
    <Anillo en={M.probablemente + 0.3} hasta={lt.finVoz + 0.4} x={OREJA_FINAL.x} y={OREJA_FINAL.y} r={60} />
    <Fundido />
  </AbsoluteFill>
);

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
          🎨 IMAGEN RECREADA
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
      <Img src={staticFile("imagenes/portada.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 60%" }} />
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
