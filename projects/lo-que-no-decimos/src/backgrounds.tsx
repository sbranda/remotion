import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export type Time = "morning" | "afternoon" | "evening" | "night" | "dawn";

const SKY: Record<Time, [string, string]> = {
  morning: ["#8ecdf7", "#e3f4ff"],
  afternoon: ["#79b8ea", "#fde7c4"],
  evening: ["#f08a5d", "#f9d29d"],
  night: ["#0f1a3a", "#2a3a6b"],
  dawn: ["#f6b8a8", "#fbe3c2"],
};


export const Skyline: React.FC<{ time: Time; x: number; y: number; w: number; h: number }> = ({
  time,
  x,
  y,
  w,
  h,
}) => {
  const night = time === "night";
  const b = night ? "#1d2645" : "#9fb3c8";
  const b2 = night ? "#26305a" : "#b9c8d8";
  const buildings = [
    [0, 0.45, 0.12], [0.11, 0.3, 0.1], [0.2, 0.55, 0.09], [0.3, 0.2, 0.12],
    [0.43, 0.4, 0.08], [0.52, 0.15, 0.1], [0.63, 0.5, 0.11], [0.75, 0.28, 0.1],
    [0.86, 0.42, 0.14],
  ];
  return (
    <g>
      {buildings.map(([bx, top, bw], i) => (
        <g key={i}>
          <rect
            x={x + bx * w}
            y={y + top * h}
            width={bw * w}
            height={h * (1 - top)}
            fill={i % 2 ? b : b2}
          />
          {new Array(6).fill(0).map((_, r) =>
            new Array(3).fill(0).map((__, c) => (
              <rect
                key={`${r}-${c}`}
                x={x + bx * w + 10 + c * ((bw * w - 20) / 3)}
                y={y + top * h + 14 + r * 34}
                width={12}
                height={16}
                fill={night ? ((r + c + i) % 3 ? "#ffd86b" : "#3a4470") : "#dfe8f2"}
                opacity={y + top * h + 14 + r * 34 < y + h - 10 ? 1 : 0}
              />
            )),
          )}
        </g>
      ))}
    </g>
  );
};

export const Plant: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-45 0 L45 0 L35 90 L-35 90 Z" fill="#c8794b" />
    {[-60, -30, 0, 30, 60].map((a, i) => (
      <ellipse
        key={i}
        cx={0}
        cy={-70}
        rx={22}
        ry={80}
        fill={i % 2 ? "#4f9d69" : "#3f8a5a"}
        transform={`rotate(${a} 0 0)`}
      />
    ))}
  </g>
);

export const WallClock: React.FC<{ x: number; y: number; hour: number }> = ({ x, y, hour }) => {
  const h = ((hour % 12) / 12) * 360;
  const m = ((hour % 1) * 360);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={52} fill="#fff" stroke="#3a3a48" strokeWidth={8} />
      <line x1={0} y1={0} x2={0} y2={-28} stroke="#3a3a48" strokeWidth={7} strokeLinecap="round" transform={`rotate(${h})`} />
      <line x1={0} y1={0} x2={0} y2={-40} stroke="#3a3a48" strokeWidth={4} strokeLinecap="round" transform={`rotate(${m})`} />
      <circle r={5} fill="#3a3a48" />
    </g>
  );
};


const HOME_WALL: Record<Time, string> = {
  morning: "#f3e6d6",
  afternoon: "#f1dfc8",
  evening: "#e9c9a8",
  night: "#3b3352",
  dawn: "#f2ddd2",
};

/** Living room: sofa, lamp, window and an optional wall clock. */
export const LivingRoom: React.FC<{
  time?: Time;
  hour?: number;
  hourTo?: number;
  dur?: number;
  clock?: boolean;
}> = ({ time = "morning", hour = 9, hourTo, dur = 1, clock = false }) => {
  const frame = useCurrentFrame();
  const [top, bottom] = SKY[time];
  const night = time === "night";
  const warm = time === "evening";
  const hr = hourTo === undefined ? hour : interpolate(frame, [0, dur], [hour, hourTo], { extrapolateRight: "clamp" });
  const sofa = night ? "#5a4a7a" : "#c96f5a";
  const sofaDark = night ? "#4a3d66" : "#a85a48";
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={top} />
            <stop offset="1" stopColor={bottom} />
          </linearGradient>
          <radialGradient id="lamp">
            <stop offset="0" stopColor="#ffd98a" stopOpacity={0.55} />
            <stop offset="1" stopColor="#ffd98a" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect width={1920} height={1080} fill={HOME_WALL[time]} />
        {/* Wallpaper stripes */}
        {new Array(40).fill(0).map((_, i) => (
          <rect key={i} x={i * 48} y={0} width={20} height={800} fill={night ? "#41395a" : "rgba(255,255,255,0.18)"} />
        ))}
        {/* Window */}
        <rect x={1180} y={130} width={560} height={420} fill="url(#hsky)" />
        <Skyline time={time} x={1180} y={330} w={560} h={220} />
        {night ? <circle cx={1650} cy={200} r={36} fill="#f4f0d0" /> : null}
        <rect x={1180} y={130} width={560} height={420} fill="none" stroke={night ? "#6a6288" : "#ffffff"} strokeWidth={18} />
        <rect x={1452} y={130} width={16} height={420} fill={night ? "#6a6288" : "#ffffff"} />
        <path d="M1150 110 Q1200 360 1170 580 L1130 580 L1130 110 Z" fill={night ? "#6b4f6f" : "#e9a86f"} />
        <path d="M1770 110 Q1720 360 1750 580 L1790 580 L1790 110 Z" fill={night ? "#6b4f6f" : "#e9a86f"} />
        <rect x={1120} y={100} width={680} height={14} rx={7} fill="#7a5c48" />
        {/* Frames */}
        <rect x={270} y={200} width={200} height={150} rx={6} fill="#fff" stroke="#7a5c48" strokeWidth={10} />
        <path d="M300 320 L350 260 L390 300 L420 270 L450 320 Z" fill="#8ab17d" />
        <circle cx={420} cy={240} r={16} fill="#f4a261" />
        <rect x={520} y={230} width={140} height={110} rx={6} fill="#fff" stroke="#7a5c48" strokeWidth={10} />
        <path d="M590 305 C 560 280, 560 255, 590 265 C 620 255, 620 280, 590 305 Z" fill="#e76f51" />
        {clock ? <WallClock x={860} y={230} hour={hr} /> : null}
        {/* Sofa */}
        <rect x={180} y={500} width={760} height={150} rx={40} fill={sofaDark} />
        <rect x={200} y={600} width={720} height={130} rx={30} fill={sofa} />
        <rect x={150} y={560} width={90} height={200} rx={36} fill={sofaDark} />
        <rect x={880} y={560} width={90} height={200} rx={36} fill={sofaDark} />
        <rect x={300} y={540} width={140} height={110} rx={24} fill="#e9c46a" transform="rotate(-8 370 595)" />
        <rect x={200} y={760} width={20} height={40} fill="#5a4030" />
        <rect x={900} y={760} width={20} height={40} fill="#5a4030" />
        {/* Lamp */}
        {night || warm ? <circle cx={1060} cy={300} r={260} fill="url(#lamp)" /> : null}
        <line x1={1060} y1={330} x2={1060} y2={800} stroke="#4a3d36" strokeWidth={10} />
        <path d="M990 330 L1130 330 L1100 240 L1020 240 Z" fill={night || warm ? "#ffd98a" : "#f0e2c8"} />
        <ellipse cx={1060} cy={800} rx={60} ry={12} fill="#4a3d36" />
        {/* Floor + rug */}
        <rect y={800} width={1920} height={280} fill={night ? "#3a2f3f" : "#c89f74"} />
        {new Array(8).fill(0).map((_, i) => (
          <line key={i} x1={0} y1={830 + i * 34} x2={1920} y2={830 + i * 34} stroke={night ? "#33293a" : "#b88d63"} strokeWidth={4} />
        ))}
        <rect y={792} width={1920} height={12} fill={night ? "#2c2433" : "#a07a55"} />
        <ellipse cx={960} cy={960} rx={720} ry={90} fill={night ? "#57466a" : "#e0c3a0"} opacity={0.8} />
        <Plant x={1860} y={720} s={0.9} />
      </svg>
      {night ? <AbsoluteFill style={{ background: "rgba(15,10,40,0.12)" }} /> : null}
      {warm ? <AbsoluteFill style={{ background: "rgba(255,150,60,0.08)" }} /> : null}
    </AbsoluteFill>
  );
};

/** Home kitchen; put a <Counter /> in front of characters. */
export const Kitchen: React.FC<{ time?: Time }> = ({ time = "morning" }) => {
  const [top, bottom] = SKY[time];
  const night = time === "night";
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="ksky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={top} />
            <stop offset="1" stopColor={bottom} />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill={night ? "#34405a" : "#e8f0ec"} />
        {new Array(14).fill(0).map((_, r) =>
          new Array(32).fill(0).map((__, c) => (
            <rect key={`${r}-${c}`} x={c * 62 + (r % 2) * 31} y={380 + r * 30} width={58} height={26} rx={3} fill={night ? "#3b4864" : "#f7fbf9"} />
          )),
        )}
        {/* Upper cabinets */}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x={120 + i * 210} y={90} width={190} height={230} rx={10} fill={night ? "#4f6f78" : "#7fb3a8"} />
            <rect x={200 + i * 210} y={290} width={30} height={10} rx={5} fill="#e8e2d0" />
          </g>
        ))}
        {/* Window */}
        <rect x={820} y={110} width={420} height={300} fill="url(#ksky)" stroke={night ? "#6a7390" : "#ffffff"} strokeWidth={16} />
        <Skyline time={time} x={820} y={250} w={420} h={160} />
        {night ? <circle cx={1160} cy={180} r={30} fill="#f4f0d0" /> : <circle cx={1160} cy={180} r={36} fill="#ffe066" />}
        {/* Fridge */}
        <rect x={1540} y={230} width={240} height={580} rx={16} fill="#d9dde3" />
        <rect x={1550} y={430} width={220} height={6} fill="#b5bbc5" />
        <rect x={1740} y={270} width={12} height={110} rx={6} fill="#9aa1ad" />
        <circle cx={1600} cy={300} r={14} fill="#e76f51" />
        <rect x={1640} y={320} width={50} height={60} fill="#fff" transform="rotate(5 1665 350)" />
        {/* Pans */}
        <circle cx={1360} cy={250} r={40} fill="#3a3f4b" />
        <rect x={1355} y={150} width={10} height={60} fill="#3a3f4b" />
        <circle cx={1450} cy={270} r={30} fill="#c8794b" />
        <rect y={800} width={1920} height={280} fill={night ? "#2a2f44" : "#d7c4a8"} />
      </svg>
      {night ? <AbsoluteFill style={{ background: "rgba(15,15,45,0.12)" }} /> : null}
    </AbsoluteFill>
  );
};

/** Dining table in the foreground, with optional candle and plates. */
export const DiningTable: React.FC<{ x: number; w: number; top?: number; candle?: boolean; plates?: number }> = ({
  x,
  w,
  top = 770,
  candle = true,
  plates = 2,
}) => {
  const frame = useCurrentFrame();
  const flicker = 1 + Math.sin(frame / 3) * 0.08 + Math.sin(frame / 7) * 0.05;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, zIndex: 5 }}>
      <rect x={x} y={top} width={w} height={30} rx={8} fill="#8a5a3b" />
      <path d={`M${x + 10} ${top + 30} L${x + w - 10} ${top + 30} L${x + w - 40} ${top + 140} L${x + 40} ${top + 140} Z`} fill="#f4efe6" />
      <rect x={x + 40} y={top + 30} width={24} height={1080 - top} fill="#6d4630" />
      <rect x={x + w - 64} y={top + 30} width={24} height={1080 - top} fill="#6d4630" />
      {new Array(plates).fill(0).map((_, i) => (
        <ellipse key={i} cx={x + w * (0.25 + i * 0.5)} cy={top - 4} rx={70} ry={14} fill="#ffffff" stroke="#d8d2c4" strokeWidth={3} />
      ))}
      {candle ? (
        <g>
          <rect x={x + w / 2 - 10} y={top - 70} width={20} height={70} rx={4} fill="#fff6e0" />
          <ellipse cx={x + w / 2} cy={top - 84} rx={9 * flicker} ry={18 * flicker} fill="#ffb703" />
          <circle cx={x + w / 2} cy={top - 84} r={70} fill="rgba(255,200,80,0.18)" />
        </g>
      ) : null}
    </svg>
  );
};

/**
 * Brick wall between the two characters. `rows` how many rows are built
 * (can be fractional), `fall` 0..1 makes it crumble.
 */
export const BrickWall: React.FC<{ x: number; rows: number; fall?: number; bottom?: number }> = ({
  x,
  rows,
  fall = 0,
  bottom = 1000,
}) => {
  const bw = 70;
  const bh = 38;
  const cols = 3;
  const bricks: React.ReactNode[] = [];
  for (let r = 0; r < Math.ceil(rows); r++) {
    const rowAlpha = Math.min(1, rows - r);
    for (let c = 0; c < cols + (r % 2); c++) {
      const bx = x - (cols * bw) / 2 + c * bw - (r % 2 ? bw / 2 : 0);
      const by = bottom - (r + 1) * bh;
      const seed = Math.sin(r * 12.9898 + c * 78.233) * 43758.5453;
      const rnd = seed - Math.floor(seed);
      const t = Math.max(0, fall * 1.6 - rnd * 0.6);
      const dy = t * t * (bottom - by + 200);
      const dx = (rnd - 0.5) * 260 * t;
      const rot = (rnd - 0.5) * 140 * t;
      const opacity = rowAlpha * Math.max(0, 1 - Math.max(0, t - 0.7) * 3);
      bricks.push(
        <rect
          key={`${r}-${c}`}
          x={bx + 2}
          y={by + 2}
          width={bw - 4}
          height={bh - 4}
          rx={4}
          fill={(r + c) % 3 ? "#b5523b" : "#9c4430"}
          stroke="#7a3322"
          strokeWidth={2}
          opacity={opacity}
          transform={`translate(${dx} ${dy}) rotate(${rot} ${bx + bw / 2} ${by + bh / 2})`}
        />,
      );
    }
  }
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, zIndex: 4 }}>
      {bricks}
    </svg>
  );
};

export const Counter: React.FC<{ x: number; w: number; top?: number }> = ({ x, w, top = 740 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, zIndex: 5 }}>
    <rect x={x} y={top} width={w} height={36} rx={6} fill="#d8d2c8" />
    <rect x={x + 8} y={top + 36} width={w - 16} height={1080 - top} fill="#7a5c48" />
    {new Array(Math.floor(w / 220)).fill(0).map((_, i) => (
      <g key={i}>
        <rect x={x + 30 + i * 220} y={top + 70} width={190} height={240} rx={8} fill="#6a4f3d" />
        <rect x={x + 110 + i * 220} y={top + 90} width={30} height={8} rx={4} fill="#c9ced8" />
      </g>
    ))}
  </svg>
);

