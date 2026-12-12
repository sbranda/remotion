import React from "react";
import { Composition } from "remotion";
import { LT, Portada, Reel } from "./Reel";
import { LT2, Portada2, Reel2 } from "./Reel2";
import { LT3, Reel3 } from "./Reel3";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Agloe" component={Reel} durationInFrames={Math.round(LT.duracion * LT.fps)} fps={LT.fps} width={LT.ancho} height={LT.alto} />
    <Composition id="Portada" component={Portada} durationInFrames={1} fps={LT.fps} width={LT.ancho} height={LT.alto} />
    <Composition id="AgloeIA" component={Reel2} durationInFrames={Math.round(LT2.duracion * LT2.fps)} fps={LT2.fps} width={LT2.ancho} height={LT2.alto} />
    <Composition id="PortadaIA" component={Portada2} durationInFrames={1} fps={LT2.fps} width={LT2.ancho} height={LT2.alto} />
    <Composition id="AgloeClaro" component={Reel3} durationInFrames={Math.round(LT3.duracion * LT3.fps)} fps={LT3.fps} width={LT3.ancho} height={LT3.alto} />
  </>
);
