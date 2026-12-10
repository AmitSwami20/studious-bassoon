import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { theme } from "../theme";
import { StickCharacter } from "../components/StickCharacter";

export const Scene1: React.FC<{ startFrame: number; endFrame: number }> = ({
  startFrame,
  endFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > endFrame - startFrame) return null;

  const entrance = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 100 },
  });

  const scale = interpolate(entrance, [0, 1], [0.8, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (t) => 1 - Math.pow(1 - t, 3),
  });

  // Floating smartphone with AI eye & data tags
  const phoneY = Math.sin(localFrame * 0.1) * 15;
  const eyePulse = Math.sin(localFrame * 0.2) * 0.3 + 0.7;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ transform: `scale(${scale})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        {/* Character in pajamas waking up */}
        <StickCharacter outfit="pajamas" pose="waking" expression="happy" size={450} glowColor={theme.colors.cyan} />

        {/* Glowing smartphone with AI eye & floating data tags */}
        <div
          style={{
            position: "absolute",
            top: 250,
            right: 120,
            width: 140,
            height: 240,
            background: "rgba(17, 24, 39, 0.9)",
            borderRadius: 24,
            border: `3px solid ${theme.colors.cyan}`,
            boxShadow: `0 0 30px ${theme.colors.cyanGlow}`,
            transform: `translateY(${phoneY}px) rotate(10deg)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 15,
          }}
        >
          {/* AI Eye */}
          <div
            style={{
              width: 50,
              height: 50,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${theme.colors.cyan} 0%, rgba(34, 211, 238, 0.2) 70%)`,
              boxShadow: `0 0 ${20 * eyePulse}px ${theme.colors.cyan}`,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <div style={{ width: 16, height: 16, borderRadius: "50%", background: theme.colors.white }} />
          </div>
          <div style={{ marginTop: 15, fontFamily: theme.fonts.heading, fontSize: 11, color: theme.colors.cyan, fontWeight: 700 }}>
            AI_CORE.exe
          </div>
        </div>

        {/* Floating Data Tags */}
        <div
          style={{
            position: "absolute",
            top: 40,
            left: -40,
            background: "rgba(34, 211, 238, 0.15)",
            border: `1px solid ${theme.colors.cyan}`,
            padding: "8px 16px",
            borderRadius: 12,
            fontFamily: theme.fonts.heading,
            fontSize: 16,
            color: theme.colors.cyan,
            fontWeight: 700,
            transform: `translateY(${phoneY * -1}px) rotate(-8deg)`,
            boxShadow: `0 0 15px ${theme.colors.cyanGlow}`,
          }}
        >
          LOC: 37.7749° N
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene2: React.FC<{ startFrame: number; endFrame: number }> = ({
  startFrame,
  endFrame,
}) => {
  const frame = useCurrentFrame();
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > endFrame - startFrame) return null;

  const t = localFrame * 0.08;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <StickCharacter outfit="hoodie" pose="shocked" expression="shocked" size={450} glowColor={theme.colors.crimson} />

        {/* Orbiting memories, secrets (cracking padlock), fears */}
        <div
          style={{
            position: "absolute",
            width: 500,
            height: 500,
            borderRadius: "50%",
          }}
        >
          {/* Secret / Padlock */}
          <div
            style={{
              position: "absolute",
              top: `${210 + Math.sin(t) * 230}px`,
              left: `${170 + Math.cos(t) * 230}px`,
              background: "rgba(244, 63, 94, 0.2)",
              border: `2px solid ${theme.colors.crimson}`,
              padding: "10px 18px",
              borderRadius: 16,
              fontFamily: theme.fonts.heading,
              fontSize: 14,
              color: theme.colors.white,
              fontWeight: 700,
              boxShadow: `0 0 20px ${theme.colors.crimsonGlow}`,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            SECRETS UNLOCKED
          </div>

          {/* Fear Shadow */}
          <div
            style={{
              position: "absolute",
              top: `${210 + Math.sin(t + 2.1) * 230}px`,
              left: `${170 + Math.cos(t + 2.1) * 230}px`,
              background: "rgba(245, 158, 11, 0.2)",
              border: `2px solid ${theme.colors.amber}`,
              padding: "10px 18px",
              borderRadius: 16,
              fontFamily: theme.fonts.heading,
              fontSize: 14,
              color: theme.colors.white,
              fontWeight: 700,
              boxShadow: "0 0 20px rgba(245, 158, 11, 0.35)",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            DEEP FEARS
          </div>

          {/* Memories */}
          <div
            style={{
              position: "absolute",
              top: `${210 + Math.sin(t + 4.2) * 230}px`,
              left: `${170 + Math.cos(t + 4.2) * 230}px`,
              background: "rgba(34, 211, 238, 0.2)",
              border: `2px solid ${theme.colors.cyan}`,
              padding: "10px 18px",
              borderRadius: 16,
              fontFamily: theme.fonts.heading,
              fontSize: 14,
              color: theme.colors.white,
              fontWeight: 700,
              boxShadow: `0 0 20px ${theme.colors.cyanGlow}`,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            PAST MEMORIES
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene3: React.FC<{ startFrame: number; endFrame: number }> = ({
  startFrame,
  endFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > endFrame - startFrame) return null;

  const bounce = spring({
    frame: localFrame,
    fps,
    config: { damping: 10, stiffness: 150 },
  });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <StickCharacter outfit="hoodie" pose="shrug" expression="thinking" size={450} glowColor={theme.colors.amber} />

        {/* Bouncy '?' marks */}
        <div
          style={{
            position: "absolute",
            top: 120,
            transform: `scale(${bounce})`,
            fontFamily: theme.fonts.heading,
            fontSize: 90,
            fontWeight: 900,
            color: theme.colors.amber,
            textShadow: `0 0 40px ${theme.colors.amber}`,
          }}
        >
          ? ? ?
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene4: React.FC<{ startFrame: number; endFrame: number }> = ({
  startFrame,
  endFrame,
}) => {
  const frame = useCurrentFrame();
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > endFrame - startFrame) return null;

  const zoom = interpolate(localFrame, [0, endFrame - startFrame], [1, 1.3], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (t) => Math.pow(t, 2),
  });

  const pulse = Math.sin(localFrame * 0.5) * 15 + 25;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        background: "radial-gradient(circle, rgba(244, 63, 94, 0.25) 0%, rgba(8, 11, 20, 0.95) 80%)",
      }}
    >
      <div style={{ transform: `scale(${zoom})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {/* Pulse ring */}
        <div
          style={{
            position: "absolute",
            width: 350,
            height: 350,
            borderRadius: "50%",
            border: `3px solid ${theme.colors.crimson}`,
            boxShadow: `0 0 ${pulse}px ${theme.colors.crimson}`,
            opacity: 0.7,
          }}
        />
        <StickCharacter outfit="ai" pose="scared" expression="scared" size={480} glowColor={theme.colors.crimson} />
      </div>
    </AbsoluteFill>
  );
};

export const Scene5: React.FC<{ startFrame: number; endFrame: number }> = ({
  startFrame,
  endFrame,
}) => {
  const frame = useCurrentFrame();
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > endFrame - startFrame) return null;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <StickCharacter outfit="ai" pose="puppet" expression="neutral" size={450} glowColor={theme.colors.cyan} />

        {/* Crossed-out brain -> glowing behavioral data web */}
        <div
          style={{
            position: "absolute",
            top: 150,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 15,
          }}
        >
          <div
            style={{
              position: "relative",
              fontFamily: theme.fonts.heading,
              fontSize: 32,
              fontWeight: 900,
              color: theme.colors.crimson,
              background: "rgba(244, 63, 94, 0.15)",
              padding: "12px 24px",
              borderRadius: 16,
              border: `2px solid ${theme.colors.crimson}`,
              boxShadow: `0 0 25px ${theme.colors.crimsonGlow}`,
            }}
          >
            MIND READING
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: 0,
                right: 0,
                height: 4,
                background: theme.colors.crimson,
                transform: "rotate(-10deg)",
              }}
            />
          </div>

          <div
            style={{
              fontFamily: theme.fonts.heading,
              fontSize: 20,
              fontWeight: 800,
              color: theme.colors.cyan,
              background: "rgba(34, 211, 238, 0.15)",
              padding: "10px 20px",
              borderRadius: 14,
              border: `2px solid ${theme.colors.cyan}`,
              boxShadow: `0 0 25px ${theme.colors.cyanGlow}`,
            }}
          >
            BEHAVIORAL DATA WEB
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene6: React.FC<{ startFrame: number; endFrame: number }> = ({
  startFrame,
  endFrame,
}) => {
  const frame = useCurrentFrame();
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > endFrame - startFrame) return null;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <StickCharacter outfit="hoodie" pose="typing" expression="thinking" size={450} glowColor={theme.colors.cyan} />

        {/* Animated search bar & chat bubbles */}
        <div
          style={{
            position: "absolute",
            top: 160,
            width: "80%",
            maxWidth: 600,
            background: "rgba(17, 24, 39, 0.9)",
            border: `2px solid ${theme.colors.cyan}`,
            borderRadius: 20,
            padding: "16px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: `0 0 30px ${theme.colors.cyanGlow}`,
          }}
        >
          <span style={{ fontFamily: theme.fonts.body, color: theme.colors.white, fontSize: 18 }}>
            How to build a neural network...
          </span>
          <div
            style={{
              background: theme.colors.cyan,
              color: theme.colors.midnight,
              padding: "8px 16px",
              borderRadius: 12,
              fontFamily: theme.fonts.heading,
              fontWeight: 700,
              fontSize: 14,
            }}
          >
            SEARCH
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene7: React.FC<{ startFrame: number; endFrame: number }> = ({
  startFrame,
  endFrame,
}) => {
  const frame = useCurrentFrame();
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > endFrame - startFrame) return null;

  const pulseQ = Math.sin(localFrame * 0.3) * 10 + 40;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 60 }}>
        {/* Human */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <StickCharacter outfit="hoodie" pose="puppet" expression="neutral" size={350} glowColor={theme.colors.cyan} />
          <span style={{ fontFamily: theme.fonts.heading, color: theme.colors.cyan, fontSize: 22, fontWeight: 800, marginTop: -20 }}>HUMAN</span>
        </div>

        {/* Pulsing VS / Question Mark */}
        <div
          style={{
            fontFamily: theme.fonts.heading,
            fontSize: 70,
            fontWeight: 900,
            color: theme.colors.amber,
            textShadow: `0 0 ${pulseQ}px ${theme.colors.amber}`,
          }}
        >
          VS
        </div>

        {/* AI */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <StickCharacter outfit="ai" pose="puppet" expression="shocked" size={350} glowColor={theme.colors.crimson} />
          <span style={{ fontFamily: theme.fonts.heading, color: theme.colors.crimson, fontSize: 22, fontWeight: 800, marginTop: -20 }}>AI</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene8: React.FC<{ startFrame: number; endFrame: number }> = ({
  startFrame,
  endFrame,
}) => {
  const frame = useCurrentFrame();
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > endFrame - startFrame) return null;

  const finalScale = interpolate(localFrame, [0, endFrame - startFrame], [1, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (t) => 1 - Math.pow(1 - t, 3),
  });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ transform: `scale(${finalScale})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {/* Glowing digital strings above head */}
        <div
          style={{
            position: "absolute",
            top: 120,
            display: "flex",
            gap: 20,
          }}
        >
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              style={{
                width: 4,
                height: 60 + Math.sin(localFrame * 0.2 + i) * 25,
                background: theme.colors.cyan,
                boxShadow: `0 0 15px ${theme.colors.cyan}`,
                borderRadius: 2,
              }}
            />
          ))}
        </div>

        <StickCharacter outfit="hoodie" pose="thinking" expression="thinking" size={480} glowColor={theme.colors.cyan} />
      </div>
    </AbsoluteFill>
  );
};
