import React from "react";
import { Composition } from "remotion";
import { Mascaras } from "./Mascaras";
import { LT as LTM, Misterio } from "./Misterio";
import { FPS, LT } from "./estilo";

const comun = { durationInFrames: Math.round(LT.duracion * FPS), fps: FPS, width: LT.ancho, height: LT.alto };

export const RemotionRoot: React.FC = () => (
  <>
    {/* Estilo "Historia única" */}
    <Composition id="Mascaras" component={Mascaras} {...comun} />
    {/* Estilo "Misterio" (como el reel de Mary Celeste) */}
    <Composition id="Misterio" component={Misterio} {...comun} durationInFrames={Math.round(LTM.duracion * FPS)} />
  </>
);
