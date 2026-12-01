// Estilo "acuarela": papel con textura, manchas de color que se expanden como pintura mojada,
// títulos con serifa en cursiva, entradas suaves con desenfoque y sección resaltada arriba.
import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, interpolate, useCurrentFrame } from "remotion";
import { SANS } from "../fuente";
import { FIRMA } from "./pop";

export { SANS };
export const SERIF = "'Liberation Serif', 'DejaVu Serif', serif";

export const A = {
  papel: "#fbf8f2",
  tinta: "#2f2a33",
  gris: "#6e6873",
  rojo: "#d9534f",
  coral: "#ef8a6f",
  azul: "#4a7fc1",
  celeste: "#7fb6dd",
  verde: "#5aa27c",
  violeta: "#8e6bbf",
  amarillo: "#e9b949",
  rosa: "#e38fb0",
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const suave = (t: number) => 1 - Math.pow(1 - t, 3);

/** Filtros de acuarela (bordes irregulares). Incluir dentro de cada <svg>. */
export const Defs: React.FC = () => (
  <defs>
    {[1, 2, 3, 4, 5, 6].map((s) => (
      <filter key={s} id={`acuarela-${s}`} x="-30%" y="-30%" width="160%" height="160%">
        <feTurbulence type="fractalNoise" baseFrequency={0.012 + s * 0.002} numOctaves={3} seed={s * 7} result="ruido" />
        <feDisplacementMap in="SourceGraphic" in2="ruido" scale={46} xChannelSelector="R" yChannelSelector="G" result="movido" />
        <feGaussianBlur in="movido" stdDeviation={2.5} />
      </filter>
    ))}
  </defs>
);

/** Mancha de acuarela que se expande */
export const Mancha: React.FC<{ cx: number; cy: number; r: number; color: string; desde?: number; dur?: number; opacidad?: number; semilla?: number; rx?: number }> = ({
  cx,
  cy,
  r,
  color,
  desde = 0,
  dur = 40,
  opacidad = 0.42,
  semilla = 1,
  rx,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + dur], [0, 1], { ...clamp, easing: suave });
  if (p <= 0) return null;
  const radio = r * (0.3 + 0.7 * p);
  const radioX = (rx ?? r) * (0.3 + 0.7 * p);
  return (
    <g filter={`url(#acuarela-${semilla})`} opacity={p}>
      <ellipse cx={cx} cy={cy} rx={radioX} ry={radio} fill={color} opacity={opacidad} />
      <ellipse cx={cx} cy={cy} rx={radioX * 0.96} ry={radio * 0.96} fill="none" stroke={color} strokeWidth={10} opacity={opacidad * 0.7} />
      <ellipse cx={cx - radioX * 0.2} cy={cy - radio * 0.2} rx={radioX * 0.45} ry={radio * 0.4} fill={color} opacity={opacidad * 0.5} />
    </g>
  );
};

/** Aparece con desenfoque, como tinta que se asienta */
export const Aparece: React.FC<{ desde: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ desde, children, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + 20], [0, 1], { ...clamp, easing: suave });
  if (frame < desde) return null;
  return <div style={{ opacity: p, filter: `blur(${(1 - p) * 8}px)`, ...style }}>{children}</div>;
};

export const Titulo: React.FC<{ children: React.ReactNode; size?: number; color?: string; alinear?: "left" | "center" }> = ({ children, size = 96, color = A.tinta, alinear = "center" }) => (
  <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: size, lineHeight: 1.05, color, textAlign: alinear, textWrap: "balance" }}>{children}</div>
);

export const Texto: React.FC<{ children: React.ReactNode; size?: number; color?: string; peso?: number; alinear?: "left" | "center" }> = ({ children, size = 42, color = A.tinta, peso = 500, alinear = "center" }) => (
  <div style={{ fontFamily: SANS, fontWeight: peso, fontSize: size, lineHeight: 1.35, color, textAlign: alinear, textWrap: "balance" }}>{children}</div>
);

/** Palabra con una pincelada de color detrás */
export const Pincel: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = A.amarillo }) => (
  <span style={{ background: `linear-gradient(100deg, ${color}00 0%, ${color}66 6%, ${color}55 90%, ${color}00 100%)`, borderRadius: "40% 20% 35% 25%", padding: "0 12px" }}>{children}</span>
);

/** Tarjeta con un lavado de color de fondo */
export const Lavado: React.FC<{ children: React.ReactNode; color?: string; ancho?: number; style?: React.CSSProperties }> = ({ children, color = A.celeste, ancho = 900, style }) => (
  <div style={{ width: ancho, padding: "22px 30px", borderRadius: "38px 26px 42px 30px", background: `radial-gradient(ellipse at 30% 35%, ${color}66 0%, ${color}40 55%, ${color}18 80%, ${color}00 100%)`, ...style }}>{children}</div>
);

/** Zona útil: libre arriba (cabecera de Instagram) y abajo (descripción y botones) */
export const Pagina: React.FC<{ children: React.ReactNode; gap?: number; centro?: boolean }> = ({ children, gap = 30, centro = false }) => (
  <AbsoluteFill style={{ top: 220, bottom: 500, left: 80, right: 80, width: "auto", height: "auto", flexDirection: "column", alignItems: "center", justifyContent: centro ? "center" : "flex-start", gap }}>
    {children}
  </AbsoluteFill>
);

// ─── Marco del Reel ─────────────────────────────────────────────────────────
const Papel: React.FC = () => (
  <AbsoluteFill style={{ background: A.papel }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <Defs />
      <filter id="grano">
        <feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={3} />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0 0.35  0 0 0 0.09 0" />
      </filter>
      <rect width={1080} height={1920} filter="url(#grano)" />
      {/* lavados suaves de las esquinas */}
      <Mancha cx={-40} cy={1720} r={360} color={A.celeste} opacidad={0.22} semilla={2} dur={1} />
      <Mancha cx={1120} cy={260} r={300} color={A.rosa} opacidad={0.18} semilla={4} dur={1} />
    </svg>
  </AbsoluteFill>
);

/** Transición: la página nueva aparece desenfocada y se asienta */
const Asienta: React.FC<{ dur: number; primera: boolean; children: React.ReactNode }> = ({ dur, primera, children }) => {
  const frame = useCurrentFrame();
  const p = primera ? 1 : interpolate(frame, [0, 18], [0, 1], { ...clamp, easing: suave });
  const sale = interpolate(frame, [dur - 10, dur], [1, 0], clamp);
  return <AbsoluteFill style={{ opacity: Math.min(p, sale), filter: p < 1 ? `blur(${(1 - p) * 12}px)` : undefined }}>{children}</AbsoluteFill>;
};

const Cabecera: React.FC<{ categoria: string; inicios: number[]; color: string }> = ({ categoria, inicios, color }) => {
  const frame = useCurrentFrame();
  const n = inicios.filter((s) => frame >= s).length;
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 66, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <span style={{ background: color, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: 5, padding: "8px 22px 6px", borderRadius: "14px 6px 16px 8px" }}>{categoria.toUpperCase()}</span>
      <div style={{ display: "flex", gap: 10 }}>
        {inicios.map((_, i) => (
          <div key={i} style={{ width: 18, height: 18, borderRadius: "50%", background: i < n ? color : "transparent", border: `3px solid ${color}`, opacity: i < n ? 0.85 : 0.45 }} />
        ))}
      </div>
    </div>
  );
};

const Firma: React.FC<{ color: string }> = ({ color }) => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 420, display: "flex", justifyContent: "center" }}>
    <div style={{ position: "relative", fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, fontSize: 42, color: A.tinta, padding: "0 16px" }}>
      <span style={{ position: "absolute", left: 0, right: 0, bottom: 4, height: 16, background: color, opacity: 0.35, borderRadius: "50% 30% 45% 25%" }} />
      <span style={{ position: "relative" }}>{FIRMA}</span>
    </div>
  </div>
);

export type PaginaAcuarela = { id: string; seg: number; Escena: React.FC };

export const ReelAcuarela: React.FC<{ paginas: PaginaAcuarela[]; fps: number; musica?: string; categoria?: string; color?: string }> = ({ paginas, fps, musica, categoria = "Salud", color = A.violeta }) => {
  let desde = 0;
  const inicios: number[] = [];
  const secuencias = paginas.map((p, i) => {
    const dur = p.seg * fps;
    inicios.push(desde);
    const seq = (
      <Sequence key={p.id} from={desde} durationInFrames={dur} name={`${i + 1}. ${p.id}`}>
        <Asienta dur={dur} primera={i === 0}>
          <p.Escena />
        </Asienta>
      </Sequence>
    );
    desde += dur;
    return seq;
  });
  return (
    <AbsoluteFill>
      <Papel />
      {secuencias}
      <Cabecera categoria={categoria} inicios={inicios} color={color} />
      <Firma color={color} />
      {musica && <Html5Audio src={musica} volume={0.8} />}
    </AbsoluteFill>
  );
};
