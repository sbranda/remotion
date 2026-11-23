import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BrickWall, Counter, DiningTable, Kitchen, LivingRoom } from "./backgrounds";
import { Bubble, Character, FONT, INK, Narration, PopCard, Walker, usePose } from "./components";
import { CLARA, MARCOS, Phone, Reframe, Week } from "./overlays";

const LX = 600;
const DX = 1320;
const HEAD = 350;

type B = Omit<React.ComponentProps<typeof Bubble>, "name" | "color" | "side">;
const C: React.FC<B> = (p) => <Bubble {...p} name="Clara" color={CLARA} side="left" />;
const M: React.FC<B> = (p) => <Bubble {...p} name="Marcos" color={MARCOS} side="right" />;
const CT: React.FC<B> = (p) => <Bubble {...p} thought color={CLARA} side="left" />;
const MT: React.FC<B> = (p) => <Bubble {...p} thought color={MARCOS} side="right" />;

// 1. Title -------------------------------------------------------------------------
export const TitleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = spring({ frame: frame - 8, fps, config: { damping: 12 } });
  const sub = interpolate(frame, [35, 55], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <LivingRoom time="evening" />
      <AbsoluteFill style={{ background: "rgba(30,20,40,0.35)" }} />
      <BrickWall x={960} rows={interpolate(frame, [20, 110], [0, 9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Character pose="w-idle" x={620} enter="left" delay={15} />
      <Character pose="m-idle" x={1300} flip enter="right" delay={20} />
      <AbsoluteFill style={{ alignItems: "center", top: 90 }}>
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
          Lo que no decimos
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 48,
            color: "white",
            background: "rgba(25,20,35,0.75)",
            padding: "10px 34px",
            borderRadius: 30,
            opacity: sub,
          }}
        >
          Una historia sobre la comunicación en pareja
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 2. Morning ---------------------------------------------------------------------
export const MorningScene: React.FC = () => (
  <AbsoluteFill>
    <Kitchen time="morning" />
    <Character pose="w-coffee" x={650} scale={1.1} shadow={false} />
    <Character pose="m-water" x={1270} scale={1.1} flip shadow={false} />
    <Counter x={160} w={1600} top={800} />
    <Narration from={0} to={120}>
      {"Clara y Marcos llevan cinco años juntos.\nSe quieren... pero últimamente hablan poco."}
    </Narration>
    <C x={700} y={430} from={125} to={215}>
      ¿Cenamos juntos esta noche? Hace tiempo que no...
    </C>
    <M x={1220} y={430} from={220} to={300}>
      ¡Claro! A las nueve estoy aquí.
    </M>
    <CT x={700} y={430} from={305}>
      Por fin un rato para nosotros.
    </CT>
  </AbsoluteFill>
);

// 3. Waiting -----------------------------------------------------------------------
export const WaitingScene: React.FC = () => (
  <AbsoluteFill>
    <LivingRoom time="night" clock hour={21} hourTo={22.5} dur={360} />
    <Character pose="w-sit-think" x={560} shadow={false} />
    <DiningTable x={300} w={760} />
    <PopCard from={40} x={1260} y={150} width={460}>
      <Phone
        contact="Marcos"
        messages={[
          { from: "them", text: "Me lío en el trabajo. Llego tarde, cena sin mí.", at: 60, time: "21:40" },
          { from: "me", text: "Vale.", at: 200, time: "21:52" },
        ]}
      />
    </PopCard>
    <CT x={600} y={470} from={120} to={195} width={360}>
      Otra vez...
    </CT>
    <Narration from={235} to={358}>
      Clara no dice lo que siente. Solo escribe: «Vale».
    </Narration>
  </AbsoluteFill>
);

// 4. He arrives --------------------------------------------------------------------
export const ArrivalScene: React.FC = () => (
  <AbsoluteFill>
    <LivingRoom time="night" />
    <Character pose="w-cross" x={LX} />
    <Walker who="m" from={2100} to={DX} start={0} end={85} stand="m-idle" flip />
    <M x={DX - 40} y={HEAD - 20} from={90} to={170}>
      ¡Hola! Perdona, ¡qué día! ¿Qué tal el tuyo?
    </M>
    <C x={LX + 40} y={HEAD} from={178} to={240} width={260}>
      Bien.
    </C>
    <MT x={DX - 40} y={HEAD - 20} from={248} to={318}>
      ¿«Bien»? Parece enfadada... mejor no pregunto.
    </MT>
    <CT x={LX + 40} y={HEAD} from={322}>
      Si de verdad le importara, se daría cuenta.
    </CT>
  </AbsoluteFill>
);

// 5. The wall grows ------------------------------------------------------------------
export const WallScene: React.FC = () => {
  const frame = useCurrentFrame();
  const rows = interpolate(frame, [100, 340], [0, 12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <LivingRoom time="evening" />
      <BrickWall x={960} rows={rows} />
      <Character pose="w-think" x={520} y={1000} />
      <Character pose="m-idle" x={1400} />
      <Narration from={0} to={110}>
        {"Pasan los días. Ella espera que él lo adivine.\nÉl no pregunta, para no discutir."}
      </Narration>
      <PopCard from={110} x={545} y={50} width={830}>
        <Week start={120} step={30} />
      </PopCard>
      <CT x={560} y={HEAD + 30} from={150} to={245} width={420}>
        Ya ni me mira.
      </CT>
      <MT x={1360} y={HEAD} from={255} width={480}>
        Diga lo que diga, sale mal.
      </MT>
    </AbsoluteFill>
  );
};

// 6. The argument --------------------------------------------------------------------
export const ArgumentScene: React.FC = () => {
  const clara = usePose([[0, "w-point"], [105, "w-speak"], [300, "w-cry"]]);
  const marcos = usePose([[0, "m-explain"], [205, "m-speak"], [300, "m-idle"]]);
  return (
    <AbsoluteFill>
      <Kitchen time="night" />
      <Character pose={clara} x={LX} scale={clara === "w-cry" ? 1.1 : undefined} shadow={false} />
      <Character pose={marcos} x={DX} flip shadow={false} />
      <Counter x={160} w={1600} top={800} />
      <M x={DX - 60} y={HEAD} from={10} to={100}>
        ¿Todo esto por unos platos sin fregar?
      </M>
      <C x={LX + 40} y={HEAD} from={105} to={200}>
        ¡No son los platos! ¡Es que nunca estás!
      </C>
      <M x={DX - 60} y={HEAD} from={205} to={295}>
        ¡Si no me dices nada, ¿cómo voy a saberlo?!
      </M>
      <Narration from={302} to={388}>
        {"La discusión no era por los platos.\nEra por todo lo que no se habían dicho."}
      </Narration>
    </AbsoluteFill>
  );
};

// 7. Alone, each on their side -----------------------------------------------------
export const AloneScene: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ clipPath: "inset(0 50% 0 0)" }}>
      <AbsoluteFill style={{ transform: "translateX(-420px)" }}>
        <Kitchen time="night" />
        <Character pose="w-cry" x={900} scale={1.1} shadow={false} />
        <Counter x={500} w={1000} top={800} />
      </AbsoluteFill>
    </AbsoluteFill>
    <AbsoluteFill style={{ clipPath: "inset(0 0 0 50%)" }}>
      <AbsoluteFill style={{ transform: "translateX(200px)" }}>
        <LivingRoom time="night" />
        <Character pose="m-lean" x={1180} />
      </AbsoluteFill>
    </AbsoluteFill>
    <div style={{ position: "absolute", left: 954, top: 0, width: 12, height: 1080, background: "#1c1a24" }} />
    <CT x={420} y={430} from={20} to={170} width={500}>
      No quiero que adivine. Quiero que me pregunte... y que me escuche.
    </CT>
    <Bubble x={1480} y={HEAD} from={180} thought color={MARCOS} side="left" width={440}>
      Llevo semanas sin preguntarle cómo está de verdad.
    </Bubble>
  </AbsoluteFill>
);

// 8. First step: talking for real -------------------------------------------------
export const TalkScene: React.FC = () => {
  const frame = useCurrentFrame();
  const clara = usePose([[0, "w-idle"], [190, "w-speak"], [305, "w-idle"]]);
  const marcos = usePose([[0, "m-speak"], [305, "m-explain"]]);
  const fall = interpolate(frame, [330, 410], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <LivingRoom time="morning" />
      <BrickWall x={960} rows={12} fall={fall} />
      <Character pose={clara} x={LX - 60} />
      <Walker who="m" from={2100} to={DX + 60} start={0} end={80} stand={marcos} flip />
      <M x={DX} y={HEAD - 20} from={85} to={185}>
        ¿Podemos hablar? Pero de verdad, sin defendernos.
      </M>
      <C x={LX - 20} y={HEAD} from={190} to={300} width={600}>
        Cuando cancelas nuestros planes, siento que no te importo.
      </C>
      <M x={DX} y={HEAD - 20} from={305} width={600}>
        No lo sabía. Me callaba para no discutir... y me alejé de ti.
      </M>
    </AbsoluteFill>
  );
};

// 9. Learning to say it ------------------------------------------------------------
export const LearnScene: React.FC = () => (
  <AbsoluteFill>
    <LivingRoom time="morning" />
    <Character pose="w-wave" x={190} />
    <Character pose="m-thumbs" x={1740} flip />
    <PopCard from={5} x={340} y={70} width={1240}>
      <Reframe
        pairs={[
          { bad: "«Nunca estás.»", good: "«Te echo de menos. ¿Reservamos el jueves?»", at: 20 },
          { bad: "«No te entiendo.»", good: "«Ayúdame a entenderte: ¿qué necesitas?»", at: 130 },
          { bad: "«Bien.» (cuando no lo estás)", good: "«Hoy estoy triste. ¿Me escuchas?»", at: 240 },
        ]}
      />
    </PopCard>
  </AbsoluteFill>
);

// 10. Thursday + ending ------------------------------------------------------------
export const ThursdayScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clara = usePose([[0, "w-laugh"], [240, "w-dance"]]);
  const end = interpolate(frame, [345, 365], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lines = ["Di lo que sientes, no lo que reprochas.", "Pregunta, aunque creas saber la respuesta.", "Escucha para entender, no para responder."];
  return (
    <AbsoluteFill>
      <LivingRoom time="evening" />
      <Character pose={clara} x={640} shadow={false} />
      <Character pose="m-wink" x={1280} flip shadow={false} />
      <DiningTable x={420} w={1080} />
      <M x={1240} y={HEAD - 10} from={15} to={120} width={600}>
        Jueves. Hoy cocino yo... y el móvil, apagado.
      </M>
      <C x={680} y={HEAD} from={125} to={232} width={560}>
        Me encanta. Y cuéntame: ¿cómo estás de verdad?
      </C>
      <Narration from={240} to={345}>
        {"No dejaron de tener problemas.\nAprendieron a hablar de ellos."}
      </Narration>
      {end > 0 ? (
        <AbsoluteFill
          style={{
            background: `linear-gradient(160deg, rgba(60,30,60,${0.94 * end}), rgba(30,40,80,${0.94 * end}))`,
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT,
            color: "white",
            zIndex: 40,
          }}
        >
          <div style={{ fontSize: 76, fontWeight: 700, opacity: end, marginBottom: 40, textAlign: "center" }}>
            Lo que no se dice, también pesa.
          </div>
          {lines.map((l, i) => {
            const s = spring({ frame: frame - 375 - i * 18, fps, config: { damping: 14 } });
            return (
              <div
                key={l}
                style={{
                  fontSize: 44,
                  fontWeight: 500,
                  margin: "10px 0",
                  opacity: s,
                  transform: `translateY(${(1 - s) * 24}px)`,
                  borderLeft: `8px solid ${[CLARA, MARCOS, "#e9c46a"][i]}`,
                  paddingLeft: 24,
                  width: 1000,
                }}
              >
                {l}
              </div>
            );
          })}
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
