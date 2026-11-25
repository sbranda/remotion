import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";

/**
 * Magellanic penguin drawn in SVG. (x, y) = feet position, `h` = height in px.
 */
export const Penguin: React.FC<{
  x: number;
  y: number;
  h?: number;
  flip?: boolean;
  walk?: boolean;
  flap?: boolean;
  chick?: boolean;
  seed?: number;
  tint?: string;
  opacity?: number;
}> = ({ x, y, h = 220, flip = false, walk = false, flap = false, chick = false, seed = 0, tint, opacity = 1 }) => {
  const frame = useCurrentFrame() + seed * 17;
  const w = h * (100 / 140);
  const sway = walk ? Math.sin(frame / 4) * 8 : Math.sin(frame / 30) * 1.5;
  const bob = walk ? Math.abs(Math.sin(frame / 4)) * h * 0.03 : 0;
  const fl = flap ? Math.sin(frame / 3) * 30 + 20 : walk ? Math.sin(frame / 4) * 8 : 0;
  const blink = Math.floor(frame) % 97 < 4;
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h - bob,
        width: w,
        height: h,
        transform: `scaleX(${flip ? -1 : 1}) rotate(${sway}deg)`,
        transformOrigin: "50% 100%",
        filter: tint,
        opacity,
      }}
    >
      <svg width={w} height={h} viewBox="0 0 100 140" style={{ overflow: "visible" }}>
        <ellipse cx={50} cy={139} rx={30} ry={5} fill="rgba(0,0,0,0.25)" />
        {chick ? (
          <g>
            <ellipse cx={40} cy={134} rx={9} ry={4} fill="#5a4b4b" />
            <ellipse cx={60} cy={134} rx={9} ry={4} fill="#5a4b4b" />
            <ellipse cx={50} cy={98} rx={30} ry={36} fill="#8d8a92" />
            <ellipse cx={52} cy={104} rx={20} ry={26} fill="#b9b6bd" />
            <circle cx={50} cy={55} r={22} fill="#6f6c75" />
            <ellipse cx={58} cy={52} rx={4} ry={blink ? 0.6 : 4.5} fill="#1a1a1a" />
            <circle cx={59} cy={50.5} r={1.3} fill="white" opacity={blink ? 0 : 1} />
            <path d="M68 57 L80 60 L68 63 Z" fill="#3a3a3a" />
          </g>
        ) : (
          <g>
            {/* feet */}
            <ellipse cx={38} cy={134} rx={11} ry={5} fill="#d98c8c" />
            <ellipse cx={62} cy={134} rx={11} ry={5} fill="#d98c8c" />
            {/* back flipper */}
            <ellipse cx={22} cy={82} rx={8} ry={28} fill="#1b1d24" transform={`rotate(${15 + fl} 22 60)`} />
            {/* body */}
            <ellipse cx={50} cy={86} rx={33} ry={50} fill="#1f222b" />
            <ellipse cx={54} cy={94} rx={24} ry={40} fill="#f7f5ef" />
            {/* chest bands */}
            <path d="M30 70 Q54 52 78 70" stroke="#1f222b" strokeWidth={7} fill="none" />
            <path d="M32 86 Q54 70 76 86" stroke="#1f222b" strokeWidth={3} fill="none" />
            {[0, 1, 2, 3, 4].map((i) => (
              <circle key={i} cx={44 + i * 5} cy={100 + (i % 2) * 8} r={1.4} fill="#1f222b" />
            ))}
            {/* head */}
            <circle cx={50} cy={34} r={23} fill="#1f222b" />
            <path d="M40 20 Q62 8 70 24 Q72 40 62 52 Q56 58 46 58" stroke="#f7f5ef" strokeWidth={4} fill="none" />
            <ellipse cx={63} cy={33} rx={6} ry={4.5} fill="#e7a3a3" />
            <circle cx={59} cy={30} r={3.6} fill="#fff" />
            <ellipse cx={60} cy={30} rx={2} ry={blink ? 0.4 : 2.2} fill="#111" />
            <path d="M66 34 L84 38 L66 41 Z" fill="#2c2c2c" />
            {/* front flipper */}
            <ellipse cx={74} cy={84} rx={8} ry={28} fill="#1b1d24" transform={`rotate(${-15 - fl} 74 60)`} />
          </g>
        )}
      </svg>
    </div>
  );
};

/** Penguin swimming horizontally. */
export const SwimmingPenguin: React.FC<{ x: number; y: number; h?: number }> = ({ x, y, h = 260 }) => {
  const frame = useCurrentFrame();
  const dy = Math.sin(frame / 8) * 14;
  return (
    <div style={{ position: "absolute", left: x, top: y + dy, transform: `rotate(${82 + Math.sin(frame / 8) * 6}deg)` }}>
      <Penguin x={0} y={0} h={h} flap />
    </div>
  );
};

export type Mood = "day" | "sunset" | "dawn" | "storm";

const SKIES: Record<Mood, [string, string, string]> = {
  day: ["#7fc1ec", "#d6eefb", "#3d8fc4"],
  sunset: ["#f19a6b", "#fcd9a4", "#4a7fa8"],
  dawn: ["#f5b6a5", "#fde8c8", "#5b93b9"],
  storm: ["#6b7480", "#a8afb8", "#4f6575"],
};

const Bush: React.FC<{ x: number; y: number; s: number; color: string }> = ({ x, y, s, color }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-30} rx={90} ry={48} fill={color} />
    <ellipse cx={-50} cy={-20} rx={50} ry={34} fill={color} />
    <ellipse cx={55} cy={-18} rx={55} ry={32} fill={color} />
    <ellipse cx={0} cy={0} rx={60} ry={16} fill="#2a2018" opacity={0.85} />
  </g>
);

/** Patagonian coast with scrub and nest burrows. */
export const Coast: React.FC<{ mood?: Mood; bushes?: [number, number, number][] }> = ({
  mood = "day",
  bushes = [
    [180, 760, 1],
    [620, 700, 0.8],
    [1500, 740, 1.1],
    [1800, 690, 0.7],
    [1050, 680, 0.6],
  ],
}) => {
  const frame = useCurrentFrame();
  const [top, bottom, sea] = SKIES[mood];
  const bush = mood === "storm" ? "#6a6f55" : "#7c8a4a";
  const wave = Math.sin(frame / 20) * 6;
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="csky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={top} />
            <stop offset="1" stopColor={bottom} />
          </linearGradient>
          <linearGradient id="csea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={sea} />
            <stop offset="1" stopColor="#7fb6d6" />
          </linearGradient>
          <linearGradient id="cground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mood === "storm" ? "#a99f8a" : "#dcc9a0"} />
            <stop offset="1" stopColor={mood === "storm" ? "#857c6b" : "#c2a878"} />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#csky)" />
        {mood === "sunset" ? <circle cx={1500} cy={470} r={90} fill="#ffd27a" opacity={0.9} /> : null}
        {mood === "dawn" ? <circle cx={300} cy={480} r={80} fill="#ffe2a6" opacity={0.9} /> : null}
        {mood === "day" ? <circle cx={1650} cy={150} r={60} fill="#fff4c2" /> : null}
        {[0, 1, 2].map((i) => (
          <ellipse
            key={i}
            cx={((300 + i * 650 + frame * (0.4 + i * 0.1)) % 2300) - 200}
            cy={140 + i * 70}
            rx={130}
            ry={34}
            fill={mood === "storm" ? "#8a919b" : "white"}
            opacity={0.8}
          />
        ))}
        <rect y={470} width={1920} height={120} fill="url(#csea)" />
        <path
          d={`M0 ${588 + wave} Q 240 ${570 - wave} 480 ${588 + wave} T 960 ${588 + wave} T 1440 ${588 + wave} T 1920 ${588 + wave} L1920 600 L0 600 Z`}
          fill="#f2f6f8"
          opacity={0.8}
        />
        <path d="M0 600 Q 400 560 900 590 Q 1400 620 1920 580 L1920 1080 L0 1080 Z" fill="url(#cground)" />
        {/* Pebbles */}
        {new Array(70).fill(0).map((_, i) => (
          <ellipse
            key={i}
            cx={random(`px${i}`) * 1920}
            cy={640 + random(`py${i}`) * 420}
            rx={4 + random(`pr${i}`) * 8}
            ry={3 + random(`pr${i}`) * 4}
            fill="rgba(110,90,60,0.35)"
          />
        ))}
        {bushes.map(([x, y, s], i) => (
          <Bush key={i} x={x} y={y} s={s} color={bush} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Underwater ocean for the migration scene. */
export const Ocean: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #4fa3d1 0%, #1c5a8a 55%, #0d2f52 100%)" }}>
      <svg width={1920} height={1080}>
        {[0, 1, 2, 3, 4].map((i) => (
          <polygon
            key={i}
            points={`${200 + i * 380},0 ${300 + i * 380},0 ${100 + i * 380 + Math.sin(frame / 40 + i) * 40},1080 ${-60 + i * 380},1080`}
            fill="rgba(255,255,255,0.06)"
          />
        ))}
        {new Array(40).fill(0).map((_, i) => {
          const bx = random(`bx${i}`) * 1920;
          const by = 1100 - ((frame * (2 + random(`bs${i}`) * 3) + random(`by${i}`) * 1100) % 1200);
          return <circle key={i} cx={bx + Math.sin(frame / 10 + i) * 6} cy={by} r={3 + random(`br${i}`) * 7} fill="rgba(255,255,255,0.35)" />;
        })}
        {new Array(12).fill(0).map((_, i) => {
          const fx = ((random(`fx${i}`) * 2200 - frame * (3 + random(`fs${i}`) * 2)) % 2200 + 2200) % 2200 - 140;
          const fy = 300 + random(`fy${i}`) * 650;
          return (
            <g key={`f${i}`} transform={`translate(${fx} ${fy})`}>
              <ellipse cx={0} cy={0} rx={22} ry={8} fill="#c9d8e2" />
              <path d="M20 0 L34 -8 L34 8 Z" fill="#c9d8e2" />
            </g>
          );
        })}
      </svg>
      <svg width={1920} height={80} style={{ position: "absolute", top: 0 }}>
        <path
          d={`M0 40 Q 240 ${20 + Math.sin(frame / 10) * 10} 480 40 T 960 40 T 1440 40 T 1920 40 L1920 0 L0 0 Z`}
          fill="rgba(255,255,255,0.35)"
        />
      </svg>
    </AbsoluteFill>
  );
};

/** Excavator silhouette; `arm` 0..1 lowers the bucket. */
export const Excavator: React.FC<{ x: number; y: number; arm: number; s?: number }> = ({ x, y, arm, s = 1 }) => {
  const frame = useCurrentFrame();
  const a1 = interpolate(arm, [0, 1], [-35, 5]);
  const a2 = interpolate(arm, [0, 1], [40, 85]);
  return (
    <svg
      width={900}
      height={600}
      viewBox="0 0 900 600"
      style={{ position: "absolute", left: x - 450 * s, top: y - 600 * s, width: 900 * s, height: 600 * s, zIndex: 6 }}
    >
      {/* tracks */}
      <rect x={360} y={500} width={420} height={90} rx={45} fill="#2b2b2b" />
      {new Array(8).fill(0).map((_, i) => (
        <circle key={i} cx={405 + i * 47} cy={545} r={18} fill="#555" transform={`rotate(${frame * 6} ${405 + i * 47} 545)`} />
      ))}
      {/* cab + body */}
      <rect x={400} y={360} width={360} height={140} rx={16} fill="#e0a526" />
      <rect x={560} y={240} width={170} height={140} rx={14} fill="#e0a526" />
      <rect x={580} y={260} width={120} height={90} rx={8} fill="#9fc7dd" opacity={0.8} />
      <rect x={740} y={330} width={40} height={40} fill="#333" />
      {/* boom */}
      <g transform={`rotate(${a1} 470 400)`}>
        <rect x={180} y={380} width={300} height={44} rx={20} fill="#d4961c" />
        <g transform={`rotate(${a2} 200 402)`}>
          <rect x={60} y={385} width={160} height={34} rx={16} fill="#c58a17" />
          <path d="M40 360 L90 360 L95 450 L20 440 Z" fill="#555" />
        </g>
      </g>
    </svg>
  );
};

/** Dust cloud particles near (x, y). */
export const Dust: React.FC<{ x: number; y: number; amount?: number }> = ({ x, y, amount = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, zIndex: 7, pointerEvents: "none" }}>
      {new Array(30).fill(0).map((_, i) => {
        const life = (frame * 1.5 + random(`dl${i}`) * 100) % 100;
        const dx = (random(`dx${i}`) - 0.5) * 500 * (life / 100);
        const dy = -life * 2.2;
        return (
          <circle
            key={i}
            cx={x + dx}
            cy={y + dy}
            r={20 + life * 0.9}
            fill="#b8a582"
            opacity={amount * 0.45 * (1 - life / 100)}
          />
        );
      })}
    </svg>
  );
};

/** Wire fence across part of the frame. */
export const Fence: React.FC<{ x1: number; x2: number; y: number; posts?: number; progress?: number }> = ({
  x1,
  x2,
  y,
  posts = 8,
  progress = 1,
}) => {
  const xe = x1 + (x2 - x1) * progress;
  const n = Math.max(1, Math.round(posts * progress));
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, zIndex: 3 }}>
      {new Array(n).fill(0).map((_, i) => (
        <rect key={i} x={x1 + ((x2 - x1) / posts) * i} y={y - 110} width={12} height={120} fill="#6b5236" />
      ))}
      {[0, 1, 2].map((r) => (
        <line key={r} x1={x1} y1={y - 95 + r * 35} x2={xe} y2={y - 95 + r * 35} stroke="#555" strokeWidth={3} />
      ))}
    </svg>
  );
};

/** Wooden sign. */
export const Sign: React.FC<{ x: number; y: number; lines: string[]; w?: number }> = ({ x, y, lines, w = 420 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, zIndex: 4 }}>
    <div
      style={{
        background: "#8a5a3b",
        border: "6px solid #6b4430",
        borderRadius: 12,
        padding: "14px 18px",
        color: "#fff4e0",
        fontFamily: "Fredoka, sans-serif",
        fontWeight: 600,
        fontSize: 30,
        textAlign: "center",
        lineHeight: 1.2,
      }}
    >
      {lines.map((l) => (
        <div key={l}>{l}</div>
      ))}
    </div>
    <div style={{ width: 16, height: 120, background: "#6b4430", margin: "0 auto" }} />
  </div>
);

/** Year badge in the corner. */
export const Year: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [5, 20], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        right: 40,
        bottom: 40,
        background: "rgba(20,30,45,0.85)",
        color: "#ffe6a8",
        fontFamily: "Fredoka, sans-serif",
        fontWeight: 700,
        fontSize: 40,
        padding: "10px 28px",
        borderRadius: 20,
        opacity: o,
        zIndex: 30,
      }}
    >
      {text}
    </div>
  );
};
