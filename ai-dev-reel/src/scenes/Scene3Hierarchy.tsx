import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Compass, Terminal, ArrowDown } from "lucide-react";
import { theme } from "../theme";
import { Entrance, Kicker, SceneWrap, WordReveal } from "../components/MotionPrimitives";

export const Scene3Hierarchy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const beamP = spring({
    frame: Math.max(0, frame - 40),
    fps,
    config: theme.spring.smooth,
  });
  const pulseY = ((frame * 3) % 100) / 100;
  const breathe = 1 + Math.sin(frame / 24) * 0.014;

  return (
    <SceneWrap>
      <Kicker label="The Real Role Shift" delay={2} color={theme.colors.accent} />

      <WordReveal
        text="AI works UNDER the Senior Dev."
        delay={6}
        per={4}
        highlightWord="UNDER"
        highlightColor={theme.colors.primary}
        style={{
          fontFamily: theme.fonts.display,
          fontSize: 82,
          fontWeight: 700,
          lineHeight: 1.05,
          letterSpacing: "-0.03em",
          color: theme.colors.text,
          marginBottom: 48,
        }}
      />

      {/* Top Node: Senior Developer (Hero Glow) */}
      <Entrance delay={20} distance={40}>
        <div
          style={{
            padding: "36px 34px",
            borderRadius: 28,
            background: "rgba(124, 58, 237, 0.14)",
            border: `2px solid ${theme.colors.primary}`,
            boxShadow: `0 0 60px ${theme.colors.glow}`,
            transform: `scale(${breathe})`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14 }}>
            <Compass size={38} color={theme.colors.primary} />
            <span
              style={{
                fontFamily: theme.fonts.display,
                fontSize: 42,
                fontWeight: 700,
                color: theme.colors.text,
              }}
            >
              Senior Web Developer
            </span>
          </div>
          <div
            style={{
              fontFamily: theme.fonts.body,
              fontSize: 28,
              color: theme.colors.textDim,
              lineHeight: 1.4,
            }}
          >
            Brings experience, defines what to build, and sets the exact constraints.
          </div>
        </div>
      </Entrance>

      {/* Animated Beam Connector */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          height: 120,
          position: "relative",
          opacity: frame >= 40 ? beamP : 0,
        }}
      >
        <div
          style={{
            width: 4,
            height: interpolate(beamP, [0, 1], [0, 88], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            background: `linear-gradient(180deg, ${theme.colors.primary}, ${theme.colors.accent})`,
            borderRadius: 4,
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: -5,
              top: `${pulseY * 80}%`,
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: theme.colors.accent,
            }}
          />
        </div>
        <ArrowDown size={28} color={theme.colors.accent} style={{ marginTop: -6 }} />
      </div>

      {/* Bottom Node: AI Execution */}
      <Entrance delay={52} distance={40}>
        <div
          style={{
            padding: "34px 34px",
            borderRadius: 28,
            background: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14 }}>
            <Terminal size={36} color={theme.colors.accent} />
            <span
              style={{
                fontFamily: theme.fonts.display,
                fontSize: 40,
                fontWeight: 700,
                color: theme.colors.text,
              }}
            >
              AI Coding Engine
            </span>
          </div>
          <div
            style={{
              fontFamily: theme.fonts.body,
              fontSize: 28,
              color: theme.colors.textDim,
              lineHeight: 1.4,
            }}
          >
            Replaces manual typing—executes fast when given clear engineering direction.
          </div>
        </div>
      </Entrance>
    </SceneWrap>
  );
};
