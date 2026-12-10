import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

export const Atmosphere: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const t = frame / fps;

  // Slow floating animation for gradient orbs
  const orb1X = Math.sin(t * 0.5) * 80;
  const orb1Y = Math.cos(t * 0.4) * 60;
  const orb2X = Math.cos(t * 0.6) * 90;
  const orb2Y = Math.sin(t * 0.5) * 70;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.midnight, overflow: "hidden", pointerEvents: "none" }}>
      {/* Animated Glowing Gradient Orbs */}
      <div
        style={{
          position: "absolute",
          top: "15%",
          left: "20%",
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${theme.colors.cyanGlow} 0%, rgba(8, 11, 20, 0) 70%)`,
          transform: `translate(${orb1X}px, ${orb1Y}px)`,
          filter: "blur(60px)",
          opacity: 0.7,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "20%",
          right: "15%",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${theme.colors.crimsonGlow} 0%, rgba(8, 11, 20, 0) 70%)`,
          transform: `translate(${orb2X}px, ${orb2Y}px)`,
          filter: "blur(70px)",
          opacity: 0.5,
        }}
      />

      {/* Subtle 3D Perspective Grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
            linear-gradient(to right, rgba(34, 211, 238, 0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(34, 211, 238, 0.05) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
          transform: "perspective(1000px) rotateX(60deg) translateY(-100px) scale(2)",
          transformOrigin: "center top",
          opacity: 0.3,
        }}
      />

      {/* Color Grade / Mood Tint */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(8, 11, 20, 0.1) 0%, rgba(17, 24, 39, 0.4) 100%)",
          mixBlendMode: "overlay",
        }}
      />

      {/* Grain / Noise Overlay using SVG */}
      <svg style={{ position: "absolute", width: "100%", height: "100%", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>

      {/* Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          boxShadow: "inset 0 0 150px rgba(0, 0, 0, 0.8)",
        }}
      />
    </AbsoluteFill>
  );
};
