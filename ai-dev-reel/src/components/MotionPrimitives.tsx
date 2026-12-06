import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../theme";

export const BgMesh: React.FC = () => {
  const frame = useCurrentFrame();
  const d1 = Math.sin(frame / 55) * 60;
  const d2 = Math.cos(frame / 70) * 50;
  const d3 = Math.sin(frame / 90) * 35;

  return (
    <AbsoluteFill style={{ background: theme.colors.bg, overflow: "hidden" }}>
      {/* Subtle architectural grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)`,
          backgroundSize: "72px 72px",
          transform: `translateY(${(frame * 0.3) % 72}px)`,
          opacity: 0.6,
        }}
      />
      {/* Primary violet ambient orb */}
      <div
        style={{
          position: "absolute",
          width: 1100,
          height: 1100,
          borderRadius: "50%",
          top: -380 + d3,
          left: -260 + d1,
          filter: "blur(90px)",
          background: `radial-gradient(circle, ${theme.colors.primary}38, transparent 62%)`,
        }}
      />
      {/* Secondary cyan ambient orb */}
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          bottom: -360 - d3,
          right: -240 - d2,
          filter: "blur(100px)",
          background: `radial-gradient(circle, ${theme.colors.accent}24, transparent 65%)`,
        }}
      />
    </AbsoluteFill>
  );
};

export const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        backgroundColor: theme.colors.primary,
        mixBlendMode: "soft-light",
        opacity: 0.16,
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(0,0,0,0.22) 0%, transparent 25%, transparent 75%, rgba(0,0,0,0.28) 100%)",
      }}
    />
  </AbsoluteFill>
);

export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        backgroundImage: noise,
        backgroundSize: "220px",
        backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`,
        opacity: 0.045,
        mixBlendMode: "overlay",
      }}
    />
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background:
        "radial-gradient(ellipse at center, transparent 54%, rgba(0,0,0,0.42) 100%)",
    }}
  />
);

export const Entrance: React.FC<{
  delay?: number;
  distance?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ delay = 0, distance = 44, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: theme.spring.smooth,
  });
  const isVisible = frame >= delay;
  return (
    <div
      style={{
        opacity: isVisible ? p : 0,
        transform: `translateY(${interpolate(p, [0, 1], [distance, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}px) scale(${interpolate(p, [0, 1], [0.94, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const WordReveal: React.FC<{
  text: string;
  delay?: number;
  per?: number;
  highlightWord?: string;
  highlightColor?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  delay = 0,
  per = 3,
  highlightWord,
  highlightColor = theme.colors.primary,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        columnGap: 18,
        rowGap: 8,
        ...style,
      }}
    >
      {words.map((word, i) => {
        const start = delay + i * per;
        const p = spring({
          frame: Math.max(0, frame - start),
          fps,
          config: theme.spring.snappy,
        });
        const clean = word.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
        const isHero =
          highlightWord && clean === highlightWord.toLowerCase();
        const visible = frame >= start;

        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: visible ? p : 0,
              color: isHero ? highlightColor : undefined,
              textShadow: isHero
                ? `0 0 42px ${highlightColor}88`
                : undefined,
              transform: `translateY(${interpolate(p, [0, 1], [32, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}px) scale(${interpolate(p, [0, 1], [0.92, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })})`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

export const SceneWrap: React.FC<{
  children: React.ReactNode;
  exitFrames?: number;
}> = ({ children, exitFrames = 10 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const exitStart = durationInFrames - exitFrames;

  const exitO = interpolate(frame, [exitStart, durationInFrames - 1], [1, 0], {
    easing: theme.ease.in,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitY = interpolate(frame, [exitStart, durationInFrames - 1], [0, -36], {
    easing: theme.ease.in,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitS = interpolate(
    frame,
    [exitStart, durationInFrames - 1],
    [1, 0.96],
    {
      easing: theme.ease.in,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <AbsoluteFill
      style={{
        paddingLeft: theme.safeZone.paddingX,
        paddingRight: theme.safeZone.paddingX,
        paddingTop: theme.safeZone.paddingTop,
        paddingBottom: theme.safeZone.paddingBottom,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        opacity: exitO,
        transform: `translateY(${exitY}px) scale(${exitS})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const Kicker: React.FC<{
  label: string;
  delay?: number;
  color?: string;
}> = ({ label, delay = 0, color = theme.colors.accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: theme.spring.snappy,
  });

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 20px",
        borderRadius: 999,
        background: "rgba(255,255,255,0.05)",
        border: `1px solid ${color}44`,
        alignSelf: "flex-start",
        marginBottom: 28,
        opacity: frame >= delay ? p : 0,
        transform: `translateY(${interpolate(p, [0, 1], [18, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}px)`,
      }}
    >
      <div
        style={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          background: color,
        }}
      />
      <span
        style={{
          fontFamily: theme.fonts.mono,
          fontSize: 24,
          fontWeight: 700,
          letterSpacing: "0.08em",
          color,
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
};
