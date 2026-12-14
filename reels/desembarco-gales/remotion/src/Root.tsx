import React from "react";
import { Composition } from "remotion";
import { FPS, LT, Reel } from "./Reel";

export const RemotionRoot: React.FC = () => (
  <Composition id="Desembarco" component={Reel} durationInFrames={Math.round(LT.duracion * FPS)} fps={FPS} width={LT.ancho} height={LT.alto} />
);
