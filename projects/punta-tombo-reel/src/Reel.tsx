import "@fontsource/fredoka/500.css";
import "@fontsource/fredoka/600.css";
import "@fontsource/fredoka/700.css";
import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  OffthreadVideo,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";

const FONT = "Fredoka, sans-serif";
const ACCENT = "#ffc857";

export const FPS = 30;
const CLIP = 300; // 10 s per clip
const INTRO = 150;
const OUTRO = 240;
const T = 20; // transition length

type Card = { tag: string; color: string; title: string; body: string };

const CLIPS: { file: string; chapter: string; cards: [Card, Card] }[] = [
  {
    file: "clips/1-colonia.mp4",
    chapter: "1 · La colonia",
    cards: [
      {
        tag: "DÓNDE",
        color: "#2a9d8f",
        title: "Punta Tombo, Chubut",
        body: "Reserva provincial desde 1979, al sur de Trelew. Es una de las mayores colonias de pingüinos de Magallanes del continente.",
      },
      {
        tag: "CICLO",
        color: "#2a9d8f",
        title: "Vuelven cada primavera",
        body: "Llegan en septiembre para reproducirse, anidan en cuevas bajo los arbustos y en otoño migran al norte por el mar.",
      },
    ],
  },
  {
    file: "clips/2-maquinas.mp4",
    chapter: "2 · El daño",
    cards: [
      {
        tag: "2021",
        color: "#e76f51",
        title: "En plena temporada de cría",
        body: "En un campo vecino a la reserva entraron máquinas: se abrieron caminos y se levantaron alambrados sobre la zona de nidos.",
      },
      {
        tag: "IMPACTO",
        color: "#e76f51",
        title: "Nidos y cuevas destruidos",
        body: "Murieron más de un centenar de pingüinos y se destruyeron unos 175 nidos. Las cifras varían según la fuente.",
      },
    ],
  },
  {
    file: "clips/3-pericias.mp4",
    chapter: "3 · La justicia",
    cards: [
      {
        tag: "PRUEBAS",
        color: "#457b9d",
        title: "Documentar a tiempo",
        body: "Las pericias registraron el daño en el terreno: cuevas tapadas, nidos aplastados y animales muertos.",
      },
      {
        tag: "FALLO",
        color: "#457b9d",
        title: "Condena confirmada",
        body: "Nov. 2024: el productor Ricardo La Regina fue condenado a 3 años de prisión en suspenso. En 2025, la Cámara de Apelaciones de Trelew confirmó la condena.",
      },
    ],
  },
  {
    file: "clips/4-atardecer.mp4",
    chapter: "4 · Lo que aprendimos",
    cards: [
      {
        tag: "PRECEDENTE",
        color: "#8a5cf6",
        title: "Un fallo histórico",
        body: "Uno de los primeros en Argentina por un daño así a la fauna silvestre. El caso impulsó nuevas protecciones para la colonia.",
      },
      {
        tag: "VOS PODÉS",
        color: "#8a5cf6",
        title: "Cuidar la colonia",
        body: "Respetá los senderos y la distancia, no toques ni alimentes a los animales y denunciá cualquier daño al ambiente.",
      },
    ],
  },
];

export const REEL_DURATION = INTRO + CLIPS.length * CLIP + OUTRO - T * (CLIPS.length + 1);

const InfoCard: React.FC<{ card: Card; from: number; to: number }> = ({ card, from, to }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from || frame > to + 12) return null;
  const p = spring({ frame: frame - from, fps, config: { damping: 15 } });
  const out = interpolate(frame, [to, to + 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 190,
        opacity: p * out,
        transform: `translateY(${(1 - p) * -40}px)`,
        background: "rgba(14, 20, 30, 0.72)",
        backdropFilter: "blur(6px)",
        borderRadius: 30,
        borderLeft: `12px solid ${card.color}`,
        padding: "30px 38px",
        fontFamily: FONT,
        color: "white",
        boxShadow: "0 16px 40px rgba(0,0,0,0.35)",
      }}
    >
      <span
        style={{
          background: card.color,
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: 2,
          padding: "6px 16px",
          borderRadius: 10,
        }}
      >
        {card.tag}
      </span>
      <div style={{ fontSize: 54, fontWeight: 700, margin: "16px 0 8px", lineHeight: 1.1 }}>{card.title}</div>
      <div style={{ fontSize: 40, fontWeight: 500, lineHeight: 1.3, opacity: 0.95 }}>{card.body}</div>
    </div>
  );
};

const Chapter: React.FC<{ text: string; index: number }> = ({ text, index }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [5, 20], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 80, left: 60, right: 60, opacity: o, fontFamily: FONT }}>
      <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
        {CLIPS.map((_, i) => (
          <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: i <= index ? ACCENT : "rgba(255,255,255,0.35)" }} />
        ))}
      </div>
      <div style={{ color: "white", fontSize: 32, fontWeight: 600, textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>{text}</div>
    </div>
  );
};

const ClipScene: React.FC<{ index: number }> = ({ index }) => {
  const frame = useCurrentFrame();
  const c = CLIPS[index];
  // Gentle audio fades so the cross-dissolves sound smooth too.
  const volume = (f: number) =>
    interpolate(f, [0, T, CLIP - T, CLIP], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [0, CLIP], [1, 1.06]);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <OffthreadVideo src={staticFile(c.file)} volume={volume} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 45%)" }} />
      <Chapter text={c.chapter} index={index} />
      <InfoCard card={c.cards[0]} from={18} to={140} />
      <InfoCard card={c.cards[1]} from={160} to={CLIP - 22} />
    </AbsoluteFill>
  );
};

const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = spring({ frame: frame - 8, fps, config: { damping: 13 } });
  const s = interpolate(frame, [30, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Img src={staticFile("intro.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.15 - frame * 0.0008})`, filter: "blur(3px) brightness(0.6)" }} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", fontFamily: FONT, color: "white", padding: 70, textAlign: "center" }}>
        <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: 6, color: ACCENT, opacity: s }}>CHUBUT · PATAGONIA ARGENTINA</div>
        <div style={{ fontSize: 120, fontWeight: 700, lineHeight: 1.02, margin: "24px 0", transform: `scale(${t})` }}>
          Lo que pasó en Punta Tombo
        </div>
        <div style={{ fontSize: 44, fontWeight: 500, lineHeight: 1.3, opacity: s }}>
          La colonia de pingüinos, el daño de 2021 y el fallo que marcó un precedente.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = [
    "Los pingüinos vuelven cada año al mismo lugar.",
    "Proteger la colonia es cuidar el suelo donde anidan.",
    "Si ves un daño a la fauna, denuncialo.",
  ];
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Img src={staticFile("outro.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.45)", transform: `scale(${1 + frame * 0.0006})` }} />
      <AbsoluteFill style={{ justifyContent: "center", padding: "0 80px", fontFamily: FONT, color: "white" }}>
        <div style={{ fontSize: 80, fontWeight: 700, lineHeight: 1.05, marginBottom: 50 }}>Punta Tombo es su casa.</div>
        {lines.map((l, i) => {
          const s = spring({ frame: frame - 20 - i * 18, fps, config: { damping: 14 } });
          return (
            <div key={l} style={{ fontSize: 46, fontWeight: 500, lineHeight: 1.3, margin: "16px 0", paddingLeft: 26, borderLeft: `10px solid ${["#2a9d8f", "#e76f51", ACCENT][i]}`, opacity: s, transform: `translateX(${(1 - s) * -40}px)` }}>
              {l}
            </div>
          );
        })}
        <div style={{ position: "absolute", bottom: 120, left: 80, right: 80, fontSize: 28, opacity: interpolate(frame, [70, 90], [0, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), lineHeight: 1.4 }}>
          Fuentes: Greenpeace Argentina · National Geographic · La Nación · La Capital
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Reel: React.FC = () => {
  const parts: { el: React.ReactNode; d: number }[] = [
    { el: <Intro />, d: INTRO },
    ...CLIPS.map((_, i) => ({ el: <ClipScene index={i} />, d: CLIP })),
    { el: <Outro />, d: OUTRO },
  ];
  return (
    <AbsoluteFill>
    <TransitionSeries>
      {parts.flatMap((p, i) => {
        const items = [
          <TransitionSeries.Sequence key={`s${i}`} durationInFrames={p.d}>
            {p.el}
          </TransitionSeries.Sequence>,
        ];
        if (i < parts.length - 1) {
          items.push(
            <TransitionSeries.Transition key={`t${i}`} presentation={fade()} timing={linearTiming({ durationInFrames: T })} />,
          );
        }
        return items;
      })}
    </TransitionSeries>
    <Watermark />
    </AbsoluteFill>
  );
};

/** Persistent "@sebranda" watermark, bottom-right corner. */
const Watermark: React.FC = () => (
  <div
    style={{
      position: "absolute",
      right: 48,
      bottom: 60,
      fontFamily: FONT,
      fontWeight: 600,
      fontSize: 40,
      color: "rgba(255,255,255,0.7)",
      textShadow: "0 2px 6px rgba(0,0,0,0.6)",
      letterSpacing: 1,
      zIndex: 100,
    }}
  >
    @sebranda
  </div>
);
