import "@fontsource/fredoka/400.css";
import "@fontsource/fredoka/500.css";
import "@fontsource/fredoka/600.css";
import "@fontsource/fredoka/700.css";
import React from "react";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import * as S from "./scenes";

export const TRANSITION = 15;

export const SCENES: { component: React.FC; duration: number }[] = [
  { component: S.TitleScene, duration: 150 },
  { component: S.MorningScene, duration: 390 },
  { component: S.WaitingScene, duration: 360 },
  { component: S.ArrivalScene, duration: 390 },
  { component: S.WallScene, duration: 360 },
  { component: S.ArgumentScene, duration: 390 },
  { component: S.AloneScene, duration: 360 },
  { component: S.TalkScene, duration: 420 },
  { component: S.LearnScene, duration: 390 },
  { component: S.ThursdayScene, duration: 450 },
];

export const STORY_DURATION =
  SCENES.reduce((a, s) => a + s.duration, 0) - TRANSITION * (SCENES.length - 1);

export const Story: React.FC = () => (
  <TransitionSeries>
    {SCENES.flatMap(({ component: Scene, duration }, i) => {
      const items = [
        <TransitionSeries.Sequence key={`s${i}`} durationInFrames={duration}>
          <Scene />
        </TransitionSeries.Sequence>,
      ];
      if (i < SCENES.length - 1) {
        items.push(
          <TransitionSeries.Transition
            key={`t${i}`}
            presentation={fade()}
            timing={linearTiming({ durationInFrames: TRANSITION })}
          />,
        );
      }
      return items;
    })}
  </TransitionSeries>
);
