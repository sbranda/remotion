import React from "react";
import { Composition } from "remotion";
import { Mascaras } from "./Mascaras";
import { FPS, LT } from "./estilo";

export const RemotionRoot: React.FC = () => (
  <Composition id="Mascaras" component={Mascaras} durationInFrames={Math.round(LT.duracion * FPS)} fps={FPS} width={LT.ancho} height={LT.alto} />
);
