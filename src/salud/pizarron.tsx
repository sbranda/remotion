// Estilo "pizarrón": pizarra verde con marco de madera, letra de tiza que se escribe sola,
// dibujos trazados con textura de tiza y un borrador que pasa entre página y página.
import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, interpolate, useCurrentFrame } from "remotion";
import { MANUSCRITA, SANS } from "../fuente";
import { FIRMA } from "./pop";

export { MANUSCRITA, SANS };

/** Colores de tiza */
export const T = {
  fondo: "#26392f",
  fondo2: "#2f4a3c",
  marco: "#7a5230",
  tiza: "#f3f1e7",
  amarillo: "#f6e27f",
  rosa: "#f5a9bb",
  celeste: "#a4dcf2",
  verde: "#b3eba6",
  naranja: "#f7c08a",
  gris: "#c9cfc6",
};

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const suave = (t: number) => 1 - Math.pow(1 - t, 3);

/** Brillo suave de tiza para textos */
const sombraTiza = (c: string) => `0 0 2px ${c}aa, 0 0 1px ${c}`;

/** Filtro de textura de tiza (va dentro de cada <svg>) */
export const FiltroTiza: React.FC<{ id?: string }> = ({ id = "tiza" }) => (
  <defs>
    <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={4} result="ruido" />
      <feDisplacementMap in="SourceGraphic" in2="ruido" scale={3} />
    </filter>
  </defs>
);

/** Trazo de tiza que se dibuja solo */
export const Trazo: React.FC<{ d: string; desde: number; dur?: number; color?: string; ancho?: number; relleno?: string }> = ({ d, desde, dur = 30, color = T.tiza, ancho = 6, relleno = "none" }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + dur], [0, 1], { ...clamp, easing: suave });
  if (frame < desde) return null;
  return <path d={d} stroke={color} strokeWidth={ancho} fill={relleno} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} filter="url(#tiza)" opacity={0.92} />;
};

/** Aparece despacio */
export const Aparece: React.FC<{ desde: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ desde, children, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + 14], [0, 1], { ...clamp, easing: suave });
  if (frame < desde) return null;
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * 16}px)`, ...style }}>{children}</div>;
};

/** Texto de tiza que se escribe de izquierda a derecha */
export const Escribe: React.FC<{ desde: number; children: React.ReactNode; size?: number; color?: string; dur?: number }> = ({ desde, children, size = 92, color = T.tiza, dur = 24 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + dur], [0, 100], clamp);
  return (
    <div style={{ fontFamily: MANUSCRITA, fontWeight: 700, fontSize: size, lineHeight: 1.05, color, textAlign: "center", clipPath: `inset(-10% ${100 - p * 1.05}% -10% -5%)`, textWrap: "balance", textShadow: sombraTiza(color) }}>
      {children}
    </div>
  );
};

export const Texto: React.FC<{ children: React.ReactNode; size?: number; color?: string; alinear?: "center" | "left" }> = ({ children, size = 48, color = T.tiza, alinear = "center" }) => (
  <div style={{ fontFamily: MANUSCRITA, fontWeight: 700, fontSize: size, lineHeight: 1.18, color, textAlign: alinear, textWrap: "balance", textShadow: sombraTiza(color) }}>{children}</div>
);

/** Palabra en color de tiza con subrayado que se dibuja */
export const Subraya: React.FC<{ children: React.ReactNode; desde: number; color?: string }> = ({ children, desde, color = T.amarillo }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [desde, desde + 14], [0, 1], clamp);
  return (
    <span style={{ position: "relative", color, display: "inline-block" }}>
      {children}
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" style={{ position: "absolute", left: 0, right: 0, bottom: -6, width: "100%", height: 14, overflow: "visible", clipPath: `inset(-100% ${(1 - p) * 105 - 5}% -100% -5%)` }}>
        <path d="M2 6 Q30 2 55 6 T98 5" stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 5 }} />
      </svg>
    </span>
  );
};

/** Recuadro de tiza */
export const Recuadro: React.FC<{ children: React.ReactNode; color?: string; ancho?: number; style?: React.CSSProperties }> = ({ children, color = T.tiza, ancho = 900, style }) => (
  <div style={{ width: ancho, border: `4px solid ${color}`, borderRadius: "22px 34px 26px 30px", padding: "16px 26px", boxShadow: `0 0 6px ${color}55`, ...style }}>{children}</div>
);

export const Emoji: React.FC<{ e: string; size?: number }> = ({ e, size = 70 }) => (
  <span style={{ fontSize: size, lineHeight: 1, fontFamily: "'Noto Color Emoji', 'Apple Color Emoji', sans-serif" }}>{e}</span>
);

/** Lista con viñetas de tiza que aparecen de a una */
export const Lista: React.FC<{ items: { marca?: string; texto: React.ReactNode }[]; desde: number; paso: number; color?: string; size?: number; ancho?: number }> = ({ items, desde, paso, color = T.tiza, size = 44, ancho = 900 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 14, width: ancho }}>
    {items.map((it, i) => (
      <Aparece key={i} desde={desde + i * paso}>
        <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>
          <div style={{ fontFamily: MANUSCRITA, fontWeight: 700, fontSize: size + 6, color, width: 44, textAlign: "center", flexShrink: 0, textShadow: sombraTiza(color) }}>{it.marca ?? "•"}</div>
          <Texto size={size} alinear="left">
            {it.texto}
          </Texto>
        </div>
      </Aparece>
    ))}
  </div>
);

/** Zona útil: libre arriba (cabecera de Instagram) y abajo (descripción y botones) */
export const Pagina: React.FC<{ children: React.ReactNode; gap?: number; centro?: boolean }> = ({ children, gap = 30, centro = false }) => (
  <AbsoluteFill style={{ top: 200, bottom: 500, left: 80, right: 80, width: "auto", height: "auto", flexDirection: "column", alignItems: "center", justifyContent: centro ? "center" : "flex-start", gap }}>
    {children}
  </AbsoluteFill>
);

// ─── Marco del Reel ─────────────────────────────────────────────────────────
const Pizarra: React.FC = () => (
  <AbsoluteFill style={{ background: T.marco }}>
    <AbsoluteFill
      style={{
        inset: 26,
        width: "auto",
        height: "auto",
        borderRadius: 10,
        background: `radial-gradient(ellipse at 30% 25%, ${T.fondo2} 0%, ${T.fondo} 60%)`,
        boxShadow: "inset 0 0 60px rgba(0,0,0,0.55)",
        overflow: "hidden",
      }}
    >
      {/* restos de tiza borrada */}
      {[
        [200, 420, 360, 110, -8],
        [700, 900, 420, 130, 6],
        [300, 1300, 500, 120, -4],
        [760, 1600, 300, 90, 10],
      ].map(([x, y, w, h, r], i) => (
        <div key={i} style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: "50%", background: "rgba(255,255,255,0.05)", filter: "blur(18px)", transform: `rotate(${r}deg)` }} />
      ))}
    </AbsoluteFill>
    {/* bandeja de tizas */}
    <div style={{ position: "absolute", left: 26, right: 26, bottom: 0, height: 30, background: "#5e3d22", boxShadow: "0 -4px 10px rgba(0,0,0,0.4)" }} />
    {[[180, T.tiza], [260, T.amarillo], [330, T.rosa]].map(([x, c]) => (
      <div key={x as number} style={{ position: "absolute", left: x as number, bottom: 14, width: 60, height: 14, borderRadius: 7, background: c as string }} />
    ))}
  </AbsoluteFill>
);

/** Entrada: el borrador pasa y aparece la página nueva */
const Borrador: React.FC<{ dur: number; primera: boolean; children: React.ReactNode }> = ({ dur, primera, children }) => {
  const frame = useCurrentFrame();
  const p = primera ? 1 : interpolate(frame, [0, 16], [0, 1], { ...clamp, easing: suave });
  const sale = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
  const x = p * 1080;
  return (
    <AbsoluteFill style={{ opacity: sale }}>
      <AbsoluteFill style={{ clipPath: `inset(0 ${100 - p * 100}% 0 0)` }}>{children}</AbsoluteFill>
      {p < 1 && (
        <div style={{ position: "absolute", left: x - 90, top: 760, width: 180, height: 110, transform: "rotate(-8deg)" }}>
          <div style={{ height: 66, background: "#a8753f", borderRadius: "14px 14px 0 0", border: "3px solid #6b4423" }} />
          <div style={{ height: 40, background: "#3c3c46", borderRadius: "0 0 10px 10px" }} />
        </div>
      )}
    </AbsoluteFill>
  );
};

const Progreso: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={960} height={20} style={{ position: "absolute", left: 60, top: 60 }}>
      <FiltroTiza />
      <rect x={4} y={6} width={Math.max(1, 952 * (frame / total))} height={8} rx={4} fill={T.amarillo} filter="url(#tiza)" />
    </svg>
  );
};

const Firma: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, bottom: 420, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: MANUSCRITA, fontWeight: 700, fontSize: 48, color: T.tiza, border: `3px solid ${T.tiza}`, borderRadius: "30px 40px 34px 38px", padding: "0 30px", textShadow: sombraTiza(T.tiza), transform: "rotate(-2deg)" }}>{FIRMA}</div>
  </div>
);

export type PaginaPizarron = { id: string; seg: number; Escena: React.FC };

export const ReelPizarron: React.FC<{ paginas: PaginaPizarron[]; fps: number; musica?: string }> = ({ paginas, fps, musica }) => {
  let desde = 0;
  const secuencias = paginas.map((p, i) => {
    const dur = p.seg * fps;
    const seq = (
      <Sequence key={p.id} from={desde} durationInFrames={dur} name={`${i + 1}. ${p.id}`}>
        <Borrador dur={dur} primera={i === 0}>
          <p.Escena />
        </Borrador>
      </Sequence>
    );
    desde += dur;
    return seq;
  });
  return (
    <AbsoluteFill>
      <Pizarra />
      {secuencias}
      <Progreso total={desde} />
      <Firma />
      {musica && <Html5Audio src={musica} volume={0.8} />}
    </AbsoluteFill>
  );
};
