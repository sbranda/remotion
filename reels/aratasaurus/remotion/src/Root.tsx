import React from "react";
import { Composition } from "remotion";
import { FPS, LT, Reel } from "./Reel";
import { LT2, Reel2 } from "./Reel2";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Aratasaurus" component={Reel} durationInFrames={Math.round(LT.duracion * FPS)} fps={FPS} width={LT.ancho} height={LT.alto} />
    <Composition id="AratasaurusV2" component={Reel2} durationInFrames={Math.round(LT2.duracion * LT2.fps)} fps={LT2.fps} width={LT2.ancho} height={LT2.alto} />
  </>
);
