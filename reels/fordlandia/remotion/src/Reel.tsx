/**
 * Reel "Fordlandia" (Amazonas, 1928-1945): la ciudad yanqui que Henry Ford levantó en la selva para tener su propia goma.
 * Todas las escenas están dibujadas en SVG (src/dibujos.tsx), con zoom lento y paneos de cámara. Estilo "Misterio" con la
 * etiqueta magenta HISTORIA REAL, subtítulos grandes con la palabra en caja magenta, traducción al inglés debajo y
 * "@sebranda" abajo al centro. El fracaso se explica en 3 errores.
 */
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import lt from "./linea-de-tiempo.json";
import ingles from "./ingles.json";
import {
  Alumno, Arbol, Auto, Barco, Billete, Calor, Casita, Comedor, Edificio, Farolitos, Follaje, Foto, Globo, Golf, Hoja, Hongo, Lancha, Lupa, Martillo, Mesa, Olla, Persona, Plato, Reloj, Rueda,
  Selva, Sudamerica, Tajo, Torre,
} from "./dibujos";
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
/** Henry Ford dibujado de forma genérica: traje oscuro y pelo blanco. */
const Ford: React.FC<Omit<React.ComponentProps<typeof Persona>, "ropa">> = (p) => <Persona ropa="traje" color="#2c3a4e" pelo="#e6e2da" {...p} />;
const PIELES = ["#b97a50", "#8a5636", "#d49a6a", "#6f4630", "#c08860"];
const CAMISAS = ["#d9c08a", "#6a8ab0", "#c8693f", "#7f9a5a", "#e6dcc4"];
const Obrero: React.FC<{ i: number } & React.ComponentProps<typeof Persona>> = ({ i, ...p }) => <Persona piel={PIELES[i % 5]} color={CAMISAS[i % 5]} pelo="#1c1412" {...p} />;

/** Vajilla que vuela por el aire desde el centro. */
const Vuelan: React.FC<{ t: number; desde: number }> = ({ t, desde }) => (
  <g>
    {Array.from({ length: 16 }, (_, i) => {
      const q = (t - desde - (i % 8) * 0.28) / 1.5;
      if (q < 0) return null;
      const v = q % 1, dx = (((i * 7) % 16) / 15 - 0.5) * 1500, x = 540 + dx * v, y = 1430 - Math.sin(v * Math.PI) * (420 + random(`vy${i}`) * 260) + v * 60;
      if (q > 3) return null;
      return i % 3 === 0 ? <Olla key={i} x={x} y={y} k={0.85} rot={v * 500} /> : i % 3 === 1 ? <Plato key={i} x={x} y={y} k={0.62} rot={v * 700} /> : <path key={i} d="M -30 -18 L 34 -6 L 6 32 Z" fill="#d6f1f8" stroke="#2a1d16" strokeWidth={4} transform={`translate(${x}, ${y}) rotate(${v * 900})`} />;
    })}
  </g>
);

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.casitas - 0.35 ? "selva" : t < M.ford3 - 0.9 ? "ciudad" : t < M.rompieron - 0.4 ? "ford" : t < M.gano - 1.0 ? "plato" : "hongo";
  return (
    <AbsoluteFill>
      {etapa === "selva" && (
        <Dibujo pasos={[[0, 1.18, 540, 1250], [M.ciudad1, 1.0, 540, 1200], [M.casitas, 1.06, 540, 1200]]}>
          <Selva y0={1330} f={f} />
          <Ford x={540} y={1590} k={0.95} boca={t > M.ciudad1 - 0.3 ? "sonrisa" : "seria"} cejas={t > M.ciudad1 - 0.3 ? "feliz" : "normal"} gesto={t > M.ciudad1 - 0.3 ? "levanta" : "nada"} />
          {t < M.ciudad1 && Array.from({ length: 9 }, (_, i) => { const q = (f / 70 + i / 9) % 1; return <Billete key={i} x={90 + i * 112} y={760 + q * 760} k={0.75} rot={Math.sin(q * 9 + i) * 40} />; })}
          <Follaje f={f} cierra={1 - at(0, 1.6)} />
        </Dibujo>
      )}
      {etapa === "ciudad" && (
        <Dibujo pasos={[[M.casitas - 0.35, 1.0, 540, 1250], [M.ford3, 1.08, 540, 1250]]}>
          <Selva y0={1310} f={f} />
          <Torre x={900} y={1330} k={0.82} />
          <Edificio x={560} y={1400} k={0.9 * at(M.cine2 - 0.4, 0.35)} cartel="CINE" icono="🎬" color="#f2c9a0" />
          {[170, 900].map((x, i) => <Casita key={x} x={x} y={1450 + i * 10} k={0.72 * at(M.casitas - 0.3 + i * 0.2, 0.35)} />)}
          <Golf x={530} y={1530} k={1.0 * at(M.golf - 0.3, 0.3)} f={f} />
        </Dibujo>
      )}
      {etapa === "ford" && (
        <Dibujo pasos={[[M.ford3 - 0.9, 1.0, 540, 1200], [M.mal3 - 0.2, 1.05, 540, 1200], [M.rompieron - 0.4, 1.14, 540, 1200]]}>
          <Selva y0={1330} f={f} hora={t > M.mal3 ? "gris" : "dia"} />
          <Casita x={210} y={1500} k={0.85} />
          <Auto x={810} y={1530} k={0.95} f={t < M.mal3 ? f : 0} />
          <Ford x={470} y={1570} k={1.12} boca={t > M.mal3 ? "o" : "sonrisa"} cejas={t > M.mal3 ? "pena" : "feliz"} gesto={t > M.mal3 ? "cabeza" : "señala"} />
        </Dibujo>
      )}
      {etapa === "plato" && (
        <Dibujo pasos={[[M.rompieron - 0.4, 1.0, 540, 1200], [M.gano - 1.0, 1.12, 540, 1200]]}>
          <Comedor y0={1400} f={f} />
          <Mesa x={540} y={1480} ancho={820} rot={-6} />
          <Vuelan t={t} desde={M.rompieron - 0.4} />
        </Dibujo>
      )}
      {etapa === "hongo" && (
        <Dibujo pasos={[[M.gano - 1.0, 1.0, 540, 1150], [M.ve4 - 0.8, 1.0, 540, 1150], [ESC.idea.inicio, 1.16, 500, 1080]]}>
          <Selva y0={1500} f={f} hora="noche" />
          <Hoja x={90} y={1300} k={1.8} rot={-10} p={at(M.gano, 2.5)} />
          <g transform={`translate(${lerp(260, 0, at(M.gano - 0.8, 0.8))}, ${lerp(300, 0, at(M.gano - 0.8, 0.8))})`}><Lupa x={500} y={1090} r={250}><Hoja x={-520} y={150} k={3} rot={-10} p={0.6} />{t > M.gano + 0.2 && <Hongo x={0} y={0} k={1.05 * at(M.gano + 0.2, 0.4)} f={f} />}</Lupa></g>
        </Dibujo>
      )}
      <Texto en={-1} hasta={M.ciudad1 - 0.4} top={400} tam={112}>¿TU PROPIA CIUDAD<br /><Caja>EN LA SELVA?</Caja></Texto>
      <Chip en={M.ciudad1 - 0.1} hasta={M.casitas - 0.5} x={540} y={430} fondo={ORO} color="#111" tam={58}>📍 EN EL AMAZONAS</Chip>
      <Chip en={M.ford3 - 0.1} hasta={M.mal3 - 0.3} x={540} y={430} tam={58}>🚗 HENRY FORD</Chip>
      <Sello en={M.mal3} hasta={M.rompieron - 0.5} texto="TODO MAL" x={540} y={490} rot={-6} tam={140} color="#ff5a6a" />
      <Sello en={M.plato4 - 0.1} hasta={M.gano - 1.1} texto="¿POR UN PLATO?" x={540} y={490} rot={-5} tam={110} color={ORO} />
      <Texto en={M.gano} top={410} tam={104}>¿QUIÉN <Caja>LE GANÓ?</Caja></Texto>
    </AbsoluteFill>
  );
};

const Idea: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.arbol6 - 0.9 ? "autos" : t < M.otros7 - 1.6 ? "tajo" : t < M.plantar - 1.2 ? "lejos" : t < M.barcos - 0.7 ? "plan" : "barco";
  const n = Math.floor(interpolate(t, [M.millones - 0.6, M.millones + 0.5], [3, 9], clamp));
  const viaje = (((t - M.otros7) / 2.6) % 1 + 1) % 1;
  return (
    <AbsoluteFill>
      {etapa === "autos" && (
        <Dibujo pasos={[[ESC.idea.inicio, 1.0, 540, 1200], [M.ruedas - 0.7, 1.0, 540, 1200], [M.ruedas, 1.0, 540, 1200]]}>
          <FondoFoco color="#26384a" />
          {t < M.ruedas - 0.7 ? (
            <g>
              {Array.from({ length: n }, (_, i) => { const fila = Math.floor(i / 3); return <Auto key={i} x={((i % 3) * 420 + fila * 150 + f * 3) % 1460 - 180} y={1010 + fila * 230} k={0.72} f={f} color={["#23262e", "#1b2430", "#2c2622"][fila % 3]} />; })}
            </g>
          ) : (
            <g><Rayos x={540} y={1180} f={f} /><Rueda x={540} y={1180} k={3.1 * (0.6 + 0.4 * at(M.ruedas - 0.7, 0.4))} rot={f * 2} /></g>
          )}
        </Dibujo>
      )}
      {etapa === "tajo" && (
        <Dibujo pasos={[[M.arbol6 - 0.9, 1.0, 540, 1150], [M.tajito - 0.6, 1.0, 540, 1150], [M.leche, 1.1, 600, 1150], [M.otros7 - 1.6, 1.22, 700, 1230]]}>
          {t < M.tajito - 0.7 ? (
            <g><Selva y0={1330} f={f} /><Arbol x={230} y={1420} k={1.1} f={f} i={2} /><Arbol x={860} y={1400} k={1.0} f={f} i={4} /><Arbol x={540} y={1530} k={1.75} f={f} /></g>
          ) : (
            <g><Selva y0={1500} f={f} /><Tajo f={f} p={at(M.tajito - 0.2, 0.7)} l={at(M.leche - 0.4, 2.2)} />
              {t < M.leche - 0.2 && <g transform={`translate(${lerp(300, 760, at(M.tajito - 0.2, 0.7))}, ${lerp(900, 1150, at(M.tajito - 0.2, 0.7))}) rotate(28)`} stroke="#2a1d16" strokeWidth={6} strokeLinejoin="round"><path d="M 0 0 L 40 -40 L 190 -40 L 190 0 Z" fill="#dfe7ec" /><rect x={186} y={-50} width={150} height={56} rx={16} fill="#8a4f2c" /></g>}
            </g>
          )}
        </Dibujo>
      )}
      {etapa === "lejos" && (
        <Dibujo pasos={[[M.otros7 - 1.6, 1.0, 540, 1150], [M.plantar - 1.2, 1.06, 540, 1150]]}>
          <rect x={-600} y={-400} width={2280} height={2720} fill="#2f7fa8" />
          {Array.from({ length: 30 }, (_, i) => <path key={i} d="M 0 0 q 18 -14 36 0 t 36 0" stroke="#fff" strokeWidth={5} opacity={0.25} fill="none" transform={`translate(${random(`ox${i}`) * 1100}, ${700 + random(`oy${i}`) * 1000})`} />)}
          <path d="M 270 1020 Q 540 760 810 1190" stroke="#fff" strokeWidth={10} strokeDasharray="26 22" fill="none" opacity={0.9} />
          <circle cx={240} cy={1070} r={215} fill="#d8c48a" stroke="#2a1d16" strokeWidth={7} /><circle cx={820} cy={1220} r={225} fill="#6fae5a" stroke="#2a1d16" strokeWidth={7} />
          <Auto x={240} y={1130} k={0.62} f={0} />
          {[700, 780, 860, 940].map((x, i) => <Arbol key={x} x={x} y={1340 - (i % 2) * 30} k={0.52} f={f} i={i} />)}
          <text x={240} y={1220} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={52} fill="#2a1d16">EE. UU.</text><text x={820} y={1400} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={52} fill="#0f2c18">ASIA</text>
          {(() => { const q = 1 - viaje, a = (1 - q) ** 2, b = 2 * q * (1 - q), c = q * q; return <Rueda x={a * 270 + b * 540 + c * 810} y={a * 1020 + b * 760 + c * 1190} k={0.5} rot={-f * 8} />; })()}
        </Dibujo>
      )}
      {etapa === "plan" && (
        <Dibujo pasos={[[M.plantar - 1.2, 1.0, 540, 1200], [M.barcos - 0.7, 1.1, 540, 1200]]}>
          <FondoFoco color="#3a4a30" />
          <Ford x={300} y={1590} k={1.15} boca="sonrisa" cejas="feliz" gesto="señala" mira={1} />
          <g transform="translate(760, 1180) rotate(3)"><rect x={-235} y={-290} width={470} height={580} rx={14} fill="#f3ead2" stroke="#2a1d16" strokeWidth={8} /><g transform="translate(0, 20)"><Sudamerica x={0} y={-30} k={0.56} p={at(M.plantar, 0.4)} f={f} /></g></g>
          <Globo x={480} y={840} p={at(M.plantar - 0.4, 0.25)} texto={["¡Mis propios", "árboles!"]} desdeX={330} desdeY={960} ancho={280} tam={78} />
        </Dibujo>
      )}
      {etapa === "barco" && (
        <Dibujo pasos={[[M.barcos - 0.7, 1.0, 540, 1200], [ESC.ciudad.inicio, 1.08, 540, 1250]]}>
          <Selva y0={1330} f={f} rio />
          <Barco x={lerp(-260, 560, at(M.barcos - 0.7, 3.4))} y={1500} k={1.15} f={f} />
        </Dibujo>
      )}
      <Chip en={M.año5 - 0.1} hasta={M.ruedas - 0.8} x={540} y={430} fondo={ORO} color="#111" tam={62}>📅 1928</Chip>
      <Texto en={M.ruedas - 0.3} hasta={M.arbol6 - 1.0} top={410} tam={110}>HACE FALTA <Caja>GOMA</Caja></Texto>
      <Chip en={M.arbol6 - 0.1} hasta={M.tajito - 0.8} x={540} y={430} tam={58}>🌳 EL ÁRBOL DE LA GOMA</Chip>
      <Sello en={M.latex - 0.1} hasta={M.otros7 - 1.7} texto="LÁTEX" x={540} y={490} rot={-5} tam={140} color="#ffffff" />
      <Chip en={M.otros7 - 0.6} hasta={M.depender - 0.8} x={540} y={430} tam={56}>🚢 LA GOMA VENÍA DE LEJOS</Chip>
      <Chip en={M.depender - 0.3} hasta={M.plantar - 1.3} x={540} y={430} fondo={ORO} color="#111" tam={56}>“NO QUIERO DEPENDER DE NADIE”</Chip>
      <Chip en={M.barcos - 0.1} hasta={M.armar} x={540} y={430} tam={58}>🚢 RUMBO AL AMAZONAS</Chip>
      <Chip en={M.armar + 0.1} x={540} y={430} fondo={ORO} color="#111" tam={58}>📦 UNA CIUDAD PARA ARMAR</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Ciudad: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const pop = (m: number) => at(m - 0.25, 0.35);
  const tres = t > M.tres11 - 1.4;
  return (
    <AbsoluteFill>
      {!tres && (
        <Dibujo pasos={[[ESC.ciudad.inicio, 1.12, 540, 1200], [M.hospital10, 1.0, 540, 1200], [M.torre10 - 0.4, 1.0, 540, 1200], [M.tres11 - 1.4, 1.12, 860, 1000]]}>
          <Selva y0={1290} f={f} />
          <Torre x={900} y={1330} k={1.0 * pop(M.torre10)} />
          <Edificio x={230} y={1350} k={0.86 * pop(M.hospital10)} cartel="HOSPITAL" />
          <Edificio x={620} y={1360} k={0.8 * pop(M.escuela10)} cartel="ESCUELA" color="#f6d98a" />
          <Edificio x={420} y={1510} k={0.86 * pop(M.cine10)} cartel="CINE" icono="🎬" color="#f2c9a0" />
          <Casita x={870} y={1540} k={0.8 * pop(M.yanqui9)} /><Casita x={80} y={1550} k={0.62 * pop(M.yanqui9 + 0.2)} />
        </Dibujo>
      )}
      {tres && (
        <Dibujo pasos={[[M.tres11 - 1.4, 1.0, 540, 1200], [ESC.error1.inicio, 1.1, 540, 1200]]}>
          <Selva y0={1330} f={f} hora="tarde" />
          <Ford x={540} y={1600} k={1.0} boca="triste" cejas="pena" gesto="cabeza" />
          {[210, 540, 870].map((x, i) => <Marca key={x} tipo="no" x={x} y={920} tam={125} p={at(M.tres11 - 0.2 + i * 0.25, 0.25)} />)}
        </Dibujo>
      )}
      <Sello en={M.nacio} hasta={M.hospital10 - 0.5} texto="FORDLANDIA" x={540} y={490} rot={-4} tam={140} color={ORO} />
      <Chip en={M.torre10 - 0.1} hasta={M.tres11 - 1.5} x={400} y={430} tam={56}>💧 UNOS 50 METROS DE ALTO</Chip>
      <Texto en={M.tres11 - 0.1} top={400} tam={130}><Caja>3 ERRORES</Caja></Texto>
      <Fundido />
    </AbsoluteFill>
  );
};

const NOMBRES = ["🏠 LAS CASAS", "📋 LAS REGLAS", "🌳 LOS ÁRBOLES"];
/** Barra de los 3 errores. */
const BarraErrores: React.FC<{ n: number; en: number }> = ({ n, en }) => {
  const at = useAt();
  const e = at(en, 0.4);
  return (
    <div style={{ position: "absolute", left: 40, top: 330, width: 1000, display: "flex", gap: 12, opacity: e }}>
      {NOMBRES.map((nom, i) => {
        const k = i + 1;
        return (
          <div key={k} style={{ flex: 1, textAlign: "center", whiteSpace: "nowrap", fontFamily: TITULO, fontSize: 40, color: k <= n ? "#111" : "rgba(255,255,255,.6)", background: k < n ? "#f1ead8" : k === n ? ORO : "rgba(0,0,0,.55)", borderRadius: 14, padding: "8px 0 4px", boxShadow: k === n ? "0 0 0 4px #000" : undefined }}>
            {k}. {nom}
          </div>
        );
      })}
    </div>
  );
};

const Error1: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.auto13 - 1.6 ? "casa" : t < M.horno - 2.0 ? "auto" : "horno";
  const calor = at(M.techo - 0.2, 1.6);
  return (
    <AbsoluteFill>
      {etapa === "casa" && (
        <Dibujo pasos={[[ESC.error1.inicio, 1.0, 540, 1250], [M.techo - 0.4, 1.0, 540, 1250], [M.metal + 0.3, 1.2, 540, 1150]]}>
          <Selva y0={1330} f={f} />
          <Casita x={540} y={1530} k={1.75} f={f} calor={calor * 0.55} />
          <Calor x={540} y={960} f={f} o={calor} k={1.2} />
        </Dibujo>
      )}
      {etapa === "auto" && (
        <Dibujo pasos={[[M.auto13 - 1.6, 1.0, 540, 1250], [M.horno - 2.0, 1.1, 540, 1250]]}>
          <Selva y0={1330} f={f} piso="#d8b878" />
          <Auto x={640} y={1540} k={1.45} />
          <Calor x={620} y={1110} f={f} k={1.1} />
          <Obrero i={0} x={210} y={1560} k={1.05} boca="o" cejas="pena" mira={1} gesto={t > M.auto13 ? "levanta" : "señala"} />
          {t > M.auto13 && <text x={430} y={1000} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={120} fill="#ff5a3a" stroke="#000" strokeWidth={7} transform="rotate(-8, 430, 1000)">¡AY!</text>}
        </Dibujo>
      )}
      {etapa === "horno" && (
        <Dibujo pasos={[[M.horno - 2.0, 1.0, 540, 1200], [ESC.error2.inicio, 1.1, 540, 1200]]}>
          <FondoFoco color="#6a2414" />
          <Rayos x={540} y={1180} f={f} color="#ff7a3a" o={0.22} />
          <g stroke="#2a1d16" strokeWidth={9} strokeLinejoin="round">
            <path d="M 110 930 L 300 740 L 780 740 L 970 930 Z" fill="#ff5a2a" /><rect x={160} y={926} width={760} height={600} fill="#fbf8ee" />
            <rect x={250} y={1000} width={580} height={460} rx={40} fill="#3a1408" /><rect x={250} y={1000} width={580} height={460} rx={40} fill="#ff7a2a" opacity={0.5 + 0.2 * Math.sin(f / 6)} />
          </g>
          <Obrero i={1} x={440} y={1450} k={0.72} boca="o" cejas="pena" /><Obrero i={2} x={640} y={1450} k={0.72} boca="triste" cejas="pena" gesto="cabeza" />
          {[395, 490, 590, 700].map((x, i) => <path key={x} d={`M ${x} ${1080 + ((f * 3 + i * 40) % 150)} q -11 20 0 27 q 11 -7 0 -27 Z`} fill="#8fd6f5" stroke="#2a1d16" strokeWidth={3} />)}
          {[330, 450, 570, 690].map((x) => <g key={x}>{[0, 1].map((j) => <path key={j} d={`M ${x + j * 50} 1458 q -26 -40 ${4 + Math.sin(f / 3 + x + j) * 8} -86 q 30 40 4 86 Z`} fill={j ? "#ffd24a" : "#ff9a2a"} />)}</g>)}
          <g stroke="#2a1d16" strokeWidth={6}>{[300, 460, 620, 780].map((x) => <circle key={x} cx={x} cy={963} r={22} fill="#3a4248" />)}</g>
        </Dibujo>
      )}
      <BarraErrores n={1} en={ESC.error1.inicio} />
      <Chip en={M.techo - 0.1} hasta={M.auto13 - 1.7} x={540} y={450} fondo={SANGRE} tam={58}>☀️ TECHO DE METAL</Chip>
      <Chip en={M.auto13 - 0.1} hasta={M.horno - 2.1} x={540} y={450} tam={56}>🚗 + ☀️ = 🔥</Chip>
      <Sello en={M.horno - 0.1} texto="¡UN HORNO!" x={540} y={520} rot={-5} tam={120} color={ORO} />
      <Fundido />
    </AbsoluteFill>
  );
};

const Error2: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.prohibido - 0.5 ? "ford" : t < M.divertirse - 1.0 ? "alcohol" : t < M.hora16 - 1.3 ? "baile" : t < M.comida17 - 1.0 ? "reloj" : "comida";
  const ojo = at(M.acordate16 - 0.2, 0.4);
  const lista: [string, "avena" | "arroz" | "lata", number, number][] = [["AVENA", "avena", 220, M.avena], ["ARROZ INTEGRAL", "arroz", 545, M.arroz], ["DURAZNOS", "lata", 870, M.duraznos]];
  return (
    <AbsoluteFill>
      {etapa === "ford" && (
        <Dibujo pasos={[[ESC.error2.inicio, 1.0, 540, 1200], [M.prohibido - 0.5, 1.1, 540, 1200]]}>
          <Selva y0={1330} f={f} />
          <Ford x={540} y={1580} k={1.25} gesto="señala" cejas="normal" boca="seria" mira={1} />
          {[0, 1, 2, 3].map((i) => <Obrero key={i} i={i} x={[130, 300, 810, 980][i]} y={1600} k={0.8} boca="seria" cejas={i % 2 ? "enojo" : "pena"} mira={i < 2 ? 1 : -1} sombrero="paja" />)}
        </Dibujo>
      )}
      {etapa === "alcohol" && (
        <Dibujo pasos={[[M.prohibido - 0.5, 1.0, 540, 1180], [M.divertirse - 1.0, 1.1, 540, 1180]]}>
          <FondoFoco color="#3a2030" />
          <g transform={`translate(0, ${Math.sin(f / 14) * 6})`} stroke="#2a1d16" strokeWidth={8} strokeLinejoin="round">
            <path d="M 470 1450 L 470 1120 Q 470 1060 505 1030 L 505 880 L 575 880 L 575 1030 Q 610 1060 610 1120 L 610 1450 Z" fill="#7a4a1c" /><rect x={496} y={850} width={88} height={40} rx={8} fill={ORO} /><rect x={470} y={1170} width={140} height={150} fill="#f3ead2" /><text x={540} y={1268} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={64} stroke="none" fill="#8b1a1a">RON</text>
          </g>
          <g opacity={at(M.prohibido, 0.15)}><circle cx={540} cy={1160} r={330 * (1.4 - 0.4 * at(M.prohibido, 0.25))} fill="none" stroke={SANGRE} strokeWidth={54} /><path d="M 310 930 L 770 1390" stroke={SANGRE} strokeWidth={54} /></g>
          <g transform={`translate(900, 1500) scale(${at(M.casa15 - 0.3, 0.3)})`}><Casita x={0} y={0} k={0.62} /></g>
        </Dibujo>
      )}
      {etapa === "baile" && (
        <Dibujo pasos={[[M.divertirse - 1.0, 1.0, 540, 1200], [M.hora16 - 1.3, 1.08, 540, 1200]]}>
          <Selva y0={1360} f={f} hora="noche" piso="#6a4a30" />
          <Farolitos y={830} f={f} />
          {[0, 1, 2].map((i) => {
            const b = Math.sin(f / 6 + i * 1.3), x = [200, 540, 880][i];
            return (
              <g key={i} transform={`rotate(${b * 5}, ${x}, 1570)`}>
                <Persona x={x - 72} y={1570 - Math.abs(b) * 22} k={0.92} ropa="vestido" color={["#e0245e", "#ffc857", "#2fa8c8"][i]} piel={PIELES[i + 1]} pelo="#1c1412" boca={i === 1 ? "seria" : "sonrisa"} gesto="levanta" />
                <Persona x={x + 78} y={1570 - Math.abs(b) * 22} k={0.94} ropa="jardinero" color={CAMISAS[i + 2]} piel={PIELES[i]} pelo="#1c1412" sombrero="paja" boca={i === 1 ? "seria" : "sonrisa"} gesto="levanta" />
              </g>
            );
          })}
          {[0, 1, 2, 3].map((i) => { const q = (f / 60 + i / 4) % 1; return <text key={i} x={160 + i * 260} y={1000 - q * 130} fontSize={84} fill={ORO} opacity={Math.sin(q * Math.PI)}>♪</text>; })}
        </Dibujo>
      )}
      {etapa === "reloj" && (
        <Dibujo pasos={[[M.hora16 - 1.3, 1.0, 540, 1130], [M.acordate16 - 0.2, 1.0, 540, 1130], [M.acordate16 + 0.5, 1.16, 540, 1110], [M.comida17 - 1.0, 1.2, 540, 1110]]}>
          <rect x={-600} y={-400} width={2280} height={2720} fill={ojo > 0.5 ? "#14101c" : "#3a4a52"} />
          {ojo > 0 ? <Rayos x={540} y={1100} f={f} color={MAGENTA} o={0.3 * ojo} /> : <circle cx={540} cy={1100} r={760} fill="url(#farol)" opacity={0.32} />}
          {ojo > 0 && <circle cx={540} cy={1100} r={460} fill="url(#brilloOro)" opacity={0.5 * ojo} />}
          <Reloj x={540} y={1130} k={1.08} f={f} ficha={at(M.hora16 - 0.4, 0.4) - at(M.hora16 + 0.6, 0.4) + at(M.reloj16 - 0.4, 0.4)} />
        </Dibujo>
      )}
      {etapa === "comida" && (
        <Dibujo pasos={[[M.comida17 - 1.0, 1.0, 540, 1200], [ESC.revuelta.inicio, 1.06, 540, 1200]]}>
          <Comedor y0={1500} f={f} />
          <Mesa x={540} y={1450} ancho={1300} />
          {lista.map(([nom, tipo, x, m]) => { const p = at(m - 0.25, 0.3); return p > 0 && <g key={nom} transform={`translate(${x}, ${1390 - (1 - p) * 220})`} opacity={p}><Plato x={0} y={tipo === "lata" ? 18 : 10} k={tipo === "lata" ? 1.05 : 1.08} tipo={tipo} /><g transform={`translate(0, ${tipo === "lata" ? -245 : -150})`}><rect x={-(nom.length * 13 + 26)} y={-48} width={nom.length * 26 + 52} height={68} rx={14} fill="#111" opacity={0.85} /><text textAnchor="middle" y={6} fontFamily="'Reel Anton'" fontSize={48} fill="#fff">{nom}</text></g></g>; })}
        </Dibujo>
      )}
      <BarraErrores n={2} en={ESC.error2.inicio} />
      <Chip en={M.ford14 - 0.1} hasta={M.prohibido - 0.6} x={540} y={450} tam={56}>“ACÁ SE VIVE COMO DIGO YO”</Chip>
      <Chip en={M.prohibido - 0.1} hasta={M.divertirse - 1.1} x={540} y={450} fondo={SANGRE} tam={58}>🚫 NI UN TRAGO</Chip>
      <Chip en={M.yanquis15 - 0.3} hasta={M.hora16 - 1.4} x={540} y={450} fondo={ORO} color="#111" tam={56}>🎻 BAILES DE ESTADOS UNIDOS</Chip>
      <Chip en={M.hora16 - 0.1} hasta={M.acordate16 - 0.3} x={540} y={450} tam={56}>⏱ FICHAR AL ENTRAR Y AL SALIR</Chip>
      <Texto en={M.acordate16 - 0.1} hasta={M.comida17 - 1.1} top={420} tam={104}><Caja>ACORDATE DE ESTO</Caja></Texto>
      <Chip en={M.comida17 - 0.1} x={540} y={450} fondo={ORO} color="#111" tam={56}>🍽 EL MENÚ DE FORD</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Revuelta: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.planto19 - 1.5 ? "fila" : t < M.exploto - 0.5 ? "planta" : t < M.acordas - 0.6 ? "explota" : t < M.jefes - 0.6 ? "reloj" : "rio";
  const grito = t > M.perros - 0.5;
  return (
    <AbsoluteFill>
      {etapa === "fila" && (
        <Dibujo pasos={[[ESC.revuelta.inicio, 1.0, 540, 1200], [M.planto19 - 1.5, 1.08, 540, 1220]]}>
          <Comedor y0={1420} f={f} />
          {[0, 1, 2, 3, 4].map((i) => <Obrero key={i} i={i} x={lerp(-900 + i * 190, 130 + i * 190, at(ESC.revuelta.inicio + 0.2 + i * 0.08, 1.2))} y={1570 + (i % 2) * 14} k={0.95} boca={t > M.mozos ? "enojada" : "seria"} cejas={t > M.mozos ? "enojo" : "normal"} gesto={t > M.fila - 0.8 ? "sostiene" : "nada"} sombrero={i % 2 ? "paja" : undefined}>{t > M.fila - 0.8 && <Plato x={0} y={-322} k={0.55} />}</Obrero>)}
          {t < M.fila - 0.7 && <g transform={`translate(${lerp(0, 700, at(M.mozos + 0.25, 1.1))}, 0)`}><Persona x={800} y={1540} k={1.0} ropa="traje" color="#e8e4da" pelo="#2a2018" boca="triste" cejas="pena" gesto="sostiene"><Plato x={0} y={-330} k={0.5} tipo="arroz" /></Persona></g>}
        </Dibujo>
      )}
      {etapa === "planta" && (
        <Dibujo pasos={[[M.planto19 - 1.5, 1.0, 540, 1200], [M.perros - 0.5, 1.05, 540, 1180], [M.perros, 1.08, 540, 1160], [M.exploto - 0.5, 1.09, 540, 1160]]}>
          <Comedor y0={1420} f={f} />
          {[1, 2, 3, 4].map((i) => <Obrero key={i} i={i} x={[0, 90, 270, 820, 1000][i]} y={1540} k={0.86} boca={grito ? "enojada" : "seria"} cejas="enojo" gesto={grito ? "levanta" : "nada"} mira={i < 3 ? 1 : -1} sombrero={i % 2 ? "paja" : undefined} />)}
          <Obrero i={0} x={540} y={1610} k={1.0} boca={grito ? "o" : "enojada"} cejas="enojo" gesto={grito ? "levanta" : "nada"} />
          <Globo x={540} y={800} p={at(M.perros - 0.6, 0.2)} texto={["¡No somos perros!"]} desdeX={560} desdeY={1020} ancho={400} tam={104} />
        </Dibujo>
      )}
      {etapa === "explota" && (
        <Dibujo pasos={[[M.exploto - 0.5, 1.12, 540, 1200], [M.exploto + 0.2, 1.0, 540, 1200], [M.acordas - 0.6, 1.1, 540, 1200]]}>
          <Comedor y0={1420} f={f} />
          <Mesa x={250} y={1500} ancho={460} rot={-24} /><Mesa x={850} y={1490} ancho={460} rot={19} />
          {[0, 1, 2, 3].map((i) => <Obrero key={i} i={i} x={[150, 400, 690, 930][i] + Math.sin(f / 4 + i * 2) * 14} y={1580 - Math.abs(Math.sin(f / 5 + i)) * 24} k={0.98} boca="o" cejas="enojo" gesto="levanta" sombrero={i % 2 ? "paja" : undefined} />)}
          <Vuelan t={t} desde={M.exploto - 0.2} />
          <Vuelan t={t} desde={M.exploto + 2.6} />
        </Dibujo>
      )}
      {etapa === "reloj" && (
        <Dibujo pasos={[[M.acordas - 0.6, 1.0, 540, 1130], [M.pedazos - 0.2, 1.08, 540, 1130], [M.foto - 0.4, 1.0, 540, 1130], [M.jefes - 0.6, 1.06, 540, 1130]]}>
          <rect x={-600} y={-400} width={2280} height={2720} fill="#3a1a20" />
          <Rayos x={540} y={1100} f={f} color={MAGENTA} o={0.2} />
          {t < M.foto - 0.4 ? <Reloj x={540} y={1130} k={1.02} f={f} ficha={1} roto={at(M.pedazos - 0.08, 0.12)} /> : <Foto x={540} y={1130} k={1.4 * (0.7 + 0.3 * at(M.foto - 0.4, 0.3))} rot={-4} pie="22 de diciembre, 1930"><rect x={-200} y={-230} width={400} height={380} fill="#8a7a6a" /><Reloj x={0} y={-30} k={0.44} f={0} roto={1} /></Foto>}
        </Dibujo>
      )}
      {etapa === "rio" && (
        <Dibujo pasos={[[M.jefes - 0.6, 1.0, 540, 1250], [ESC.error3.inicio, 1.12, 540, 1250]]}>
          <Selva y0={1310} f={f} hora="noche" rio />
          {[0, 1, 2, 3].map((i) => <g key={i}><circle cx={100 + i * 290} cy={1300} r={90} fill="url(#farol)" /><path d={`M ${90 + i * 290} 1316 q -20 -30 ${8 + Math.sin(f / 3 + i) * 6} -62 q 24 32 8 62 Z`} fill="#ffb03a" /></g>)}
          <g><Lancha x={lerp(200, 560, at(M.jefes - 0.4, 2.6))} y={1530} k={1.1} f={f}>
            {[-170, 0, 170].map((x, i) => <Persona key={x} x={x} y={60} k={0.74} ropa="traje" color={["#e8e4da", "#8a93a0", "#c8b48a"][i]} pelo={["#c89a4a", "#8a3a1c", "#4a3a2a"][i]} boca="o" cejas="pena" mira={-1} gesto={i === 1 ? "cabeza" : "nada"} sombrero={i === 2 ? "paja" : undefined} />)}
          </Lancha></g>
        </Dibujo>
      )}
      <Chip en={M.año18 - 0.3} hasta={M.mozos - 0.4} x={540} y={430} fondo={ORO} color="#111" tam={58}>📅 DICIEMBRE DE 1930</Chip>
      <Chip en={M.mozos - 0.1} hasta={M.fila - 0.9} x={540} y={430} tam={58}>🤵 CHAU, MOZOS</Chip>
      <Chip en={M.fila - 0.4} hasta={M.planto19 - 1.6} x={540} y={430} fondo={SANGRE} tam={58}>🍽 A HACER FILA</Chip>
      <Sello en={M.exploto} hasta={M.revuelta - 0.4} texto="¡CRASH!" x={540} y={490} rot={-7} tam={160} color={ORO} />
      <Texto en={M.revuelta - 0.1} hasta={M.acordas - 0.7} top={400} tam={104}>LA REVUELTA DE<br /><Caja>LAS OLLAS ROTAS</Caja></Texto>
      <Sello en={M.pedazos} hasta={M.foto - 0.5} texto="¡PUM!" x={540} y={490} rot={-7} tam={150} color={ORO} />
      <Chip en={M.foto - 0.1} hasta={M.jefes - 0.7} x={540} y={420} tam={54}>📸 LA FOTO REAL ESTÁ EN UN MUSEO</Chip>
      <Chip en={M.jefes - 0.1} hasta={M.ejercito - 0.3} x={540} y={430} tam={58}>🚤 ¡TODOS AL RÍO!</Chip>
      <Chip en={M.ejercito - 0.1} x={540} y={430} fondo={ORO} color="#111" tam={56}>🪖 LLEGA EL EJÉRCITO DE BRASIL</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Error3: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.lejos24 - 1.9 ? "sigue" : t < M.hongo25 - 0.9 ? "lejos" : t < M.lejos25 - 0.9 ? "hongo" : t < M.resfrio - 0.8 ? "salto" : t < M.aula - 0.7 ? "solo" : t < M.hizo27 - 0.6 ? "aula" : t < M.peor - 1.0 ? "filas" : "experto";
  const plaga = interpolate(t, [M.paso28 - 0.5, M.pelados + 0.4], [0, 1], clamp);
  return (
    <AbsoluteFill>
      {etapa === "sigue" && (
        <Dibujo pasos={[[ESC.error3.inicio, 1.0, 540, 1200], [M.tres23, 1.08, 540, 1200], [M.lejos24 - 1.9, 1.12, 540, 1200]]}>
          <Selva y0={1330} f={f} hora={t > M.faltaba - 0.3 ? "tarde" : "dia"} />
          <Torre x={890} y={1360} k={0.85} /><Casita x={200} y={1460} k={0.8} />
          <Ford x={540} y={1590} k={1.12} boca={t > M.faltaba - 0.2 ? "seria" : "sonrisa"} cejas={t > M.faltaba - 0.2 ? "pena" : "feliz"} gesto="sostiene"><g transform="translate(0, -318) scale(0.25)"><Arbol x={0} y={0} f={f} /></g></Ford>
        </Dibujo>
      )}
      {etapa === "lejos" && (
        <Dibujo pasos={[[M.lejos24 - 1.9, 1.0, 540, 1200], [M.hongo25 - 0.9, 1.06, 540, 1200]]}>
          <Selva y0={1300} f={f} />
          <Arbol x={150} y={1500} k={1.35} f={f} /><Arbol x={930} y={1500} k={1.35} f={f} i={3} />
          <g opacity={at(M.lejos24 - 0.2, 0.3)} stroke={ORO} strokeWidth={14} strokeLinecap="round" fill="none"><path d="M 290 1420 L 790 1420 M 326 1390 L 288 1420 L 326 1450 M 754 1390 L 792 1420 L 754 1450" /></g>
          <text x={540} y={1386} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={84} fill={ORO} stroke="#000" strokeWidth={5} opacity={at(M.lejos24 - 0.2, 0.3)}>LEJOS</text>
        </Dibujo>
      )}
      {etapa === "hongo" && (
        <Dibujo pasos={[[M.hongo25 - 0.9, 1.0, 540, 1150], [M.lejos25 - 0.9, 1.12, 520, 1110]]}>
          <Selva y0={1500} f={f} hora="gris" />
          <Hoja x={90} y={1290} k={1.85} rot={-12} p={at(M.hojas25 - 0.8, 1.6)} />
          <Lupa x={490} y={1070} r={240} k={at(M.hongo25 - 0.5, 0.35)}><Hoja x={-520} y={150} k={3} rot={-10} p={0.7} /><Hongo x={0} y={0} k={1.0} f={f} /></Lupa>
        </Dibujo>
      )}
      {etapa === "salto" && (
        <Dibujo pasos={[[M.lejos25 - 0.9, 1.0, 540, 1200], [M.resfrio - 0.8, 1.05, 540, 1200]]}>
          <Selva y0={1300} f={f} />
          <Arbol x={150} y={1500} k={1.35} f={f} enfermo={0.9} hojas={0.8} /><Arbol x={930} y={1500} k={1.35} f={f} i={3} />
          {(() => { const q = Math.min(1, Math.max(0, (t - M.cuesta + 0.9) / 1.5)); return <Hongo x={lerp(230, 590, q)} y={q < 1 ? 1100 - Math.sin(q * Math.PI * 0.8) * 160 + q * 200 : 1390} k={0.75} f={f} serio={q > 0.8} />; })()}
          {t > M.cuesta + 0.7 && <Marca tipo="no" x={600} y={1190} tam={90} p={at(M.cuesta + 0.7, 0.25)} />}
        </Dibujo>
      )}
      {etapa === "solo" && (
        <Dibujo pasos={[[M.resfrio - 0.8, 1.0, 540, 1200], [M.aula - 0.7, 1.1, 540, 1200]]}>
          <rect x={-600} y={-400} width={2280} height={2720} fill="#6a8fb0" /><rect x={-600} y={1480} width={2280} height={1000} fill="#8a5f3a" />
          <g stroke="#2a1d16" strokeWidth={8}><rect x={650} y={850} width={280} height={260} fill="#bfe6f5" /><path d="M 790 850 L 790 1110 M 650 980 L 930 980" stroke="#fff" strokeWidth={12} /></g>
          <Alumno x={430} y={1470} k={2.0} mal={1} f={f} i={0} />
          {[0, 1, 2].map((i) => { const q = (f / 50 + i / 3) % 1; return <circle key={i} cx={530 + q * 220} cy={1290 - q * 50 + i * 22} r={12 + q * 14} fill="#c6e04a" stroke="#5a7a1e" strokeWidth={4} opacity={1 - q} />; })}
        </Dibujo>
      )}
      {etapa === "aula" && (
        <Dibujo pasos={[[M.aula - 0.7, 1.0, 540, 1200], [M.hizo27 - 0.6, 1.08, 540, 1200]]}>
          <rect x={-600} y={-400} width={2280} height={2720} fill="#d9c79a" /><rect x={-600} y={1520} width={2280} height={1000} fill="#8a5f3a" />
          <rect x={190} y={770} width={700} height={210} rx={8} fill="#23523c" stroke="#8a5a34" strokeWidth={18} /><text x={540} y={945} textAnchor="middle" fontFamily="'Reel Caveat'" fontSize={92} fill="#fff">2 + 2 = achís</text>
          {[0, 1, 2].map((fila) => [0, 1, 2, 3, 4].map((c) => { const i = fila * 5 + c, d = Math.abs(c - 2) + Math.abs(fila - 1); return <Alumno key={i} x={120 + c * 210} y={1170 + fila * 170} k={0.92} i={i} f={f} mal={at(M.aula + 0.1 + d * 0.55, 0.2)} />; }))}
        </Dibujo>
      )}
      {etapa === "filas" && (
        <Dibujo pasos={[[M.hizo27 - 0.6, 1.0, 540, 1200], [M.paso28 - 0.5, 1.05, 540, 1200], [M.peor - 1.0, 1.14, 540, 1200]]}>
          <Selva y0={1260} f={f} hora={plaga > 0.55 ? "gris" : "dia"} piso="#a8824e" />
          {[0, 1, 2].map((fila) => [0, 1, 2, 3, 4, 5].map((c) => {
            const orden = (c + fila * 0.8) / 7.6, e = Math.min(1, Math.max(0, (plaga * 1.7 - orden) * 4)), pel = Math.min(1, Math.max(0, (plaga * 1.7 - orden - 0.35) * 3)), sube = at(M.hizo27 - 0.3 + (c + fila * 2) * 0.09, 0.35);
            return <Arbol key={`${fila}${c}`} x={70 + c * 188 + (fila % 2) * 30} y={1310 + fila * 125} k={(0.72 + fila * 0.12) * sube} f={f} i={c + fila * 6} enfermo={e} hojas={1 - pel} />;
          }))}
          {plaga > 0 && plaga < 1 && [0, 1, 2].map((i) => <Hongo key={i} x={((plaga * 1300 + i * 40) % 1300) - 60} y={1000 + i * 135 - Math.abs(Math.sin(f / 7 + i)) * 80} k={0.62} f={f} />)}
        </Dibujo>
      )}
      {etapa === "experto" && (
        <Dibujo pasos={[[M.peor - 1.0, 1.0, 540, 1200], [ESC.caida.inicio, 1.1, 540, 1200]]}>
          <Selva y0={1330} f={f} hora="gris" piso="#a8824e" />
          {[60, 1010].map((x, i) => <Arbol key={x} x={x} y={1480} k={1.2} enfermo={1} hojas={0.02} f={f} i={i} />)}
          <Ford x={300} y={1590} k={1.05} boca="triste" cejas="pena" gesto="cabeza" mira={1} />
          <g transform="translate(0, -70)" stroke="#2a1d16" strokeWidth={8} strokeLinejoin="round"><rect x={530} y={1360} width={430} height={210} fill="#a8703c" /><rect x={500} y={1330} width={490} height={40} rx={8} fill="#c08a4e" /><rect x={580} y={1400} width={330} height={96} rx={8} fill="#f3ead2" strokeWidth={5} /><path d="M 660 1330 L 660 1110 Q 745 1060 830 1110 L 830 1330" fill="#7a4a2a" /></g>
          <text x={745} y={1393} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={38} fill="#2a1d16">EXPERTO EN PLANTAS</text>
          <text x={745} y={990 + Math.sin(f / 8) * 10} textAnchor="middle" fontFamily="'Reel Anton'" fontSize={190} fill={ORO} stroke="#000" strokeWidth={9} opacity={at(M.experto - 0.6, 0.3)}>?</text>
        </Dibujo>
      )}
      <BarraErrores n={3} en={M.tres23 - 0.2} />
      <Chip en={M.protege - 0.1} hasta={M.hongo25 - 1.0} x={540} y={450} fondo={VERDE} color="#06210f" tam={56}>✓ LA DISTANCIA LOS PROTEGE</Chip>
      <Chip en={M.hongo25 - 0.1} hasta={M.lejos25 - 1.0} x={540} y={450} fondo={SANGRE} tam={56}>🍂 LE ENFERMA LAS HOJAS</Chip>
      <Chip en={M.cuesta - 0.1} hasta={M.resfrio - 0.9} x={540} y={450} fondo={VERDE} color="#06210f" tam={56}>✓ NO LLEGA FÁCIL</Chip>
      <Chip en={M.resfrio - 0.1} hasta={M.aula - 0.8} x={540} y={450} tam={56}>🤧 ES COMO UN RESFRÍO</Chip>
      <Sello en={M.enferman} hasta={M.hizo27 - 0.7} texto="¡ACHÍS!" x={540} y={530} rot={-6} tam={120} color={ORO} />
      <Chip en={M.pegaditos - 0.1} hasta={M.paso28 - 0.7} x={540} y={450} fondo={SANGRE} tam={58}>✗ TODOS PEGADITOS</Chip>
      <Sello en={M.pelados - 0.1} hasta={M.peor - 1.1} texto="PELADOS" x={540} y={530} rot={-6} tam={140} color="#ff5a6a" />
      <Chip en={M.experto - 0.3} x={540} y={450} fondo={ORO} color="#111" tam={56}>EL PRIMERO LLEGÓ RECIÉN EN 1933</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Caida: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.año31 - 0.8 ? "belterra" : "rinde";
  const mal = at(M.tampoco - 0.3, 0.8);
  return (
    <AbsoluteFill>
      {etapa === "belterra" && (
        <Dibujo pasos={[[ESC.caida.inicio, 1.0, 540, 1200], [M.año31 - 0.8, 1.08, 540, 1200]]}>
          <Selva y0={1300} f={f} hora={mal > 0.5 ? "gris" : "dia"} piso="#a8824e" />
          {[0, 1, 2, 3, 4].map((c) => <Arbol key={c} x={110 + c * 215} y={1400 + (c % 2) * 60} k={1.0 * at(ESC.caida.inicio + 0.3 + c * 0.12, 0.35)} f={f} i={c} enfermo={mal * (c % 2 ? 0.5 : 1)} hojas={1 - mal * (c % 2 ? 0.35 : 0.75)} />)}
          <Ford x={540} y={1600} k={0.95} boca={mal > 0.3 ? "triste" : "sonrisa"} cejas={mal > 0.3 ? "pena" : "feliz"} gesto={mal > 0.3 ? "cabeza" : "levanta"} />
        </Dibujo>
      )}
      {etapa === "rinde" && (
        <Dibujo pasos={[[M.año31 - 0.8, 1.0, 540, 1200], [ESC.hoy.inicio, 1.08, 540, 1200]]}>
          <Selva y0={1330} f={f} hora="tarde" rio />
          <Torre x={880} y={1334} k={0.85} /><Casita x={620} y={1336} k={0.5} />
          <Lancha x={lerp(560, 330, at(M.brasil31, 4))} y={1540} k={1.05} f={f}><Ford x={-40} y={60} k={0.85} boca="triste" cejas="pena" gesto="saluda" /></Lancha>
          {t > M.fortuna - 1.6 && Array.from({ length: 12 }, (_, i) => { const q = ((t - M.fortuna + 1.6) / 2.6 + i / 12) % 1; return <Billete key={i} x={330 + (random(`bx${i}`) - 0.3) * 760 * q} y={1010 - q * 330} k={0.7} rot={q * 200 + i * 40} />; })}
        </Dibujo>
      )}
      <Chip en={M.nuevo30 - 0.1} hasta={M.tampoco - 0.3} x={540} y={430} tam={58}>📍 BELTERRA, SEGUNDO INTENTO</Chip>
      <Sello en={M.tampoco} hasta={M.año31 - 0.9} texto="TAMPOCO" x={540} y={490} rot={-6} tam={140} color="#ff5a6a" />
      <Chip en={M.año31 - 0.1} hasta={M.fortuna - 1.0} x={540} y={430} fondo={ORO} color="#111" tam={62}>📅 1945</Chip>
      <Chip en={M.fortuna - 0.7} x={540} y={430} fondo={SANGRE} tam={56}>💸 – 20 MILLONES DE DÓLARES</Chip>
      <Chip en={M.fortuna - 0.2} x={540} y={545} tam={46}>DE AQUELLA ÉPOCA</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Hoy: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.hospital32 - 0.5 ? "vacia" : t < M.maquinas - 0.5 ? "hospital" : t < M.torre32 - 0.6 ? "maquinas" : t < M.fantasma - 1.0 ? "torre" : t < M.año34 - 0.7 ? "vive" : "justicia";
  const gente = t > M.hoy33 - 0.3;
  const golpeM = Math.max(...[M.justicia + 0.05, M.justicia + 0.55].map((m) => (t > m - 0.2 && t < m + 0.25 ? 1 - Math.abs(t - m) / 0.25 : 0)));
  return (
    <AbsoluteFill>
      {etapa === "vacia" && (
        <Dibujo pasos={[[ESC.hoy.inicio, 1.0, 540, 1250], [M.hospital32 - 0.5, 1.1, 540, 1250]]}>
          <Selva y0={1310} f={f} hora="gris" />
          <Casita x={210} y={1470} k={0.95} vieja /><Casita x={800} y={1440} k={0.85} vieja /><Casita x={520} y={1370} k={0.55} vieja />
          <Follaje f={f} cierra={0.5} />
        </Dibujo>
      )}
      {etapa === "hospital" && (
        <Dibujo pasos={[[M.hospital32 - 0.5, 1.0, 540, 1250], [M.maquinas - 0.5, 1.1, 540, 1250]]}>
          <Selva y0={1330} f={f} hora="gris" /><Edificio x={540} y={1510} k={1.9} cartel="HOSPITAL" ruina />
        </Dibujo>
      )}
      {etapa === "maquinas" && (
        <Dibujo pasos={[[M.maquinas - 0.5, 1.0, 540, 1250], [M.torre32 - 0.6, 1.1, 540, 1250]]}>
          <rect x={-600} y={-400} width={2280} height={2720} fill="#2c2a28" /><path d="M 300 -200 L 100 1800 L 620 1800 L 480 -200 Z" fill="#fff3c0" opacity={0.13} /><rect x={-600} y={1480} width={2280} height={1000} fill="#3a3028" />
          <g stroke="#2a1d16" strokeWidth={8} strokeLinejoin="round">
            <rect x={170} y={1190} width={740} height={300} rx={18} fill="#9a5230" /><rect x={250} y={1080} width={210} height={120} fill="#7a3e24" /><rect x={760} y={960} width={70} height={240} fill="#8a4a2c" />
            {[[360, 1340, 130], [640, 1300, 96], [800, 1400, 66]].map(([x, y, r]) => <g key={x} transform={`translate(${x}, ${y})`}>{Array.from({ length: 10 }, (_, i) => <rect key={i} x={-r * 0.13} y={-r * 1.18} width={r * 0.26} height={r * 0.3} fill="#b8693c" transform={`rotate(${i * 36})`} />)}<circle r={r} fill="#b8693c" /><circle r={r * 0.36} fill="#5a2c1c" /></g>)}
          </g>
          <path d="M 170 1490 Q 120 1300 210 1190 Q 280 1130 250 1070 M 910 1490 Q 960 1350 890 1220" stroke="#3f7a3a" strokeWidth={16} fill="none" />{[[150, 1380], [176, 1260], [232, 1150], [934, 1390], [920, 1280]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={26} fill="#4f8f44" stroke="#2f5a2c" strokeWidth={5} />)}
        </Dibujo>
      )}
      {etapa === "torre" && (
        <Dibujo pasos={[[M.torre32 - 0.6, 1.0, 540, 1200], [M.fantasma - 1.0, 1.12, 540, 1150]]}>
          <Selva y0={1330} f={f} hora="tarde" /><Torre x={540} y={1480} k={1.15} vieja />
        </Dibujo>
      )}
      {etapa === "vive" && (
        <Dibujo pasos={[[M.fantasma - 1.0, 1.0, 540, 1200], [M.hoy33, 1.0, 540, 1200], [M.año34 - 0.7, 1.1, 540, 1230]]}>
          <Selva y0={1310} f={f} hora={gente ? "dia" : "noche"} />
          <Torre x={900} y={1330} k={0.8} vieja />
          <Casita x={230} y={1430} k={0.9} color={gente ? "#f6d98a" : undefined} vieja={!gente} /><Casita x={650} y={1420} k={0.8} color={gente ? "#9fd0e0" : undefined} vieja={!gente} />
          {!gente && <g transform={`translate(${470 + Math.sin(f / 16) * 40}, ${1250 + Math.sin(f / 9) * 16})`} stroke="#2a1d16" strokeWidth={6} opacity={0.92}><path d="M -90 130 L -90 -40 Q -86 -140 0 -140 Q 86 -140 90 -40 L 90 130 L 54 96 L 18 130 L -18 96 L -54 130 Z" fill="#f4f6ff" /><circle cx={-30} cy={-50} r={13} fill="#111" /><circle cx={34} cy={-50} r={13} fill="#111" /><ellipse cx={2} cy={-10} rx={14} ry={20} fill="#111" /></g>}
          {gente && [0, 1, 2, 3, 4].map((i) => <Persona key={i} x={[110, 330, 540, 740, 950][i]} y={1590 + (i % 2) * 16} k={(i === 2 ? 0.66 : 0.92) * at(M.hoy33 - 0.2 + i * 0.13, 0.3)} ropa={i % 2 ? "vestido" : "remera"} piel={PIELES[i]} color={["#e0245e", "#2fa8c8", "#ffc857", "#6fbf4a", "#ff8a3d"][i]} pelo="#1c1412" boca="sonrisa" cejas="feliz" gesto={i === 0 || i === 4 ? "saluda" : "nada"} />)}
        </Dibujo>
      )}
      {etapa === "justicia" && (
        <Dibujo pasos={[[M.año34 - 0.7, 1.0, 540, 1200], [M.rescatarla - 0.7, 1.0, 540, 1200], [M.rescatarla, 1.05, 540, 1150], [ESC.final.inicio, 1.1, 540, 1150]]}>
          {t < M.rescatarla - 0.8 ? <g><FondoFoco color="#2a3a5a" /><Rayos x={540} y={1200} f={f} o={0.14} /><Martillo x={570} y={1350} k={1.35} rot={lerp(34, 0, golpeM)} /></g>
            : <g><Selva y0={1330} f={f} hora="dia" /><g transform={`rotate(${-7 + 7 * at(M.rescatarla - 0.3, 0.8)}, 540, 1500)`}><Edificio x={540} y={1500} k={1.6} cartel="HOSPITAL" ruina /></g>{[0, 1].map((i) => <Obrero key={i} i={i + 1} x={i ? 980 : 100} y={1580} k={0.98} gesto="levanta" boca="sonrisa" cejas="feliz" sombrero="paja" />)}</g>}
        </Dibujo>
      )}
      <Chip en={M.vacia - 0.1} hasta={M.hospital32 - 0.6} x={540} y={430} tam={58}>🍃 SILENCIO…</Chip>
      <Texto en={M.fantasma - 0.6} hasta={M.hoy33 - 0.4} top={400} tam={110}>¿PUEBLO <Caja>FANTASMA?</Caja></Texto>
      <Sello en={M.hoy33 + 0.1} hasta={M.casas33 - 0.9} texto="¡HAY VIDA!" x={540} y={490} rot={-5} tam={130} color={VERDE} />
      <Chip en={M.casas33 - 0.5} hasta={M.año34 - 0.8} x={540} y={430} fondo={ORO} color="#111" tam={56}>🏠 ENTRE 2.000 Y 3.000 VECINOS</Chip>
      <Chip en={M.año34 - 0.1} hasta={M.rescatarla - 0.9} x={540} y={430} fondo={ORO} color="#111" tam={62}>⚖️ MAYO DE 2026</Chip>
      <Chip en={M.rescatarla - 0.1} x={540} y={430} fondo={VERDE} color="#06210f" tam={60}>🛠 ¡A RESCATARLA!</Chip>
      <Fundido />
    </AbsoluteFill>
  );
};

const Final: React.FC = () => {
  const f = useCurrentFrame();
  const t = useT();
  const at = useAt();
  const etapa = t < M.quiso - 0.7 ? "lejos" : t < M.contesto - 0.8 ? "ensena" : "hongo";
  return (
    <AbsoluteFill>
      {etapa === "lejos" && (
        <Dibujo pasos={[[ESC.final.inicio, 1.0, 540, 1200], [M.nunca, 1.0, 540, 1200], [M.quiso - 0.7, 1.12, 540, 1200]]}>
          <rect x={-600} y={-400} width={2280} height={2720} fill="#4a3a34" /><rect x={-600} y={1450} width={2280} height={1000} fill="#2f2420" />
          <g transform="translate(720, 1060)"><rect x={-250} y={-270} width={500} height={560} rx={10} fill="#bfe0dc" stroke="#8a5a34" strokeWidth={20} /><Sudamerica x={-10} y={-10} k={0.52} f={f} p={1} /></g>
          <Ford x={250} y={1590} k={1.15} boca={t > M.jamas - 0.3 ? "seria" : "sonrisa"} gesto="señala" mira={1} />
          <g stroke="#2a1d16" strokeWidth={8}><rect x={60} y={1470} width={1000} height={44} rx={8} fill="#8a4f2c" /><rect x={90} y={1514} width={940} height={240} fill="#6a3c22" /></g>
        </Dibujo>
      )}
      {etapa === "ensena" && (
        <Dibujo pasos={[[M.quiso - 0.7, 1.0, 540, 1200], [M.contesto - 0.8, 1.08, 540, 1200]]}>
          <Selva y0={1330} f={f} />
          <g stroke="#2a1d16" strokeWidth={9}><rect x={90} y={900} width={470} height={330} rx={8} fill="#23523c" stroke="#8a5a34" strokeWidth={18} /><path d="M 160 1230 L 130 1480 M 490 1230 L 520 1480" /></g>
          <text x={325} y={1010} textAnchor="middle" fontFamily="'Reel Caveat'" fontSize={72} fill="#fff">Lección 1:</text><text x={325} y={1100} textAnchor="middle" fontFamily="'Reel Caveat'" fontSize={72} fill="#fff">en filita</text><text x={325} y={1180} textAnchor="middle" fontFamily="'Reel Caveat'" fontSize={72} fill="#fff">y sin bailar</text>
          <Ford x={620} y={1590} k={1.1} gesto="levanta" boca="seria" cejas="normal" mira={1} />
          <Arbol x={860} y={1540} k={1.15} f={f} i={1} /><Arbol x={1010} y={1480} k={1.0} f={f} i={4} />
        </Dibujo>
      )}
      {etapa === "hongo" && (
        <Dibujo pasos={[[M.contesto - 0.8, 1.0, 540, 1150], [M.hongo37 - 0.2, 1.1, 540, 1130], [M.ve37, 1.0, 540, 1150], [lt.duracion, 1.12, 540, 1100]]}>
          <Selva y0={1480} f={f} hora="tarde" />
          <Torre x={870} y={1500} k={0.95} vieja />
          <Hoja x={60} y={1420} k={1.7} rot={-14} p={at(M.contesto, 2)} />
          <Lupa x={430} y={1180} r={230} k={0.6 + 0.4 * at(M.contesto - 0.6, 0.5)}><Hoja x={-520} y={150} k={3} rot={-10} p={0.7} />{t > M.hongo37 - 0.4 && <Hongo x={0} y={0} k={1.1 * at(M.hongo37 - 0.4, 0.35)} f={f} />}</Lupa>
          <Follaje f={f} cierra={at(M.ve37, 3) * 0.7} />
        </Dibujo>
      )}
      <Sello en={M.nunca - 0.05} hasta={M.hizo35 - 0.4} texto="NUNCA FUE" x={540} y={490} rot={-6} tam={140} color="#ff5a6a" />
      <Chip en={M.hizo35 - 0.1} hasta={M.quiso - 0.8} x={540} y={430} fondo={ORO} color="#111" tam={56}>👟 NI UNA PISADA</Chip>
      <Chip en={M.quiso - 0.1} hasta={M.contesto - 0.9} x={540} y={430} tam={58}>👨‍🏫 FORD vs. LA SELVA 🌿</Chip>
      <Texto en={M.hongo37 - 0.1} hasta={lt.finVoz + 0.9} top={400} tam={128}>GANÓ<br /><Caja>LA SELVA</Caja></Texto>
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
          ¿VIVIRÍAS
          <br />
          <Caja>EN FORDLANDIA?</Caja>
        </div>
        <div style={{ fontSize: 46, marginTop: 30, color: "#fff4c4", fontFamily: MAQUINA, textShadow: contorno(3), opacity: Math.min(1, c * 1.5) }}>Would you live in Fordlandia?</div>
        <div style={{ fontSize: 58, marginTop: 30, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>COMENTÁ ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const CAPITULOS: Record<string, string> = {
  gancho: "AMAZONAS · 1928", idea: "LA GOMA", ciudad: "NACE FORDLANDIA", error1: "ERROR 1", error2: "ERROR 2", revuelta: "LA REVUELTA", error3: "ERROR 3", caida: "FORD SE RINDE",
  hoy: "FORDLANDIA HOY", final: "FORDLANDIA",
};
type Pastilla = [string, string, string];
const OK: Pastilla = ["✓ COMPROBADO", VERDE, "#06210f"];
const CONTADA: Pastilla = ["★ LA VERSIÓN MÁS CONTADA", "#7de3ff", "#04212b"];
/** La revuelta está documentada; la frase del trabajador es relato. */
const certeza = (id: string, t: number) => (id === "gancho" ? undefined : t > M.planto19 - 1.5 && t < M.exploto - 0.5 ? CONTADA : OK);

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
  gancho: Gancho, idea: Idea, ciudad: Ciudad, error1: Error1, error2: Error2, revuelta: Revuelta, error3: Error3, caida: Caida, hoy: Hoy, final: Final,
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
      <Sequence name="outro" from={s(lt.finVoz + 1.1)}>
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
        <Selva y0={1400} hora="tarde" f={20} />
        <Torre x={740} y={1580} k={1.15} vieja />
        <Casita x={270} y={1600} k={1.05} vieja />
        <Follaje f={10} cierra={-0.25} />
      </Lienzo>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 860, background: "linear-gradient(180deg, rgba(0,0,0,.85), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 420, background: "linear-gradient(0deg, rgba(0,0,0,.75), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, top: 60, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: TITULO, fontSize: 72, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2 }}>HISTORIA REAL</div>
      </div>
      <div style={{ position: "absolute", left: 30, top: 200, width: 1020, textAlign: "center", fontFamily: TITULO, color: "white", lineHeight: 1.18 }}>
        <div style={{ fontSize: 110, textShadow: contorno(6) }}>LA CIUDAD PERDIDA DE</div>
        <div style={{ fontSize: 160, marginTop: 34 }}><Caja>HENRY FORD</Caja></div>
        <div style={{ fontSize: 62, color: ORO, textShadow: contorno(4), marginTop: 26 }}>LA SELVA LE GANÓ</div>
        <div style={{ fontSize: 50, textShadow: contorno(4), marginTop: 6 }}>AMAZONAS · 1928</div>
        <div style={{ fontSize: 40, color: "#fff4c4", fontFamily: MAQUINA, textShadow: contorno(3), marginTop: 10 }}>Fordlandia: Ford's lost jungle city</div>
      </div>
      <Firma />
    </AbsoluteFill>
  );
};
