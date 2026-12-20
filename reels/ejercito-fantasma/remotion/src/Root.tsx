import React from "react";
import { Composition } from "remotion";
import { LT, Portada, Reel } from "./Reel";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="EjercitoFantasma" component={Reel} durationInFrames={Math.round(LT.duracion * LT.fps)} fps={LT.fps} width={LT.ancho} height={LT.alto} />
    <Composition id="Portada" component={Portada} durationInFrames={1} fps={LT.fps} width={LT.ancho} height={LT.alto} />
  </>
);
