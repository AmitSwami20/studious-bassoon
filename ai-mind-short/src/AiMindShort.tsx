import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { Atmosphere } from "./components/Atmosphere";
import { Captions } from "./components/Captions";
import {
  Scene1,
  Scene2,
  Scene3,
  Scene4,
  Scene5,
  Scene6,
  Scene7,
  Scene8,
} from "./scenes/Scenes";
import timingsData from "../public/audio/timings.json";

export const AiMindShort: React.FC = () => {
  const beats = timingsData.beats;

  return (
    <AbsoluteFill style={{ backgroundColor: "#080B14" }}>
      {/* Background Atmosphere */}
      <Atmosphere />

      {/* Audio Tracks */}
      <Audio src={staticFile("audio/voiceover.wav")} volume={1.0} />
      <Audio src={staticFile("audio/bgm.wav")} volume={0.45} />

      {/* Scenes mapped to exact start and end frames from timings.json */}
      <Scene1 startFrame={beats[0].start_frame} endFrame={beats[0].end_frame} />
      <Scene2 startFrame={beats[1].start_frame} endFrame={beats[1].end_frame} />
      <Scene3 startFrame={beats[2].start_frame} endFrame={beats[2].end_frame} />
      <Scene4 startFrame={beats[3].start_frame} endFrame={beats[3].end_frame} />
      <Scene5 startFrame={beats[4].start_frame} endFrame={beats[4].end_frame} />
      <Scene6 startFrame={beats[5].start_frame} endFrame={beats[5].end_frame} />
      <Scene7 startFrame={beats[6].start_frame} endFrame={beats[6].end_frame} />
      <Scene8 startFrame={beats[7].start_frame} endFrame={beats[7].end_frame} />

      {/* Dynamic Word-Synced Captions */}
      <Captions />
    </AbsoluteFill>
  );
};
