// Estilo "minimalista": fondo blanco roto, tipografía negra, líneas finas y un solo color de acento.
// Entradas limpias (suben y aparecen), numeración de página y barra de progreso de 2 px.
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Html5Audio, Sequence, interpolate, useCurrentFrame } from "remotion";
import { SANS } from "../fuente";
import { FIRMA } from "./pop";

export { SANS };

export const M = {
  fondo: "#f7f6f2",
  tinta: "#111111",
  gris: "#6f6f6f",
  linea: "#d9d6cf",
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const suave = (t: number) => 1 - Math.pow(1 - t, 4);

const Acento = createContext("#ff4f2b");
/** Color de acento del reel actual */
export const useAcento = () => useContext(Acento);

/** Aparece subiendo un poco */
export const Aparece: React.FC<{ desde: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ desde, children, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + 16], [0, 1], { ...clamp, easing: suave });
  if (frame < desde) return null;
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px)`, ...style }}>{children}</div>;
};

export const Titulo: React.FC<{ children: React.ReactNode; size?: number; color?: string; alinear?: "left" | "center" }> = ({ children, size = 104, color = M.tinta, alinear = "left" }) => (
  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.0, letterSpacing: -size * 0.04, color, textAlign: alinear, textWrap: "balance" }}>{children}</div>
);

export const Texto: React.FC<{ children: React.ReactNode; size?: number; color?: string; peso?: number; alinear?: "left" | "center" }> = ({ children, size = 44, color = M.tinta, peso = 400, alinear = "left" }) => (
  <div style={{ fontFamily: SANS, fontWeight: peso, fontSize: size, lineHeight: 1.3, color, textAlign: alinear, textWrap: "pretty" }}>{children}</div>
);

/** Palabra en el color de acento */
export const Ac: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: useAcento() }}>{children}</span>;

/** Etiqueta chica en mayúsculas */
export const Etiqueta: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color }) => {
  const acento = useAcento();
  return <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: 6, textTransform: "uppercase", color: color ?? acento }}>{children}</div>;
};

/** Línea fina que se dibuja de izquierda a derecha */
export const Linea: React.FC<{ desde: number; ancho?: number; color?: string; grosor?: number }> = ({ desde, ancho = 920, color = M.tinta, grosor = 2 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + 20], [0, 1], { ...clamp, easing: suave });
  return <div style={{ width: ancho * p, height: grosor, background: color }} />;
};

/** Lista numerada separada por líneas finas */
export const Lista: React.FC<{ items: React.ReactNode[]; desde: number; paso: number; size?: number; ancho?: number }> = ({ items, desde, paso, size = 40, ancho = 920 }) => {
  const acento = useAcento();
  return (
    <div style={{ width: ancho, display: "flex", flexDirection: "column" }}>
      {items.map((it, i) => (
        <Aparece key={i} desde={desde + i * paso}>
          <div style={{ display: "flex", gap: 24, alignItems: "baseline", padding: "16px 0", borderTop: `2px solid ${M.linea}` }}>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: size * 0.7, color: acento, width: 50, flexShrink: 0 }}>{String(i + 1).padStart(2, "0")}</div>
            <Texto size={size}>{it}</Texto>
          </div>
        </Aparece>
      ))}
    </div>
  );
};

/** Zona útil: libre arriba (cabecera de Instagram) y abajo (descripción y botones) */
export const Pagina: React.FC<{ children: React.ReactNode; gap?: number; centro?: boolean }> = ({ children, gap = 34, centro = false }) => (
  <AbsoluteFill style={{ top: 220, bottom: 500, left: 80, right: 80, width: "auto", height: "auto", flexDirection: "column", alignItems: "flex-start", justifyContent: centro ? "center" : "flex-start", gap }}>
    {children}
  </AbsoluteFill>
);

// ─── Marco del Reel ─────────────────────────────────────────────────────────
const Entrada: React.FC<{ dur: number; primera: boolean; children: React.ReactNode }> = ({ dur, primera, children }) => {
  const frame = useCurrentFrame();
  const p = primera ? 1 : interpolate(frame, [0, 14], [0, 1], { ...clamp, easing: suave });
  const sale = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
  return <AbsoluteFill style={{ opacity: Math.min(p, sale), transform: `translateY(${(1 - p) * 40}px)` }}>{children}</AbsoluteFill>;
};

const Cabecera: React.FC<{ etiqueta: string; categoria?: string; total: number; inicios: number[] }> = ({ etiqueta, categoria, total, inicios }) => {
  const frame = useCurrentFrame();
  const acento = useAcento();
  const n = inicios.filter((s) => frame >= s).length;
  return (
    <>
      <div style={{ position: "absolute", left: 80, right: 80, top: 70, display: "flex", justifyContent: "space-between", fontFamily: SANS, fontWeight: 600, fontSize: 26, letterSpacing: 4, color: M.tinta }}>
        <span style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {categoria && <span style={{ background: acento, color: "#fff", fontWeight: 800, fontSize: 34, letterSpacing: 5, padding: "8px 20px 6px", marginTop: -10 }}>{categoria.toUpperCase()}</span>}
          <span>{etiqueta.toUpperCase()}</span>
        </span>
        <span>
          <span style={{ color: acento }}>{String(n).padStart(2, "0")}</span> / {String(inicios.length).padStart(2, "0")}
        </span>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 130, height: 2, background: M.linea }}>
        <div style={{ width: `${(frame / total) * 100}%`, height: 2, background: M.tinta }} />
      </div>
    </>
  );
};

const Firma: React.FC = () => {
  const acento = useAcento();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 420, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: M.tinta, borderBottom: `3px solid ${acento}`, paddingBottom: 4 }}>{FIRMA}</div>
    </div>
  );
};

export type PaginaMinimal = { id: string; seg: number; Escena: React.FC };

/** `categoria`: etiqueta resaltada con el color de acento arriba a la izquierda (por ejemplo, "Salud") */
export const ReelMinimal: React.FC<{ paginas: PaginaMinimal[]; fps: number; musica?: string; acento?: string; etiqueta: string; categoria?: string }> = ({ paginas, fps, musica, acento = "#ff4f2b", etiqueta, categoria }) => {
  let desde = 0;
  const inicios: number[] = [];
  const secuencias = paginas.map((p, i) => {
    const dur = p.seg * fps;
    inicios.push(desde);
    const seq = (
      <Sequence key={p.id} from={desde} durationInFrames={dur} name={`${i + 1}. ${p.id}`}>
        <Entrada dur={dur} primera={i === 0}>
          <p.Escena />
        </Entrada>
      </Sequence>
    );
    desde += dur;
    return seq;
  });
  return (
    <Acento.Provider value={acento}>
      <AbsoluteFill style={{ background: M.fondo }}>
        {secuencias}
        <Cabecera etiqueta={etiqueta} categoria={categoria} total={desde} inicios={inicios} />
        <Firma />
        {musica && <Html5Audio src={musica} volume={0.8} />}
      </AbsoluteFill>
    </Acento.Provider>
  );
};
