import { Composition } from "remotion";
import { FPS, Reel, REEL_DURATION } from "./Reel";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="PuntaTomboReel"
    component={Reel}
    durationInFrames={REEL_DURATION}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
