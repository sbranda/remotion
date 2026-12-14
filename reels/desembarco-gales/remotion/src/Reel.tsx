/**
 * Reel "El desembarco galés" (Mimosa, Puerto Madryn, 28/07/1865).
 * Estilo "Misterio" (como el reel de Mary Celeste): etiqueta magenta arriba,
 * subtítulos grandes en mayúsculas condensadas con la palabra que suena en una caja
 * magenta, y "@sebranda" abajo al centro. Los tres clips de Gemini traen la voz.
 */
import React, { useState } from "react";
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random,
  spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import lt from "./linea-de-tiempo.json";

export const LT = lt;
export const FPS = lt.fps;
const MAGENTA = "#e0245e";
const TITULO = "'Reel Anton', sans-serif";
const s = (seg: number) => Math.round(seg * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const fuentesCss = `@font-face { font-family: "Reel Anton"; src: url("${staticFile("fuentes/anton-latin-400-normal.woff2")}") format("woff2"); }`;
const useFuentes = () => {
  const [handle] = useState(() => delayRender("Cargando fuentes"));
  React.useEffect(() => {
    document.fonts.load("400 10px 'Reel Anton'").then(() => continueRender(handle));
  }, [handle]);
};

/** Contorno negro grueso como en los subtítulos de TikTok. */
const contorno = (px: number) =>
  [
    `${px}px 0 0 #000`, `-${px}px 0 0 #000`, `0 ${px}px 0 #000`, `0 -${px}px 0 #000`,
    `${px}px ${px}px 0 #000`, `-${px}px ${px}px 0 #000`, `${px}px -${px}px 0 #000`, `-${px}px -${px}px 0 #000`,
    `0 6px 18px rgba(0,0,0,.7)`,
  ].join(", ");

const Caja: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ background: MAGENTA, borderRadius: 14, padding: "0 18px", boxShadow: "0 0 0 5px #000, 0 10px 24px rgba(0,0,0,.5)", textShadow: "0 4px 14px rgba(0,0,0,.45)" }}>
    {children}
  </span>
);

/** Zoom rápido que vuelve solo, en las palabras clave. */
const golpe = (f: number) =>
  LT.golpes.reduce((acc, g) => {
    const d = f - s(g);
    return d < 0 || d > 14 ? acc : acc + 0.07 * Math.exp(-d / 4);
  }, 0);

const Destellos: React.FC = () => {
  const f = useCurrentFrame();
  const marcas = [0, 1.05, 2.15, ...LT.golpes];
  const o = marcas.reduce((acc, g) => {
    const d = f - s(g);
    return d < 0 || d > 8 ? acc : Math.max(acc, 0.45 * (1 - d / 8));
  }, 0);
  // corte del gancho al primer clip: flash fuerte
  const corte = interpolate(f, [s(LT.gancho) - 5, s(LT.gancho) - 1, s(LT.gancho) + 6], [0, 0.95, 0], clamp);
  return <AbsoluteFill style={{ background: "#fff", opacity: Math.max(o, corte), mixBlendMode: "screen" }} />;
};

// ---------------------------------------------------------------- gancho
const PALABRAS_GANCHO: { en: number; antes: string; caja: string; despues?: string }[] = [
  { en: 0, antes: "", caja: "153", despues: "GALESES" },
  { en: 1.05, antes: "BUSCANDO EL", caja: "PARAÍSO" },
  { en: 2.15, antes: "Y LLEGARON", caja: "ACÁ" },
];

const Gancho: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  // de muy cerca del Mimosa hacia el plano del presentador señalándolo
  const escala = interpolate(f, [0, s(LT.gancho)], [2.7, 1.45], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ultimo = [...PALABRAS_GANCHO].reverse().find((p) => f >= s(p.en))!;
  const d = f - s(ultimo.en);
  const p = spring({ frame: d, fps, config: { damping: 11, stiffness: 220 } });
  const temblor = d < 10 ? (random(`g${f}`) - 0.5) * 22 * (1 - d / 10) : 0;
  const blur = interpolate(f, [s(LT.gancho) - 6, s(LT.gancho) + 2], [0, 14], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${escala}) translate(${temblor * 0.3}px, ${temblor * 0.2}px)`, transformOrigin: "58% 34.5%", filter: `contrast(1.15) saturate(.85) brightness(.82) blur(${blur}px)` }}>
        <OffthreadVideo src={staticFile(LT.clips[1].src)} startFrom={s(3.3)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 30%, rgba(0,0,0,.7) 100%)" }} />
      <div
        style={{
          position: "absolute", left: 40, top: 1080, width: 1000, textAlign: "center", fontFamily: TITULO, fontSize: 150, lineHeight: 1.12, color: "white",
          textShadow: contorno(6), transform: `translate(${temblor}px, 0) scale(${1.7 - 0.7 * p})`, opacity: Math.min(1, p * 2),
        }}
      >
        {ultimo.antes && <div>{ultimo.antes}</div>}
        <Caja>{ultimo.caja}</Caja>
        {ultimo.despues && <div>{ultimo.despues}</div>}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- clips con la voz
const Clip: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const c = LT.clips[i];
  const inicio = s(c.inicio);
  // entrada suave: fundido + desenfoque + leve zoom (el primero entra con el flash)
  const entrada = i === 0 ? 6 : 15;
  const op = interpolate(f, [0, entrada], [0, 1], clamp);
  const blur = interpolate(f, [0, entrada], [i === 0 ? 18 : 12, 0], clamp);
  const extra = interpolate(f, [0, entrada + 6], [1.08, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  // escala base desde arriba: deja afuera los subtítulos quemados del clip
  // (en el primer clip están más arriba, por eso necesita más zoom)
  const base = i === 0 ? 1.42 : 1.3;
  const empuje = interpolate(f, [0, durationInFrames], [base, base + 0.08]);
  const escala = (empuje + golpe(f + inicio)) * extra;
  const vol = (fr: number) => interpolate(fr, [0, 4, durationInFrames - 8, durationInFrames - 1], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: op, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${escala})`, transformOrigin: i === 0 ? "40% 0%" : "50% 0%", filter: `blur(${blur}px) contrast(1.06) saturate(1.08)` }}>
        <OffthreadVideo src={staticFile(c.src)} startFrom={s(c.desde)} volume={vol} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Cuadro final congelado del último clip, para el cierre. */
const Congelado: React.FC = () => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const escala = interpolate(f, [0, durationInFrames], [1.38, 1.5]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile("cuadros/ilusion-final.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${escala})`, transformOrigin: "50% 0%", filter: "contrast(1.06) saturate(1.08)" }} />
    </AbsoluteFill>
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
  for (const p of LT.palabras as Palabra[]) {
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
  return (
    <div style={{ position: "absolute", left: 60, top: 1250, width: 960, display: "flex", justifyContent: "center", alignItems: "center", flexWrap: "wrap", gap: "0 26px", transform: `scale(${0.85 + 0.15 * pop})` }}>
      {g.palabras.map((p, i) => {
        const on = i === activa;
        return (
          <span
            key={i}
            style={{
              fontFamily: TITULO, fontSize: 118, lineHeight: 1.15, textTransform: "uppercase", color: "white",
              textShadow: on ? "0 4px 14px rgba(0,0,0,.45)" : contorno(5),
              background: on ? MAGENTA : "transparent", borderRadius: 14, padding: on ? "0 18px" : "0", margin: on ? "0 -18px" : 0,
              boxShadow: on ? "0 0 0 5px #000, 0 10px 24px rgba(0,0,0,.5)" : undefined, position: "relative", zIndex: on ? 1 : 0,
            }}
          >
            {p.texto.replace(/[.,:]+$/, "")}
          </span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- cierre
const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const entra = (desde: number) => spring({ frame: f - desde, fps, config: { damping: 12, stiffness: 200 } });
  const a = entra(0);
  const b = entra(12);
  const c = entra(34);
  const oscuro = interpolate(f, [0, 20], [0, 0.45], clamp);
  const negro = interpolate(f, [durationInFrames - 12, durationInFrames - 1], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#000", opacity: oscuro }} />
      <div style={{ position: "absolute", left: 40, top: 900, width: 1000, textAlign: "center", fontFamily: TITULO, color: "white" }}>
        <div style={{ fontSize: 84, letterSpacing: 2, textShadow: contorno(4), opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - a) * 40}px)` }}>28 DE JULIO DE 1865</div>
        <div style={{ fontSize: 132, lineHeight: 1.2, marginTop: 10, textShadow: contorno(6), opacity: Math.min(1, b * 1.5), transform: `scale(${1.5 - 0.5 * b})` }}>
          NACE LA PATAGONIA
          <br />
          <Caja>GALESA</Caja>
        </div>
        <div style={{ fontSize: 58, marginTop: 46, textShadow: contorno(3), opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 30}px)` }}>¿LA CONOCÍAS? COMENTÁ ↓</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: negro }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- marco fijo
const Etiqueta: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 48, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
    <div style={{ fontFamily: TITULO, fontSize: 76, lineHeight: 1, color: "white", background: MAGENTA, borderRadius: 14, padding: "14px 30px 12px", letterSpacing: 2, boxShadow: "0 8px 24px rgba(0,0,0,.45)", textShadow: "0 2px 6px rgba(0,0,0,.35)" }}>
      HISTORIA
    </div>
    <div style={{ fontFamily: TITULO, fontSize: 40, letterSpacing: 4, color: "white", textShadow: contorno(3) }}>PUERTO MADRYN · 1865</div>
  </div>
);

const Firma: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 1735, width: 1080, textAlign: "center", fontFamily: TITULO, fontSize: 62, color: "rgba(255,255,255,.9)", textShadow: contorno(3), letterSpacing: 1 }}>
    @sebranda
  </div>
);

const Grano: React.FC = () => {
  const f = useCurrentFrame();
  const ox = Math.floor(random(`gx${f}`) * 200);
  const oy = Math.floor(random(`gy${f}`) * 200);
  return (
    <AbsoluteFill
      style={{
        opacity: 0.12, mixBlendMode: "overlay", backgroundPosition: `${ox}px ${oy}px`,
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>\")",
      }}
    />
  );
};

export const Reel: React.FC = () => {
  useFuentes();
  const f = useCurrentFrame();
  const conVoz = f >= s(LT.gancho) && f < s(LT.finVoz + 0.25);
  const ultimo = LT.clips[LT.clips.length - 1];
  const finClips = s(ultimo.inicio + ultimo.hasta - ultimo.desde);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{fuentesCss}</style>
      <Sequence name="gancho" durationInFrames={s(LT.gancho) + 2}>
        <Gancho />
      </Sequence>
      {LT.clips.map((c, i) => (
        <Sequence key={c.id} name={c.id} from={s(c.inicio)} durationInFrames={s(c.hasta - c.desde)}>
          <Clip i={i} />
        </Sequence>
      ))}
      <Sequence name="congelado" from={finClips - 1}>
        <Congelado />
      </Sequence>
      {/* sombras suaves arriba y abajo + viñeta, para que se lea todo */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 420, background: "linear-gradient(180deg, rgba(0,0,0,.5), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 820, background: "linear-gradient(0deg, rgba(0,0,0,.6), rgba(0,0,0,0))" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)" }} />
      <Grano />
      <Destellos />
      {conVoz && <Subtitulos />}
      <Sequence name="cierre" from={s(LT.finVoz + 0.3)}>
        <Cierre />
      </Sequence>
      <Etiqueta />
      <Firma />
      <Audio src={staticFile("audio/ambiente.wav")} volume={0.7} />
    </AbsoluteFill>
  );
};
