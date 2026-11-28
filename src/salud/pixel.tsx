// Estilo "pixel art retro": videojuego de 8 bits con fuente pixelada propia (5×7),
// estrellas, líneas de TV, HUD con nivel y vidas, y transición que disuelve en cuadraditos.
import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, useCurrentFrame } from "remotion";
import { FIRMA } from "./pop";

/** Paleta retro de 16 colores */
export const X = {
  fondo: "#1a1c2c",
  fondo2: "#29366f",
  violeta: "#5d275d",
  rojo: "#b13e53",
  naranja: "#ef7d57",
  amarillo: "#ffcd75",
  verde: "#a7f070",
  verdeOsc: "#38b764",
  turquesa: "#257179",
  azul: "#3b5dc9",
  celeste: "#41a6f6",
  cian: "#73eff7",
  blanco: "#f4f4f4",
  gris: "#94b0c2",
  grisOsc: "#566c86",
  rosa: "#ff77a8",
};

export const MONO = "'JetBrains Mono', 'DejaVu Sans Mono', monospace";

// ─── Fuente pixelada 5×7 (con 2 filas arriba para acentos) ─────────────────
const G: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".####"],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
  J: ["..###", "...#.", "...#.", "...#.", "#..#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "#.#.#", ".#.#."],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  "¡": ["..#..", ".....", "..#..", "..#..", "..#..", "..#..", "..#.."],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  "¿": ["..#..", ".....", "..#..", ".#...", "#....", "#...#", ".###."],
  ":": [".....", "..#..", ".....", ".....", ".....", "..#..", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".....", "..#.."],
  ",": [".....", ".....", ".....", ".....", ".....", "..#..", ".#..."],
  "-": [".....", ".....", ".....", ".###.", ".....", ".....", "....."],
  "/": ["....#", "....#", "...#.", "..#..", ".#...", "#....", "#...."],
  "%": ["##..#", "##..#", "...#.", "..#..", ".#...", "#..##", "#..##"],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  "@": [".###.", "#...#", "#.###", "#.#.#", "#.###", "#....", ".####"],
  ">": [".#...", "..#..", "...#.", "....#", "...#.", "..#..", ".#..."],
  "'": ["..#..", "..#..", ".....", ".....", ".....", ".....", "....."],
  '"': [".#.#.", ".#.#.", ".....", ".....", ".....", ".....", "....."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
};
const ACENTOS: Record<string, [string, string[]]> = {
  Á: ["A", ["...#.", "..#.."]],
  É: ["E", ["...#.", "..#.."]],
  Í: ["I", ["...#.", "..#.."]],
  Ó: ["O", ["...#.", "..#.."]],
  Ú: ["U", ["...#.", "..#.."]],
  Ü: ["U", [".....", ".#.#."]],
  Ñ: ["N", [".##.#", "#.##."]],
};

const glifo = (c: string): string[] => {
  if (ACENTOS[c]) {
    const [base, arriba] = ACENTOS[c];
    return [...arriba, ...G[base]];
  }
  return [".....", ".....", ...(G[c] ?? G["?"])];
};

/** Corta el texto en renglones de hasta `max` caracteres */
const renglones = (texto: string, max: number) => {
  const salida: string[] = [];
  for (const parrafo of texto.split("\n")) {
    let linea = "";
    for (const palabra of parrafo.split(" ")) {
      const prueba = linea ? `${linea} ${palabra}` : palabra;
      if (prueba.length > max && linea) {
        salida.push(linea);
        linea = palabra;
      } else linea = prueba;
    }
    salida.push(linea);
  }
  return salida;
};

/** Texto con la fuente pixelada. `chars` limita cuántas letras se ven (efecto de tipeo). */
export const PixelTexto: React.FC<{ texto: string; cell?: number; color?: string; ancho?: number; sombra?: string | false; chars?: number; alinear?: "center" | "left" }> = ({
  texto,
  cell = 8,
  color = X.blanco,
  ancho = 920,
  sombra = X.fondo,
  chars,
  alinear = "center",
}) => {
  const paso = 6 * cell;
  const lineas = renglones(texto.toUpperCase(), Math.max(1, Math.floor(ancho / paso)));
  const altoLinea = 11 * cell;
  let restantes = chars ?? Infinity;
  const rects: React.ReactNode[] = [];
  lineas.forEach((l, li) => {
    const x0 = alinear === "center" ? (ancho - l.length * paso + cell) / 2 : 0;
    [...l].forEach((c, ci) => {
      if (restantes-- <= 0) return;
      glifo(c).forEach((fila, fy) =>
        [...fila].forEach((p, fx) => {
          if (p !== "#") return;
          const x = x0 + ci * paso + fx * cell;
          const y = li * altoLinea + fy * cell;
          rects.push(
            <g key={`${li}-${ci}-${fx}-${fy}`}>
              {sombra && <rect x={x + cell * 0.5} y={y + cell * 0.5} width={cell} height={cell} fill={sombra} />}
              <rect x={x} y={y} width={cell} height={cell} fill={color} />
            </g>,
          );
        }),
      );
    });
  });
  return (
    <svg width={ancho} height={lineas.length * altoLinea} shapeRendering="crispEdges" style={{ overflow: "visible", display: "block" }}>
      {rects}
    </svg>
  );
};

/** Texto que se tipea letra por letra */
export const Tipea: React.FC<{ texto: string; desde: number; vel?: number } & Omit<React.ComponentProps<typeof PixelTexto>, "chars" | "texto">> = ({ texto, desde, vel = 1.5, ...resto }) => {
  const frame = useCurrentFrame();
  if (frame < desde) return <PixelTexto texto={texto} {...resto} chars={0} />;
  return <PixelTexto texto={texto} {...resto} chars={Math.floor((frame - desde) * vel)} />;
};

/** Texto común en letra monoespaciada */
export const Texto: React.FC<{ children: React.ReactNode; size?: number; color?: string; alinear?: "center" | "left" }> = ({ children, size = 36, color = X.blanco, alinear = "center" }) => (
  <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: size, lineHeight: 1.3, color, textAlign: alinear, textShadow: `3px 3px 0 ${X.fondo}`, textWrap: "balance" }}>{children}</div>
);

/** Caja con borde de píxeles (esquinas recortadas) */
export const Caja: React.FC<{ children: React.ReactNode; color?: string; fondo?: string; ancho?: number; style?: React.CSSProperties }> = ({ children, color = X.blanco, fondo = X.fondo2, ancho = 900, style }) => (
  <div
    style={{
      width: ancho,
      background: fondo,
      boxShadow: `0 -6px 0 0 ${color}, 0 6px 0 0 ${color}, -6px 0 0 0 ${color}, 6px 0 0 0 ${color}, 0 12px 0 0 ${X.fondo}`,
      padding: "16px 22px",
      margin: 6,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Aparece de golpe, con un parpadeo de 8 bits */
export const Aparece: React.FC<{ desde: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ desde, children, style }) => {
  const frame = useCurrentFrame();
  const t = frame - desde;
  if (t < 0) return null;
  const visible = t > 8 || Math.floor(t / 2) % 2 === 0;
  return <div style={{ visibility: visible ? "visible" : "hidden", ...style }}>{children}</div>;
};

/** Parpadeo continuo (como "PRESS START") */
export const Parpadea: React.FC<{ children: React.ReactNode; periodo?: number }> = ({ children, periodo = 20 }) => {
  const frame = useCurrentFrame();
  return <div style={{ visibility: Math.floor(frame / periodo) % 2 === 0 ? "visible" : "hidden" }}>{children}</div>;
};

/** Dibujo a partir de filas de caracteres: cada carácter es un color del mapa */
export const Sprite: React.FC<{ filas: string[]; colores: Record<string, string>; cell?: number }> = ({ filas, colores, cell = 10 }) => (
  <svg width={filas[0].length * cell} height={filas.length * cell} shapeRendering="crispEdges" style={{ display: "block" }}>
    {filas.flatMap((f, y) => [...f].map((c, x) => (colores[c] ? <rect key={`${x}-${y}`} x={x * cell} y={y * cell} width={cell} height={cell} fill={colores[c]} /> : null)))}
  </svg>
);

/** Grilla de píxeles calculada con una función (x, y) → color */
export const Rejilla: React.FC<{ cols: number; filas: number; cell: number; color: (x: number, y: number) => string | null; children?: React.ReactNode }> = ({ cols, filas, cell, color, children }) => {
  const rects: React.ReactNode[] = [];
  for (let y = 0; y < filas; y++)
    for (let x = 0; x < cols; x++) {
      const c = color(x, y);
      if (c) rects.push(<rect key={`${x}-${y}`} x={x * cell} y={y * cell} width={cell} height={cell} fill={c} />);
    }
  return (
    <svg width={cols * cell} height={filas * cell} shapeRendering="crispEdges" style={{ display: "block", overflow: "visible" }}>
      {rects}
      {children}
    </svg>
  );
};

/** Barra de vida en bloques */
export const BarraVida: React.FC<{ valor: number; bloques?: number; color?: string; ancho?: number }> = ({ valor, bloques = 20, color = X.rojo, ancho = 700 }) => {
  const llenos = Math.round(valor * bloques);
  const w = ancho / bloques;
  return (
    <svg width={ancho + 12} height={46} shapeRendering="crispEdges">
      <rect x={0} y={0} width={ancho + 12} height={46} fill={X.blanco} />
      <rect x={4} y={4} width={ancho + 4} height={38} fill={X.fondo} />
      {Array.from({ length: llenos }).map((_, i) => (
        <rect key={i} x={8 + i * w} y={8} width={w - 4} height={30} fill={valor < 0.3 ? X.rojo : color} />
      ))}
    </svg>
  );
};

export const CORAZON = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];

/** Zona útil: libre arriba (cabecera de Instagram) y abajo (descripción y botones) */
export const Pagina: React.FC<{ children: React.ReactNode; gap?: number; centro?: boolean }> = ({ children, gap = 30, centro = false }) => (
  <AbsoluteFill style={{ top: 210, bottom: 500, left: 70, right: 70, width: "auto", height: "auto", flexDirection: "column", alignItems: "center", justifyContent: centro ? "center" : "flex-start", gap }}>
    {children}
  </AbsoluteFill>
);

// ─── Marco del Reel ─────────────────────────────────────────────────────────
const hash = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const Fondo: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${X.fondo} 0%, #222a4a 100%)` }}>
      <svg width={1080} height={1920} shapeRendering="crispEdges" style={{ position: "absolute" }}>
        {Array.from({ length: 90 }).map((_, i) => {
          const x = Math.floor(hash(i) * 135) * 8;
          const y = Math.floor(hash(i + 500) * 240) * 8;
          const brilla = Math.floor((frame + i * 7) / 15) % 4 === 0;
          const s = hash(i + 900) > 0.8 ? 8 : 4;
          return <rect key={i} x={x} y={y} width={s} height={s} fill={brilla ? X.blanco : X.grisOsc} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Líneas de TV vieja por encima de todo */
const Lineas: React.FC = () => <AbsoluteFill style={{ background: "repeating-linear-gradient(180deg, rgba(0,0,0,0) 0 4px, rgba(0,0,0,0.13) 4px 6px)", pointerEvents: "none" }} />;

/** Transición: la pantalla se arma y se desarma en cuadraditos */
const Disuelve: React.FC<{ dur: number; primera: boolean; children: React.ReactNode }> = ({ dur, primera, children }) => {
  const frame = useCurrentFrame();
  const entra = primera ? 1 : Math.min(1, frame / 12);
  const sale = Math.max(0, (frame - (dur - 10)) / 10);
  const cols = 18;
  const filas = 32;
  const lado = 60;
  const tapas: React.ReactNode[] = [];
  if (entra < 1 || sale > 0)
    for (let y = 0; y < filas; y++)
      for (let x = 0; x < cols; x++) {
        const h = hash(x * 97 + y * 13);
        const tapado = h > entra || h < sale;
        if (tapado) tapas.push(<rect key={`${x}-${y}`} x={x * lado} y={y * lado} width={lado} height={lado} fill={X.fondo} />);
      }
  return (
    <AbsoluteFill>
      {children}
      {tapas.length > 0 && (
        <svg width={1080} height={1920} shapeRendering="crispEdges" style={{ position: "absolute", inset: 0 }}>
          {tapas}
        </svg>
      )}
    </AbsoluteFill>
  );
};

const Hud: React.FC<{ total: number; inicios: number[] }> = ({ total, inicios }) => {
  const frame = useCurrentFrame();
  const nivel = inicios.filter((s) => frame >= s).length;
  const bloques = 24;
  const llenos = Math.floor((frame / total) * bloques);
  return (
    <>
      <div style={{ position: "absolute", left: 60, top: 60 }}>
        <PixelTexto texto={`NIVEL ${nivel}/${inicios.length}`} cell={5} color={X.amarillo} ancho={400} alinear="left" />
      </div>
      <div style={{ position: "absolute", right: 60, top: 56, display: "flex", gap: 12 }}>
        {[0, 1, 2].map((i) => (
          <Sprite key={i} filas={CORAZON} colores={{ "#": X.rojo }} cell={6} />
        ))}
      </div>
      <svg width={960} height={22} shapeRendering="crispEdges" style={{ position: "absolute", left: 60, top: 120 }}>
        {Array.from({ length: bloques }).map((_, i) => (
          <rect key={i} x={i * 40} y={0} width={34} height={22} fill={i < llenos ? X.verde : X.grisOsc} />
        ))}
      </svg>
    </>
  );
};

const Firma: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 420, display: "flex", justifyContent: "center" }}>
    <Caja color={X.cian} fondo={X.fondo} ancho={330} style={{ padding: "12px 18px" }}>
      <PixelTexto texto={FIRMA} cell={5} color={X.cian} ancho={294} />
    </Caja>
  </div>
);

export type PaginaPixel = { id: string; seg: number; Escena: React.FC };

export const ReelPixel: React.FC<{ paginas: PaginaPixel[]; fps: number; musica?: string }> = ({ paginas, fps, musica }) => {
  let desde = 0;
  const inicios: number[] = [];
  const secuencias = paginas.map((p, i) => {
    const dur = p.seg * fps;
    inicios.push(desde);
    const seq = (
      <Sequence key={p.id} from={desde} durationInFrames={dur} name={`${i + 1}. ${p.id}`}>
        <Disuelve dur={dur} primera={i === 0}>
          <p.Escena />
        </Disuelve>
      </Sequence>
    );
    desde += dur;
    return seq;
  });
  return (
    <AbsoluteFill>
      <Fondo />
      {secuencias}
      <Hud total={desde} inicios={inicios} />
      <Firma />
      <Lineas />
      {musica && <Html5Audio src={musica} volume={0.6} />}
    </AbsoluteFill>
  );
};
