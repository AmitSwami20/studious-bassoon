import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, spring } from "remotion";
import { theme } from "../theme";
import timingsData from "../../public/audio/timings.json";

interface BeatTiming {
  id: string;
  text: string;
  start_sec: number;
  end_sec: number;
  start_frame: number;
  end_frame: number;
  duration_sec: number;
}

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();

  // Find current beat based on global frame
  const beats: BeatTiming[] = timingsData.beats;
  const currentBeat = beats.find(
    (b) => frame >= b.start_frame && frame <= b.end_frame
  );

  if (!currentBeat) return null;

  const words = currentBeat.text.split(" ");
  const beatDurationFrames = currentBeat.end_frame - currentBeat.start_frame;
  const framesPerWord = beatDurationFrames / Math.max(words.length, 1);
  const localFrame = frame - currentBeat.start_frame;
  const activeWordIndex = Math.min(
    Math.floor(localFrame / framesPerWord),
    words.length - 1
  );

  const entrance = spring({
    frame: localFrame,
    fps: 30,
    config: { damping: 12, stiffness: 120 },
  });

  const opacity = interpolate(entrance, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const translateY = interpolate(entrance, [0, 1], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (t) => 1 - Math.pow(1 - t, 3),
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 320, // safely inside bottom safe zone
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          width: "85%",
          maxWidth: 900,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "14px 20px",
          opacity,
          transform: `translateY(${translateY}px)`,
          textAlign: "center",
        }}
      >
        {words.map((word, i) => {
          const isActive = i === activeWordIndex;
          const wordColor = isActive ? theme.colors.cyan : theme.colors.white;
          const scale = isActive ? 1.07 : 1.0;

          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                fontFamily: theme.fonts.heading,
                fontSize: 48,
                fontWeight: 800,
                color: wordColor,
                transform: `scale(${scale})`,
                transition: "color 0.15s ease, transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1)",
                textShadow:
                  "0 4px 12px rgba(0, 0, 0, 0.9), 0 0 30px rgba(0, 0, 0, 0.8), -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000",
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
