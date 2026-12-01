import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, MAQUINA, PLOMO, ROJO, TITULO } from "./estilo";

type Ease = (t: number) => number;

export const ease = {
  sine: Easing.inOut(Easing.sin),
  out3: Easing.out(Easing.cubic),
  in2: Easing.in(Easing.quad),
  out2: Easing.out(Easing.quad),
};

/** Interpolación entre dos frames con easing y valores fijos fuera del rango. */
export const tramo = (f: number, a: number, b: number, v0: number, v1: number, e: Ease = (x) => x) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/** Sacudida de cámara que decae después del frame `en`. */
export const sacudida = (f: number, en: number, fuerza = 18, dur = 14) => {
  if (f < en || f > en + dur) return { x: 0, y: 0 };
  const k = 1 - (f - en) / dur;
  return { x: (random(`x${f}`) - 0.5) * 2 * fuerza * k, y: (random(`y${f}`) - 0.5) * 2 * fuerza * k };
};

/**
 * Imagen a pantalla completa con efecto Ken Burns. Los hijos se posicionan en % de la imagen,
 * así siguen al encuadre cuando la cámara se mueve.
 */
export const Foto: React.FC<{
  src: string;
  escala: [number, number];
  x?: [number, number];
  y?: [number, number];
  origen?: string;
  e?: Ease;
  temblor?: { x: number; y: number };
  filtro?: string;
  children?: React.ReactNode;
}> = ({ src, escala, x = [0, 0], y = [0, 0], origen = "50% 50%", e = ease.sine, temblor = { x: 0, y: 0 }, filtro, children }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = tramo(f, 0, durationInFrames, 0, 1, e);
  const sc = escala[0] + (escala[1] - escala[0]) * p;
  const tx = x[0] + (x[1] - x[0]) * p + temblor.x;
  const ty = y[0] + (y[1] - y[0]) * p + temblor.y;
  return (
    <div
      style={{
        position: "absolute", left: -60, top: -115, width: 1200, height: 2150,
        transformOrigin: origen, transform: `translate(${tx}px, ${ty}px) scale(${sc})`, filter: filtro,
      }}
    >
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {children}
    </div>
  );
};

/** Degradés arriba (para la cabecera) y abajo (para los subtítulos), más viñeta. */
export const Velos: React.FC<{ abajo?: number }> = ({ abajo = 0.85 }) => (
  <>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 700, background: "linear-gradient(180deg, rgba(0,0,0,.7) 0%, rgba(0,0,0,0) 100%)" }} />
    <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 1100, background: `linear-gradient(0deg, rgba(0,0,0,${abajo}) 0%, rgba(0,0,0,${abajo * 0.5}) 55%, rgba(0,0,0,0) 100%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)" }} />
  </>
);

/** Grano de película que cambia en cada frame, más líneas de polvo ocasionales. */
export const Grano: React.FC = () => {
  const f = useCurrentFrame();
  const ox = Math.floor(random(`gx${f}`) * 200);
  const oy = Math.floor(random(`gy${f}`) * 200);
  const raya = random(`r${Math.floor(f / 3)}`) > 0.82;
  const rx = random(`rx${Math.floor(f / 3)}`) * 1080;
  const parpadeo = 0.96 + random(`p${f}`) * 0.04;
  return (
    <>
      <AbsoluteFill
        style={{
          opacity: 0.16, mixBlendMode: "overlay", backgroundPosition: `${ox}px ${oy}px`,
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>\")",
        }}
      />
      {raya && <div style={{ position: "absolute", left: rx, top: 0, width: 2, height: 1920, background: "rgba(255,255,255,.12)" }} />}
      <AbsoluteFill style={{ background: "#000", opacity: 1 - parpadeo }} />
    </>
  );
};

export const Negro: React.FC<{ opacidad: number }> = ({ opacidad }) => <AbsoluteFill style={{ background: "#000", opacity: opacidad }} />;

/** Destello blanco (corte de flash). */
export const Destello: React.FC<{ en: number; dur?: number; color?: string; max?: number }> = ({ en, dur = 8, color = "#fff", max = 0.9 }) => {
  const f = useCurrentFrame();
  const o = f < en ? 0 : tramo(f, en, en + dur, max, 0, ease.out2);
  return <AbsoluteFill style={{ background: color, opacity: o, mixBlendMode: "screen" }} />;
};

/** Fundido desde y hacia negro en los bordes de la escena. */
export const useFundido = (entrada = 0.3, salida = 0.25) => {
  const f = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const ent = entrada > 0 ? tramo(f, 0, entrada * fps, 1, 0, ease.out2) : 0;
  const sal = salida > 0 ? tramo(f, durationInFrames - salida * fps - 1, durationInFrames - 1, 0, 1, ease.in2) : 0;
  return Math.max(ent, sal);
};

/** Aparece desplazándose (opacidad + traslación), y opcionalmente sale. */
export const Entra: React.FC<{
  en: number; dur?: number; dx?: number; dy?: number; sale?: number; style?: React.CSSProperties; children: React.ReactNode;
}> = ({ en, dur = 0.5, dx = 0, dy = 0, sale, style, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = tramo(f, en, en + dur * fps, 0, 1, ease.out3);
  const q = sale === undefined ? 0 : tramo(f, sale, sale + 0.35 * fps, 0, 1, ease.in2);
  return (
    <div style={{ position: "absolute", opacity: p * (1 - q), transform: `translate(${dx * (1 - p)}px, ${dy * (1 - p) - 20 * q}px)`, ...style }}>
      {children}
    </div>
  );
};

/** Tarjeta informativa con borde de color (formato Historia única). */
export const Tarjeta: React.FC<{
  color: string; tag: React.ReactNode; titulo: React.ReactNode; cuerpo?: React.ReactNode; desde: number; hasta?: number; top?: number;
}> = ({ color, tag, titulo, cuerpo, desde, hasta, top = 230 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < desde) return null;
  const p = spring({ frame: f - desde, fps, config: { damping: 15 } });
  const fuera = hasta === undefined ? 1 : tramo(f, hasta, hasta + 10, 1, 0);
  return (
    <div
      style={{
        position: "absolute", left: 60, top, width: 960, opacity: Math.min(1, p) * fuera,
        transform: `translateY(${(1 - p) * -40}px)`, background: "rgba(14,20,30,.72)", borderRadius: 30,
        borderLeft: `12px solid ${color}`, padding: "28px 38px", fontFamily: FONT, color: "white", boxShadow: "0 16px 40px rgba(0,0,0,.4)",
      }}
    >
      <span style={{ display: "inline-block", background: color, color: "#10141c", fontSize: 28, fontWeight: 700, letterSpacing: 2, padding: "6px 16px", borderRadius: 10, lineHeight: 1.2 }}>{tag}</span>
      <div style={{ fontSize: 54, fontWeight: 700, margin: "14px 0 6px", lineHeight: 1.1 }}>{titulo}</div>
      {cuerpo && <div style={{ fontSize: 38, fontWeight: 500, lineHeight: 1.3, opacity: 0.95 }}>{cuerpo}</div>}
    </div>
  );
};

/** Sello de goma rojo que golpea la pantalla. */
export const Sello: React.FC<{ en: number; texto: string; x: number; y: number; rot?: number; size?: number; color?: string }> = ({
  en, texto, x, y, rot = -8, size = 64, color = ROJO,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < en) return null;
  const p = spring({ frame: f - en, fps, config: { damping: 11, stiffness: 260 } });
  const sc = 2.2 - 1.2 * p;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${sc})`, opacity: Math.min(1, p * 1.6),
        fontFamily: MAQUINA, fontSize: size, color, border: `7px solid ${color}`, borderRadius: 14, padding: "10px 28px 4px",
        letterSpacing: 3, whiteSpace: "nowrap", background: "rgba(10,10,12,.35)", textShadow: "0 0 1px rgba(0,0,0,.4)",
        boxShadow: `0 0 0 3px rgba(10,10,12,.25), inset 0 0 18px ${color}55`,
      }}
    >
      {texto}
    </div>
  );
};

/** Título grande en Anton con efecto de metal (plomo), letra por letra. */
export const TituloPlomo: React.FC<{ en: number; lineas: string[]; top: number; size?: number; brillo?: number }> = ({ en, lineas, top, size = 150, brillo }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  let idx = 0;
  const barrido = brillo === undefined ? -1 : tramo(f, brillo, brillo + 26, -30, 130);
  return (
    <div style={{ position: "absolute", left: 0, top, width: 1080, textAlign: "center", fontFamily: TITULO, fontSize: size, lineHeight: 1.02, textTransform: "uppercase" }}>
      {lineas.map((l, li) => (
        <div key={li} style={{ whiteSpace: "nowrap" }}>
          {l.split("").map((c, i) => {
            const k = idx++;
            const p = spring({ frame: f - en - k * 1.2, fps, config: { damping: 12, stiffness: 220 } });
            return (
              <span
                key={i}
                style={{
                  display: "inline-block", opacity: f < en + k * 1.2 ? 0 : Math.min(1, p * 1.5),
                  transform: `translateY(${(1 - p) * -60}px) scale(${1.6 - 0.6 * p})`, minWidth: c === " " ? size * 0.25 : undefined,
                  backgroundImage: `linear-gradient(100deg, #6c737c 0%, #e9edf1 ${barrido - 12}%, #ffffff ${barrido}%, #d5dbe1 ${barrido + 12}%, ${PLOMO} 60%, #59606a 100%)`,
                  WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
                  filter: "drop-shadow(0 6px 0 rgba(0,0,0,.55)) drop-shadow(0 0 24px rgba(0,0,0,.6))",
                }}
              >
                {c}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Texto que se escribe como a máquina, letra por letra. */
export const Maquina: React.FC<{ en: number; texto: string; cps?: number; style?: React.CSSProperties; cursor?: boolean }> = ({
  en, texto, cps = 22, style, cursor = true,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < en) return null;
  const n = Math.min(texto.length, Math.floor(((f - en) / fps) * cps));
  const parpadea = cursor && (n < texto.length || Math.floor(f / 10) % 2 === 0);
  return (
    <div style={{ position: "absolute", fontFamily: MAQUINA, whiteSpace: "pre", ...style }}>
      {texto.slice(0, n)}
      <span style={{ opacity: parpadea ? 1 : 0 }}>▌</span>
    </div>
  );
};

/** Círculo marcador que late, como en una foto de expediente. */
export const Marcador: React.FC<{ en: number; x: string; y: string; r: number; color?: string }> = ({ en, x, y, r, color = ROJO }) => {
  const f = useCurrentFrame();
  if (f < en) return null;
  const p = tramo(f, en, en + 14, 0, 1, ease.out3);
  const late = 1 + 0.08 * Math.sin((f - en) / 5);
  return (
    <svg style={{ position: "absolute", left: x, top: y, width: r * 2.4, height: r * 2.4, transform: `translate(-50%, -50%) scale(${late})`, overflow: "visible" }}>
      <circle cx={r * 1.2} cy={r * 1.2} r={r} fill="none" stroke={color} strokeWidth={6} strokeDasharray={2 * Math.PI * r} strokeDashoffset={(1 - p) * 2 * Math.PI * r} strokeLinecap="round" />
    </svg>
  );
};
