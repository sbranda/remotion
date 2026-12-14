import React from "react";
import { Composition } from "remotion";
import { Juliane } from "./Juliane";
import { FPS, LT } from "./estilo";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Juliane"
    component={Juliane}
    durationInFrames={Math.round(LT.duracion * FPS)}
    fps={FPS}
    width={LT.ancho}
    height={LT.alto}
  />
);
