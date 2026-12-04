import React from "react";
import { Composition } from "remotion";
import { FPS, LT, Reel } from "./Reel";
import { LT2, Reel2 } from "./Reel2";
import { LT3, Reel3 } from "./Reel3";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Aratasaurus" component={Reel} durationInFrames={Math.round(LT.duracion * FPS)} fps={FPS} width={LT.ancho} height={LT.alto} />
    <Composition id="AratasaurusV2" component={Reel2} durationInFrames={Math.round(LT2.duracion * LT2.fps)} fps={LT2.fps} width={LT2.ancho} height={LT2.alto} />
    <Composition id="AratasaurusV3" component={Reel3} durationInFrames={Math.round(LT3.duracion * LT3.fps)} fps={LT3.fps} width={LT3.ancho} height={LT3.alto} />
  </>
);
