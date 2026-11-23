import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, INK } from "./components";

export const CLARA = "#c8557a";
export const MARCOS = "#3d6a9e";

/** Phone with chat messages appearing at given frames. */
export const Phone: React.FC<{
  contact: string;
  messages: { from: "them" | "me"; text: string; at: number; time: string }[];
}> = ({ contact, messages }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        width: 460,
        height: 820,
        borderRadius: 60,
        background: "#1c1c22",
        padding: 18,
        boxShadow: "0 30px 70px rgba(0,0,0,0.45)",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 44,
          background: "#efe7de",
          overflow: "hidden",
          fontFamily: FONT,
        }}
      >
        <div
          style={{
            background: MARCOS,
            color: "white",
            padding: "52px 26px 18px",
            fontSize: 30,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div style={{ width: 46, height: 46, borderRadius: "50%", background: "#9cc3e6" }} />
          {contact}
        </div>
        <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
          {messages.map((m) => {
            if (frame < m.at) return null;
            const p = spring({ frame: frame - m.at, fps, config: { damping: 13 } });
            const me = m.from === "me";
            return (
              <div
                key={m.text}
                style={{
                  alignSelf: me ? "flex-end" : "flex-start",
                  maxWidth: "82%",
                  background: me ? "#d9f7c8" : "white",
                  borderRadius: 18,
                  padding: "12px 18px 8px",
                  fontSize: 28,
                  lineHeight: 1.25,
                  color: INK,
                  boxShadow: "0 2px 0 rgba(0,0,0,0.08)",
                  transform: `scale(${p})`,
                  transformOrigin: me ? "100% 0" : "0 0",
                }}
              >
                {m.text}
                <div style={{ fontSize: 18, color: "#888", textAlign: "right", marginTop: 4 }}>{m.time}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/** Row of weekdays ticking by. */
export const Week: React.FC<{ start: number; step: number }> = ({ start, step }) => {
  const frame = useCurrentFrame();
  const days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  return (
    <div style={{ display: "flex", gap: 14, fontFamily: FONT }}>
      {days.map((d, i) => {
        const on = frame >= start + i * step;
        return (
          <div
            key={d}
            style={{
              width: 92,
              height: 92,
              borderRadius: 18,
              background: on ? "#2d2a32" : "rgba(255,255,255,0.75)",
              color: on ? "white" : "#888",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              fontWeight: 600,
              boxShadow: "0 6px 0 rgba(0,0,0,0.12)",
              position: "relative",
            }}
          >
            {d}
            {on ? (
              <svg width={92} height={92} style={{ position: "absolute", inset: 0 }}>
                <line x1={16} y1={16} x2={76} y2={76} stroke="#e76f51" strokeWidth={7} strokeLinecap="round" />
              </svg>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

/** "Reproach -> request" card. */
export const Reframe: React.FC<{
  pairs: { bad: string; good: string; at: number }[];
}> = ({ pairs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.97)",
        borderRadius: 26,
        padding: "30px 44px",
        fontFamily: FONT,
        color: INK,
        boxShadow: "0 24px 50px rgba(0,0,0,0.25)",
      }}
    >
      <div style={{ fontSize: 46, fontWeight: 700, marginBottom: 18, textAlign: "center" }}>
        Del reproche a la petición
      </div>
      {pairs.map((p) => {
        const a = spring({ frame: frame - p.at, fps, config: { damping: 14 } });
        const b = spring({ frame: frame - p.at - 40, fps, config: { damping: 14 } });
        const strike = interpolate(frame, [p.at + 25, p.at + 40], [0, 100], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div key={p.bad} style={{ margin: "14px 0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: a }}>
              <Tag color="#d62839">ANTES</Tag>
              <span style={{ fontSize: 38, position: "relative", color: "#777" }}>
                {p.bad}
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    top: "52%",
                    height: 4,
                    width: `${strike}%`,
                    background: "#d62839",
                  }}
                />
              </span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                marginTop: 8,
                opacity: b,
                transform: `translateX(${(1 - b) * 40}px)`,
              }}
            >
              <Tag color="#2a9d8f">MEJOR</Tag>
              <span style={{ fontSize: 38, fontWeight: 600 }}>{p.good}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Tag: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <span
    style={{
      background: color,
      color: "white",
      fontSize: 24,
      fontWeight: 700,
      padding: "6px 14px",
      borderRadius: 10,
      letterSpacing: 1,
      flexShrink: 0,
      width: 110,
      textAlign: "center",
    }}
  >
    {children}
  </span>
);
