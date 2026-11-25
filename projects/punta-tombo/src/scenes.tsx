import React from "react";
import {
  AbsoluteFill,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Coast, Dust, Excavator, Fence, Ocean, Penguin, Sign, SwimmingPenguin, Year } from "./art";
import { Bubble, FONT, INK, Narration, PopCard } from "./components";

const TINA = "#2a7f9e";
type B = Omit<React.ComponentProps<typeof Bubble>, "name" | "color">;
const T: React.FC<B> = (p) => <Bubble side="left" {...p} name="Tina" color={TINA} />;

const ease = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// 1. Title ---------------------------------------------------------------------------
export const TitleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = spring({ frame: frame - 10, fps, config: { damping: 12 } });
  const sub = ease(frame, 40, 60, 0, 1);
  return (
    <AbsoluteFill>
      <Coast mood="sunset" />
      <Penguin x={420} y={900} h={240} seed={1} />
      <Penguin x={560} y={880} h={210} seed={2} flip />
      <Penguin x={ease(frame, 0, 140, 2000, 1380)} y={920} h={250} walk={frame < 140} flip seed={3} />
      <Penguin x={1600} y={870} h={200} seed={4} />
      <AbsoluteFill style={{ alignItems: "center", top: 130 }}>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 140,
            color: "white",
            WebkitTextStroke: `12px ${INK}`,
            paintOrder: "stroke",
            transform: `scale(${t})`,
          }}
        >
          Volver a Punta Tombo
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 46,
            color: "white",
            background: "rgba(25,30,45,0.75)",
            padding: "10px 34px",
            borderRadius: 30,
            opacity: sub,
          }}
        >
          Una historia real de la Patagonia argentina
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 2. Migration ------------------------------------------------------------------------
const ROUTE = ["Sur de Brasil", "Uruguay", "Buenos Aires", "Punta Tombo, Chubut"];
export const MigrationScene: React.FC = () => {
  const frame = useCurrentFrame();
  const prog = ease(frame, 150, 300, 0, ROUTE.length - 1);
  return (
    <AbsoluteFill>
      <Ocean />
      <SwimmingPenguin x={ease(frame, 0, 330, -300, 900)} y={520} h={260} />
      <Narration from={0} to={140}>
        Soy Tina, una pingüina de Magallanes.
      </Narration>
      <Narration from={145} to={330}>
        {"Cada septiembre nado miles de kilómetros\npara volver a mi nido."}
      </Narration>
      <PopCard from={150} x={1260} y={260} width={560}>
        <div style={{ background: "rgba(255,255,255,0.94)", borderRadius: 22, padding: "26px 34px", fontFamily: FONT, color: INK }}>
          <div style={{ fontSize: 32, fontWeight: 700, marginBottom: 14 }}>Mi viaje hacia el sur</div>
          {ROUTE.map((r, i) => {
            const on = prog >= i - 0.01;
            return (
              <div key={r} style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32, margin: "10px 0", opacity: on ? 1 : 0.35 }}>
                <div style={{ width: 26, height: 26, borderRadius: "50%", background: on ? (i === ROUTE.length - 1 ? "#e76f51" : TINA) : "#bbb" }} />
                <span style={{ fontWeight: i === ROUTE.length - 1 ? 700 : 500 }}>{r}</span>
              </div>
            );
          })}
        </div>
      </PopCard>
    </AbsoluteFill>
  );
};

// 3. History (sepia) ------------------------------------------------------------------
export const HistoryScene: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "sepia(0.85) contrast(0.95) brightness(1.02)" }}>
        <Coast mood="day" bushes={[[300, 760, 1], [1300, 720, 0.9], [1750, 780, 1]]} />
        <Fence x1={-20} x2={1940} y={640} posts={14} />
        <Penguin x={ease(frame, 20, 180, 1950, 1150)} y={880} h={220} walk={frame > 20 && frame < 180} flip seed={5} />
        <Penguin x={ease(frame, 60, 220, 2050, 1380)} y={900} h={230} walk={frame > 60 && frame < 220} flip seed={6} />
        <Penguin x={ease(frame, 100, 260, 2150, 1620)} y={860} h={200} walk={frame > 100 && frame < 260} flip seed={7} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle, transparent 55%, rgba(60,40,20,0.55))" }} />
      <Narration from={5} to={175}>
        {"Hace casi cien años, mis antepasados\neligieron esta costa para anidar."}
      </Narration>
      <Narration from={180} to={360}>
        Eran tierras de la familia La Regina.
      </Narration>
      <Year text="Años 1920" />
    </AbsoluteFill>
  );
};

// 4. The reserve ---------------------------------------------------------------------
export const ReserveScene: React.FC = () => {
  const frame = useCurrentFrame();
  const count = Math.floor(ease(frame, 0, 260, 3, 26));
  return (
    <AbsoluteFill>
      <Coast mood="day" />
      {new Array(count).fill(0).map((_, i) => (
        <Penguin
          key={i}
          x={120 + random(`rx${i}`) * 1680}
          y={700 + random(`ry${i}`) * 300}
          h={120 + random(`rh${i}`) * 90}
          flip={random(`rf${i}`) > 0.5}
          seed={i}
        />
      ))}
      {frame > 190 ? <Sign x={760} y={420} w={420} lines={["Reserva Provincial", "Punta Tombo"]} /> : null}
      <Narration from={0} to={180}>
        {"La colonia creció, y la familia donó\nmás de 200 hectáreas para protegerla."}
      </Narration>
      <Narration from={185} to={360}>
        {"Desde 1979 es reserva provincial: una de las mayores\ncolonias de pingüinos de Magallanes del continente."}
      </Narration>
      {frame > 185 ? <Year text="1979" /> : null}
    </AbsoluteFill>
  );
};

// 5. Life at the nest ------------------------------------------------------------------
export const NestScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hatched = frame >= 200;
  const pop = spring({ frame: frame - 200, fps, config: { damping: 10 } });
  return (
    <AbsoluteFill>
      <Coast mood="day" bushes={[[960, 860, 2.4]]} />
      <Penguin x={700} y={960} h={300} seed={2} />
      <Penguin x={1260} y={960} h={290} flip seed={9} flap={frame > 200 && frame < 240} />
      {hatched ? (
        <>
          <div style={{ transform: `scale(${pop})`, transformOrigin: "920px 960px", position: "absolute", inset: 0 }}>
            <Penguin x={900} y={970} h={190} chick seed={3} />
          </div>
          <div style={{ transform: `scale(${pop})`, transformOrigin: "1030px 960px", position: "absolute", inset: 0 }}>
            <Penguin x={1040} y={970} h={175} chick flip seed={4} />
          </div>
        </>
      ) : (
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
          <ellipse cx={920} cy={935} rx={30} ry={38} fill="#f4efe2" stroke="#d8cdb6" strokeWidth={3} />
          <ellipse cx={1010} cy={940} rx={28} ry={35} fill="#f4efe2" stroke="#d8cdb6" strokeWidth={3} />
        </svg>
      )}
      <T x={760} y={600} from={10} to={110} width={600}>
        Cada primavera vuelvo al mismo nido, con la misma pareja.
      </T>
      <T x={760} y={600} from={115} to={195} width={560}>
        Nos turnamos para cuidar los huevos.
      </T>
      <T x={760} y={600} from={215} width={420}>
        ¡Bienvenidos, pichones!
      </T>
    </AbsoluteFill>
  );
};

// 6. 2021: machines ---------------------------------------------------------------------
export const MachinesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const ex = ease(frame, 30, 200, 2400, 1380);
  const arm = (Math.sin(frame / 18) + 1) / 2;
  const shake = frame > 120 ? Math.sin(frame * 2.3) * 4 : 0;
  const darken = ease(frame, 0, 200, 0, 0.25);
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.5}px)` }}>
      <Coast mood="storm" />
      <AbsoluteFill style={{ background: `rgba(40,30,20,${darken})` }} />
      <Fence x1={1000} x2={1940} y={700} posts={8} progress={ease(frame, 150, 330, 0, 1)} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Penguin
          key={i}
          x={ease(frame, 120 + i * 10, 330, 760 + i * 120, -200 + i * 90)}
          y={860 + (i % 2) * 60}
          h={190}
          walk={frame > 120}
          flip
          seed={i + 20}
        />
      ))}
      <Excavator x={ex} y={1000} arm={arm} s={0.95} />
      <Dust x={ex - 200} y={950} amount={ease(frame, 60, 120, 0, 1)} />
      <Narration from={5} to={170}>
        {"En 2021, en plena temporada de cría,\nentraron máquinas a un campo vecino a la reserva."}
      </Narration>
      <Narration from={175} to={350}>
        Abrieron caminos y levantaron alambrados... justo sobre nuestros nidos.
      </Narration>
      <Year text="2021" />
    </AbsoluteFill>
  );
};

// 7. Aftermath ------------------------------------------------------------------------------
export const AftermathScene: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "saturate(0.35) brightness(0.85)" }}>
        <Coast mood="storm" bushes={[[1500, 760, 1]]} />
        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M0 820 L1920 760 L1920 880 L0 940 Z" fill="#7d6f5c" opacity={0.7} />
          {new Array(40).fill(0).map((_, i) => (
            <ellipse key={i} cx={random(`hx${i}`) * 1920} cy={800 + random(`hy${i}`) * 120} rx={10 + random(`hr${i}`) * 20} ry={6} fill="#5a4b3a" />
          ))}
          {[300, 700, 1100].map((x) => (
            <ellipse key={x} cx={x} cy={990} rx={80} ry={22} fill="#2a2018" opacity={0.85} />
          ))}
        </svg>
        <Fence x1={-20} x2={1940} y={760} posts={12} />
        <Penguin x={ease(frame, 0, 120, -200, 620)} y={1010} h={260} walk={frame < 120} seed={8} />
      </AbsoluteFill>
      <Narration from={5} to={160}>
        {"Más de un centenar de pingüinos murieron\ny unos 175 nidos fueron destruidos."}
      </Narration>
      <T x={680} y={720} from={170} thought width={480}>
        ¿Dónde está mi nido?
      </T>
      <div
        style={{
          position: "absolute",
          left: 40,
          bottom: 30,
          fontFamily: FONT,
          fontSize: 24,
          color: "rgba(255,255,255,0.85)",
          opacity: ease(frame, 20, 40, 0, 1),
        }}
      >
        Las cifras varían según las fuentes.
      </div>
    </AbsoluteFill>
  );
};

// 8. Justice --------------------------------------------------------------------------------
export const JusticeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items: { when: string; text: string; at: number }[] = [
    { when: "Noviembre 2024", text: "La justicia de Chubut condenó al productor Ricardo La Regina a 3 años de prisión en suspenso por la matanza.", at: 30 },
    { when: "2025", text: "La Cámara de Apelaciones de Trelew confirmó la condena.", at: 150 },
    { when: "Un fallo histórico", text: "Uno de los primeros en Argentina por un daño así a la fauna silvestre.", at: 250 },
  ];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg, #1d2b3f, #2e4a66)", fontFamily: FONT, color: "white", alignItems: "center", paddingTop: 80 }}>
      <svg width={140} height={120} viewBox="0 0 140 120">
        <polygon points="70,5 135,40 5,40" fill="#e9c46a" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={18 + i * 30} y={46} width={14} height={50} fill="#e9c46a" />
        ))}
        <rect x={5} y={100} width={130} height={14} fill="#e9c46a" />
      </svg>
      <div style={{ fontSize: 56, fontWeight: 700, margin: "10px 0 30px" }}>La justicia</div>
      {items.map((it) => {
        const s = spring({ frame: frame - it.at, fps, config: { damping: 14 } });
        return (
          <div
            key={it.when}
            style={{
              width: 1300,
              background: "rgba(255,255,255,0.1)",
              borderLeft: "10px solid #e9c46a",
              borderRadius: 14,
              padding: "18px 30px",
              margin: "12px 0",
              opacity: s,
              transform: `translateX(${(1 - s) * -60}px)`,
            }}
          >
            <div style={{ fontSize: 30, color: "#e9c46a", fontWeight: 700 }}>{it.when}</div>
            <div style={{ fontSize: 38, fontWeight: 500, lineHeight: 1.25 }}>{it.text}</div>
          </div>
        );
      })}
      <Penguin x={1760} y={1040} h={220} flip seed={11} />
    </AbsoluteFill>
  );
};

// 9. Return -----------------------------------------------------------------------------------
export const ReturnScene: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Coast mood="dawn" />
      <Sign x={1380} y={430} w={440} lines={["Zona de nidificación", "Prohibido el paso"]} />
      {new Array(9).fill(0).map((_, i) => (
        <Penguin
          key={i}
          x={ease(frame, i * 15, 160 + i * 15, -150 - i * 60, 200 + i * 130)}
          y={820 + (i % 3) * 70}
          h={150 + (i % 3) * 30}
          walk={frame < 160 + i * 15}
          seed={i + 30}
        />
      ))}
      <Penguin x={1160} y={1000} h={160} chick seed={40} />
      <Penguin x={1270} y={1010} h={150} chick flip seed={41} />
      <Narration from={5} to={160}>
        El caso impulsó nuevas protecciones para la colonia.
      </Narration>
      <T x={1000} y={640} from={170} width={460}>
        Volvimos. Siempre volvemos.
      </T>
    </AbsoluteFill>
  );
};

// 10. Message ---------------------------------------------------------------------------------
export const MessageScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tips = [
    "Respeta las distancias y los senderos.",
    "La fauna silvestre está protegida por ley.",
    "Si ves un daño al ambiente, denúncialo.",
  ];
  return (
    <AbsoluteFill>
      <Coast mood="sunset" />
      <AbsoluteFill style={{ background: "rgba(20,25,45,0.72)", alignItems: "center", paddingTop: 110, fontFamily: FONT, color: "white" }}>
        <div style={{ fontSize: 80, fontWeight: 700, marginBottom: 40, opacity: ease(frame, 5, 25, 0, 1) }}>
          Punta Tombo es nuestra casa.
        </div>
        {tips.map((t, i) => {
          const s = spring({ frame: frame - 40 - i * 25, fps, config: { damping: 14 } });
          return (
            <div
              key={t}
              style={{
                fontSize: 46,
                fontWeight: 500,
                margin: "10px 0",
                opacity: s,
                transform: `translateY(${(1 - s) * 24}px)`,
                borderLeft: `8px solid ${["#e9c46a", TINA, "#e76f51"][i]}`,
                paddingLeft: 24,
                width: 1000,
              }}
            >
              {t}
            </div>
          );
        })}
        <div style={{ position: "absolute", bottom: 30, fontSize: 24, opacity: 0.8 }}>
          Fuentes: Greenpeace Argentina · National Geographic · La Nación · La Capital
        </div>
      </AbsoluteFill>
      <Penguin x={200} y={1000} h={230} seed={50} />
      <Penguin x={1720} y={1000} h={230} flip seed={51} />
    </AbsoluteFill>
  );
};
