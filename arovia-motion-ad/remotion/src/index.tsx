import { registerRoot, Composition } from "remotion";
import React from "react";
import { AroviaAd } from "./AroviaAd";

registerRoot(() => (
  <Composition
    id="AroviaAd"
    component={AroviaAd}
    width={1080}
    height={1920}
    fps={60}
    durationInFrames={900}
    defaultProps={{
      brandColor: "#00D4AA",
      accentColor: "#6366F1",
    }}
  />
));