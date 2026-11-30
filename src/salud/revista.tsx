// Estilo "revista / editorial": papel crema, titulares grandes con serifa, bajadas en cursiva,
// citas destacadas, sección resaltada arriba ("SALUD"), número de página y la firma como "por @sebranda".
import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, interpolate, useCurrentFrame } from "remotion";
import { SANS } from "../fuente";
import { FIRMA } from "./pop";

export { SANS };
export const SERIF = "'Liberation Serif', 'DejaVu Serif', serif";

export const R = {
  papel: "#f2ece0",
  tinta: "#161412",
  gris: "#6b645a",
  linea: "#cfc6b6",
  rojo: "#c8102e",
  ocre: "#c98b2b",
  azul: "#1f4e79",
  verde: "#2e6b4f",
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const suave = (t: number) => 1 - Math.pow(1 - t, 3);

/** Aparece deslizándose desde la izquierda */
export const Aparece: React.FC<{ desde: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ desde, children, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + 16], [0, 1], { ...clamp, easing: suave });
  if (frame < desde) return null;
  return <div style={{ opacity: p, transform: `translateX(${(1 - p) * -40}px)`, ...style }}>{children}</div>;
};

/** Titular grande con serifa */
export const Titular: React.FC<{ children: React.ReactNode; size?: number; color?: string; alinear?: "left" | "center" }> = ({ children, size = 110, color = R.tinta, alinear = "left" }) => (
  <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: size, lineHeight: 0.98, letterSpacing: -size * 0.02, color, textAlign: alinear, textWrap: "balance" }}>{children}</div>
);

/** Bajada en cursiva */
export const Bajada: React.FC<{ children: React.ReactNode; size?: number; color?: string; alinear?: "left" | "center" }> = ({ children, size = 46, color = R.gris, alinear = "left" }) => (
  <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: size, lineHeight: 1.25, color, textAlign: alinear, textWrap: "pretty" }}>{children}</div>
);

/** Texto de columna */
export const Texto: React.FC<{ children: React.ReactNode; size?: number; color?: string; alinear?: "left" | "center" }> = ({ children, size = 44, color = R.tinta, alinear = "left" }) => (
  <div style={{ fontFamily: SERIF, fontSize: size, lineHeight: 1.35, color, textAlign: alinear, textWrap: "pretty" }}>{children}</div>
);

/** Rúbrica: etiqueta chica en mayúsculas */
export const Rubrica: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = R.rojo }) => (
  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: 6, textTransform: "uppercase", color }}>{children}</div>
);

/** Doble línea editorial */
export const Regla: React.FC<{ desde: number; ancho?: number }> = ({ desde, ancho = 920 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + 18], [0, 1], { ...clamp, easing: suave });
  return (
    <div style={{ width: ancho * p }}>
      <div style={{ height: 4, background: R.tinta }} />
      <div style={{ height: 1, background: R.tinta, marginTop: 4 }} />
    </div>
  );
};

/** Cita destacada con comillas grandes */
export const Cita: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 56, color = R.tinta }) => (
  <div style={{ position: "relative", paddingLeft: 70 }}>
    <div style={{ position: "absolute", left: 0, top: -size * 0.35, fontFamily: SERIF, fontWeight: 700, fontSize: size * 2.2, color: R.rojo, lineHeight: 1 }}>“</div>
    <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: size, lineHeight: 1.15, color }}>{children}</div>
  </div>
);

export const Emoji: React.FC<{ e: string; size?: number }> = ({ e, size = 80 }) => (
  <span style={{ fontSize: size, lineHeight: 1, fontFamily: "'Noto Color Emoji', 'Apple Color Emoji', sans-serif" }}>{e}</span>
);

/** Zona útil: libre arriba (cabecera de Instagram) y abajo (descripción y botones) */
export const Pagina: React.FC<{ children: React.ReactNode; gap?: number; centro?: boolean }> = ({ children, gap = 30, centro = false }) => (
  <AbsoluteFill style={{ top: 230, bottom: 500, left: 80, right: 80, width: "auto", height: "auto", flexDirection: "column", alignItems: "flex-start", justifyContent: centro ? "center" : "flex-start", gap }}>
    {children}
  </AbsoluteFill>
);

// ─── Marco del Reel ─────────────────────────────────────────────────────────
const Papel: React.FC = () => (
  <AbsoluteFill style={{ background: R.papel }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.5) 0%, rgba(0,0,0,0) 60%), radial-gradient(ellipse at 80% 90%, rgba(120,90,40,0.10) 0%, rgba(0,0,0,0) 60%)" }} />
  </AbsoluteFill>
);

/** Entrada como una página que se da vuelta */
const Hoja: React.FC<{ dur: number; primera: boolean; children: React.ReactNode }> = ({ dur, primera, children }) => {
  const frame = useCurrentFrame();
  const p = primera ? 1 : interpolate(frame, [0, 16], [0, 1], { ...clamp, easing: suave });
  const sale = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: sale, transform: `perspective(2200px) rotateY(${(1 - p) * -70}deg)`, transformOrigin: "left center" }}>
      <AbsoluteFill style={{ background: R.papel, boxShadow: p < 1 ? `20px 0 60px rgba(0,0,0,${0.3 * (1 - p)})` : undefined }} />
      {children}
    </AbsoluteFill>
  );
};

const Cabecera: React.FC<{ categoria: string; titulo: string; inicios: number[] }> = ({ categoria, titulo, inicios }) => {
  const frame = useCurrentFrame();
  const n = inicios.filter((s) => frame >= s).length;
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 66 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <span style={{ background: R.rojo, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 34, letterSpacing: 6, padding: "8px 20px 6px" }}>{categoria.toUpperCase()}</span>
          <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 32, color: R.gris }}>{titulo}</span>
        </div>
        <span style={{ fontFamily: SERIF, fontSize: 30, color: R.tinta }}>p. {String(n).padStart(2, "0")}</span>
      </div>
      <div style={{ height: 3, background: R.tinta, marginTop: 14 }} />
    </div>
  );
};

const Firma: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 420, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 38, color: R.tinta }}>
      por <span style={{ fontStyle: "normal", fontWeight: 700 }}>{FIRMA}</span>
    </div>
  </div>
);

export type PaginaRevista = { id: string; seg: number; Escena: React.FC };

export const ReelRevista: React.FC<{ paginas: PaginaRevista[]; fps: number; musica?: string; categoria?: string; titulo: string }> = ({ paginas, fps, musica, categoria = "Salud", titulo }) => {
  let desde = 0;
  const inicios: number[] = [];
  const secuencias = paginas.map((p, i) => {
    const dur = p.seg * fps;
    inicios.push(desde);
    const seq = (
      <Sequence key={p.id} from={desde} durationInFrames={dur} name={`${i + 1}. ${p.id}`}>
        <Hoja dur={dur} primera={i === 0}>
          <p.Escena />
        </Hoja>
      </Sequence>
    );
    desde += dur;
    return seq;
  });
  return (
    <AbsoluteFill>
      <Papel />
      {secuencias}
      <Cabecera categoria={categoria} titulo={titulo} inicios={inicios} />
      <Firma />
      {musica && <Html5Audio src={musica} volume={0.8} />}
    </AbsoluteFill>
  );
};
