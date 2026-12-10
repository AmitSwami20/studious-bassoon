import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, spring } from "remotion";
import { theme } from "../theme";
import timingsData from "../../public/audio/timings.json";

interface BeatTiming {
  id: string;
  text: string;
  start_frame: number;
  end_frame: number;
}

/**
 * Reference-style captions: 2-3 punchy words at a time, pure bold white
 * with heavy black outline + drop shadow, centered in the lower third.
 */
export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const beats: BeatTiming[] = timingsData.beats;
  const currentBeat = beats.find(
    (b) => frame >= b.start_frame && frame <= b.end_frame
  );
  if (!currentBeat) return null;

  const words = currentBeat.text.split(" ");
  const chunkSize = 2;
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize).join(" "));
  }

  const beatDuration = Math.max(1, currentBeat.end_frame - currentBeat.start_frame);
  const framesPerChunk = beatDuration / Math.max(1, chunks.length);
  const localFrame = frame - currentBeat.start_frame;
  const chunkIndex = Math.min(
    Math.floor(localFrame / framesPerChunk),
    chunks.length - 1
  );
  const chunkLocalFrame = localFrame - chunkIndex * framesPerChunk;

  const pop = spring({
    frame: chunkLocalFrame,
    fps: 30,
    config: { damping: 16, stiffness: 220, mass: 0.5 },
  });
  const scale = interpolate(pop, [0, 1], [0.88, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 290,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          fontFamily: theme.fonts.heading,
          fontSize: 64,
          fontWeight: 900,
          color: "#FFFFFF",
          textAlign: "center",
          maxWidth: 920,
          lineHeight: 1.15,
          letterSpacing: "-0.5px",
          textShadow:
            "0 6px 18px rgba(0,0,0,0.85), -4px -4px 0 #0F172A, 4px -4px 0 #0F172A, -4px 4px 0 #0F172A, 4px 4px 0 #0F172A, 0 -4px 0 #0F172A, 0 4px 0 #0F172A, -4px 0 0 #0F172A, 4px 0 0 #0F172A",
        }}
      >
        {chunks[chunkIndex]}
      </div>
    </AbsoluteFill>
  );
};
