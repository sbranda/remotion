import React from "react";
import { Composition } from "remotion";
import { LT, Portada, Reel } from "./Reel";
import { LT90, Reel90 } from "./Reel90";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="EjercitoFantasma" component={Reel} durationInFrames={Math.round(LT.duracion * LT.fps)} fps={LT.fps} width={LT.ancho} height={LT.alto} />
    <Composition id="EjercitoFantasma90" component={Reel90} durationInFrames={Math.round(LT90.duracion * LT90.fps)} fps={LT90.fps} width={LT90.ancho} height={LT90.alto} />
    <Composition id="Portada" component={Portada} durationInFrames={1} fps={LT.fps} width={LT.ancho} height={LT.alto} />
  </>
);
