import React from "react";
import { Composition } from "remotion";
import { AiDevReel } from "./AiDevReel";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AiDevReel"
        component={AiDevReel}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
