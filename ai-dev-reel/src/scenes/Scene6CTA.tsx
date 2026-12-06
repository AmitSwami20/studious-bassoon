import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Layers } from "lucide-react";
import { theme } from "../theme";
import { Entrance, SceneWrap, WordReveal } from "../components/MotionPrimitives";

export const Scene6CTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const markP = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: theme.spring.bouncy,
  });
  const breathe = 1 + Math.sin(frame / 18) * 0.018;

  return (
    <SceneWrap exitFrames={8}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 112,
            height: 112,
            borderRadius: 30,
            background: "rgba(124, 58, 237, 0.16)",
            border: `2px solid ${theme.colors.primary}`,
            boxShadow: `0 0 64px ${theme.colors.glow}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 44,
            opacity: markP,
            transform: `scale(${interpolate(markP, [0, 1], [0.7, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }) * breathe})`,
          }}
        >
          <Layers size={54} color={theme.colors.primary} />
        </div>

        <WordReveal
          text="Think like an architect."
          delay={10}
          per={4}
          highlightWord="architect."
          highlightColor={theme.colors.primary}
          style={{
            justifyContent: "center",
            fontFamily: theme.fonts.display,
            fontSize: 92,
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
            color: theme.colors.text,
            marginBottom: 28,
          }}
        />

        <Entrance delay={30} distance={28}>
          <div
            style={{
              fontFamily: theme.fonts.body,
              fontSize: 36,
              fontWeight: 500,
              color: theme.colors.textDim,
              marginBottom: 46,
            }}
          >
            Direct the AI. Own the system.
          </div>
        </Entrance>

        <Entrance delay={42} distance={24}>
          <div
            style={{
              padding: "18px 40px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.06)",
              border: `1px solid ${theme.colors.border}`,
              fontFamily: theme.fonts.mono,
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: theme.colors.accent,
            }}
          >
            CODE WITH INTENT
          </div>
        </Entrance>
      </div>
    </SceneWrap>
  );
};
