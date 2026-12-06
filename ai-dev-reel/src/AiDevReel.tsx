import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { BgMesh, Grade, Grain, Vignette } from "./components/MotionPrimitives";
import { Scene1Hook } from "./scenes/Scene1Hook";
import { Scene2Reality } from "./scenes/Scene2Reality";
import { Scene3Hierarchy } from "./scenes/Scene3Hierarchy";
import { Scene4Specificity } from "./scenes/Scene4Specificity";
import { Scene5Payoff } from "./scenes/Scene5Payoff";
import { Scene6CTA } from "./scenes/Scene6CTA";

const TRANSITION_FRAMES = 12;

// Scene cut frames (accounting for 12-frame transition overlaps):
// S1: 0..115 -> cut at 103
// S2: 103..278 -> cut at 266
// S3: 266..456 -> cut at 444
// S4: 444..664 -> cut at 652
// S5: 652..812 -> cut at 800
// S6: 800..900
const sfxCues = [
  { frame: 54, file: "sfx/thump.wav", volume: 0.65 }, // Reality check slam
  { frame: 100, file: "sfx/whoosh.wav", volume: 0.55 }, // S1 -> S2
  { frame: 263, file: "sfx/whoosh.wav", volume: 0.55 }, // S2 -> S3
  { frame: 306, file: "sfx/pop.wav", volume: 0.45 }, // Beam connects
  { frame: 441, file: "sfx/whoosh.wav", volume: 0.55 }, // S3 -> S4
  { frame: 516, file: "sfx/thump.wav", volume: 0.55 }, // Senior Spec lands
  { frame: 649, file: "sfx/riser.wav", volume: 0.5 }, // S4 -> S5
  { frame: 797, file: "sfx/thump.wav", volume: 0.6 }, // S5 -> S6 CTA
];

export const AiDevReel: React.FC = () => {
  return (
    <AbsoluteFill>
      {/* Layer 1: Animated Mesh Background */}
      <BgMesh />

      {/* Layer 2 & 3: Scenes + Motion Graphics + Typography */}
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={115}>
          <Scene1Hook />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={175}>
          <Scene2Reality />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={190}>
          <Scene3Hierarchy />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={220}>
          <Scene4Specificity />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={160}>
          <Scene5Payoff />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={100}>
          <Scene6CTA />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Layer 4: Color Grade */}
      <Grade />

      {/* Layer 5: Film Grain + Vignette */}
      <Grain />
      <Vignette />

      {/* Audio: Ambient bed + synced SFX hits */}
      <Audio src={staticFile("sfx/bed.wav")} volume={0.28} />
      {sfxCues.map((cue, idx) => (
        <Sequence key={idx} from={cue.frame} durationInFrames={30}>
          <Audio src={staticFile(cue.file)} volume={cue.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
