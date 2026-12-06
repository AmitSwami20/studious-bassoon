import React from "react";
import { useCurrentFrame } from "remotion";
import { BrainCircuit, Code2 } from "lucide-react";
import { theme } from "../theme";
import { Entrance, Kicker, SceneWrap, WordReveal } from "../components/MotionPrimitives";

export const Scene5Payoff: React.FC = () => {
  const frame = useCurrentFrame();
  const breathe = 1 + Math.sin(frame / 20) * 0.014;

  return (
    <SceneWrap>
      <Kicker label="The Truth" delay={2} color={theme.colors.primary} />

      <WordReveal
        text="AI writes code. Developers build systems."
        delay={6}
        per={4}
        highlightWord="systems."
        highlightColor={theme.colors.primary}
        style={{
          fontFamily: theme.fonts.display,
          fontSize: 84,
          fontWeight: 700,
          lineHeight: 1.05,
          letterSpacing: "-0.03em",
          color: theme.colors.text,
          marginBottom: 46,
        }}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <Entrance delay={24} distance={40}>
          <div
            style={{
              padding: "34px 32px",
              borderRadius: 26,
              background: "rgba(124, 58, 237, 0.14)",
              border: `2px solid ${theme.colors.primary}`,
              boxShadow: `0 0 56px ${theme.colors.glow}`,
              transform: `scale(${breathe})`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 12 }}>
              <BrainCircuit size={36} color={theme.colors.primary} />
              <span
                style={{
                  fontFamily: theme.fonts.display,
                  fontSize: 38,
                  fontWeight: 700,
                  color: theme.colors.text,
                }}
              >
                Developer = Knowledge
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
              Knows WHAT to build, WHY it scales, and HOW the pieces fit.
            </div>
          </div>
        </Entrance>

        <Entrance delay={40} distance={40}>
          <div
            style={{
              padding: "34px 32px",
              borderRadius: 26,
              background: theme.colors.surface,
              border: `1px solid ${theme.colors.border}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 12 }}>
              <Code2 size={36} color={theme.colors.accent} />
              <span
                style={{
                  fontFamily: theme.fonts.display,
                  fontSize: 38,
                  fontWeight: 700,
                  color: theme.colors.text,
                }}
              >
                AI = Execution Skill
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
              Writes syntax at 100x speed—but cannot think through the product alone.
            </div>
          </div>
        </Entrance>
      </div>
    </SceneWrap>
  );
};
