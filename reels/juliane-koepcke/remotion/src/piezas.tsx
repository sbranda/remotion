import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "./estilo";

type Ease = (t: number) => number;

export const ease = {
  sine: Easing.inOut(Easing.sin),
  out3: Easing.out(Easing.cubic),
  in2: Easing.in(Easing.quad),
  out2: Easing.out(Easing.quad),
  in1: Easing.in(Easing.sin),
};

/** Interpolación entre dos frames con easing y valores fijos fuera del rango. */
export const tramo = (f: number, a: number, b: number, v0: number, v1: number, e: Ease = (x) => x) =>
  interpolate(f, [a, b], [v0, v1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/** Imagen a pantalla completa con efecto Ken Burns. */
export const Foto: React.FC<{
  src: string;
  escala: [number, number];
  x?: [number, number];
  y?: [number, number];
  e?: Ease;
  rotar?: [number, number];
  temblor?: { x: number; y: number };
  opacidad?: number;
}> = ({ src, escala, x = [0, 0], y = [0, 0], e = ease.sine, rotar = [0, 0], temblor = { x: 0, y: 0 }, opacidad = 1 }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = tramo(f, 0, durationInFrames, 0, 1, e);
  const sc = escala[0] + (escala[1] - escala[0]) * p;
  const tx = x[0] + (x[1] - x[0]) * p;
  const ty = y[0] + (y[1] - y[0]) * p;
  const rot = rotar[0] + (rotar[1] - rotar[0]) * tramo(f, 0, durationInFrames, 0, 1, ease.sine);
  return (
    <div
      style={{
        position: "absolute",
        left: -60,
        top: -100,
        width: 1200,
        height: 2120,
        opacity: opacidad,
        transform: `translate(${tx}px, ${ty}px) scale(${sc})`,
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate(${temblor.x}px, ${temblor.y}px) rotate(${rot}deg)`,
        }}
      />
    </div>
  );
};

export const Velos: React.FC<{ soloVineta?: boolean }> = ({ soloVineta }) => (
  <>
    {!soloVineta && (
      <>
        <div
          style={{
            position: "absolute", left: 0, top: 0, width: 1080, height: 760,
            background: "linear-gradient(180deg, rgba(5,6,7,.78) 0%, rgba(5,6,7,.35) 55%, rgba(5,6,7,0) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute", left: 0, bottom: 0, width: 1080, height: 1100,
            background: "linear-gradient(0deg, rgba(5,6,7,.92) 0%, rgba(5,6,7,.6) 45%, rgba(5,6,7,0) 100%)",
          }}
        />
      </>
    )}
    <AbsoluteFill
      style={{ background: "radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)" }}
    />
  </>
);

export const Negro: React.FC<{ opacidad: number }> = ({ opacidad }) => (
  <AbsoluteFill style={{ background: "#000", opacity: opacidad }} />
);

/** Fundido desde y hacia negro en los bordes de la escena. */
export const useFundido = (entrada = 0.45, salida = 0.35) => {
  const f = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const ent = tramo(f, 0, entrada * fps, 1, 0, ease.out2);
  const sal = salida > 0 ? tramo(f, durationInFrames - salida * fps - 1, durationInFrames - 1, 0, 1, ease.in2) : 0;
  return Math.max(ent, sal);
};

/** Aparece desplazándose (como un fromTo de opacidad + traslación). */
export const Entra: React.FC<{
  en: number;
  dur?: number;
  dx?: number;
  dy?: number;
  sale?: number;
  saleDur?: number;
  saleDy?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ en, dur = 0.5, dx = 0, dy = 0, sale, saleDur = 0.5, saleDy = 0, style, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = tramo(f, en, en + dur * fps, 0, 1, ease.out3);
  let o = p;
  let ty = dy * (1 - p);
  if (sale !== undefined) {
    const q = tramo(f, sale, sale + saleDur * fps, 0, 1, ease.in2);
    o *= 1 - q;
    ty += saleDy * q;
  }
  return (
    <div style={{ position: "absolute", opacity: o, transform: `translate(${dx * (1 - p)}px, ${ty}px)`, ...style }}>
      {children}
    </div>
  );
};

export const estilos = {
  kicker: {
    font: `500 30px/1.2 ${F.titular}`,
    letterSpacing: ".18em",
    textTransform: "uppercase",
    color: "rgba(244,239,230,.85)",
  } as React.CSSProperties,
  etiqueta: {
    font: `500 28px/1 ${F.titular}`,
    letterSpacing: ".2em",
    textTransform: "uppercase",
    color: "rgba(244,239,230,.7)",
  } as React.CSSProperties,
  cifra: {
    font: `700 150px/1 ${F.titular}`,
    letterSpacing: "-.01em",
    color: C.tinta,
    fontVariantNumeric: "tabular-nums",
    textShadow: "0 6px 30px rgba(0,0,0,.6)",
  } as React.CSSProperties,
};
