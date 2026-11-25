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
  { component: S.MigrationScene, duration: 330 },
  { component: S.HistoryScene, duration: 360 },
  { component: S.ReserveScene, duration: 360 },
  { component: S.NestScene, duration: 360 },
  { component: S.MachinesScene, duration: 360 },
  { component: S.AftermathScene, duration: 330 },
  { component: S.JusticeScene, duration: 390 },
  { component: S.ReturnScene, duration: 360 },
  { component: S.MessageScene, duration: 360 },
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
