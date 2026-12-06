import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { theme } from "../theme";
import { Entrance, Kicker, SceneWrap, WordReveal } from "../components/MotionPrimitives";

export const Scene4Specificity: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badP = spring({
    frame: Math.max(0, frame - 36),
    fps,
    config: { damping: 28, stiffness: 65 },
  });
  const goodP = spring({
    frame: Math.max(0, frame - 74),
    fps,
    config: { damping: 30, stiffness: 55 },
  });

  const badScore = interpolate(badP, [0, 1], [0, 34.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const goodScore = interpolate(goodP, [0, 1], [0, 99.4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneWrap>
      <Kicker label="Precision Prompting" delay={2} color={theme.colors.accent} />

      <WordReveal
        text="More specific prompt. Better output."
        delay={6}
        per={4}
        highlightWord="Better"
        highlightColor={theme.colors.primary}
        style={{
          fontFamily: theme.fonts.display,
          fontSize: 80,
          fontWeight: 700,
          lineHeight: 1.06,
          letterSpacing: "-0.03em",
          color: theme.colors.text,
          marginBottom: 42,
        }}
      />

      {/* Vague Prompt Card */}
      <Entrance delay={22} distance={36}>
        <div
          style={{
            padding: "30px 30px",
            borderRadius: 24,
            background: "rgba(239, 68, 68, 0.08)",
            border: "1px solid rgba(239, 68, 68, 0.35)",
            marginBottom: 26,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 14,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <AlertTriangle size={26} color={theme.colors.danger} />
              <span
                style={{
                  fontFamily: theme.fonts.mono,
                  fontSize: 22,
                  color: theme.colors.danger,
                  fontWeight: 700,
                }}
              >
                VAGUE PROMPT
              </span>
            </div>
            <span
              style={{
                fontFamily: theme.fonts.mono,
                fontSize: 30,
                fontWeight: 700,
                fontVariantNumeric: "tabular-nums",
                color: theme.colors.danger,
              }}
            >
              {badScore.toFixed(1)}%
            </span>
          </div>

          <div
            style={{
              fontFamily: theme.fonts.mono,
              fontSize: 26,
              color: theme.colors.textDim,
              marginBottom: 18,
            }}
          >
            &quot;Make me a checkout page&quot;
          </div>

          <div
            style={{
              height: 12,
              borderRadius: 99,
              background: "rgba(255,255,255,0.08)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${badScore}%`,
                height: "100%",
                background: theme.colors.danger,
                borderRadius: 99,
              }}
            />
          </div>
        </div>
      </Entrance>

      {/* Specific Architectural Prompt Card (Hero Glow) */}
      <Entrance delay={56} distance={42}>
        <div
          style={{
            padding: "34px 30px",
            borderRadius: 24,
            background: "rgba(124, 58, 237, 0.14)",
            border: `2px solid ${theme.colors.primary}`,
            boxShadow: `0 0 60px ${theme.colors.glow}`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 14,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <CheckCircle2 size={28} color={theme.colors.accent} />
              <span
                style={{
                  fontFamily: theme.fonts.mono,
                  fontSize: 22,
                  color: theme.colors.accent,
                  fontWeight: 700,
                }}
              >
                SENIOR SPEC
              </span>
            </div>
            <span
              style={{
                fontFamily: theme.fonts.mono,
                fontSize: 34,
                fontWeight: 700,
                fontVariantNumeric: "tabular-nums",
                color: theme.colors.text,
              }}
            >
              {goodScore.toFixed(1)}%
            </span>
          </div>

          <div
            style={{
              fontFamily: theme.fonts.mono,
              fontSize: 24,
              lineHeight: 1.45,
              color: theme.colors.text,
              marginBottom: 20,
            }}
          >
            &quot;Next.js + Stripe webhook + idempotency keys + optimistic cart + RBAC&quot;
          </div>

          <div
            style={{
              height: 14,
              borderRadius: 99,
              background: "rgba(255,255,255,0.10)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${goodScore}%`,
                height: "100%",
                background: `linear-gradient(90deg, ${theme.colors.primary}, ${theme.colors.accent})`,
                borderRadius: 99,
              }}
            />
          </div>
        </div>
      </Entrance>
    </SceneWrap>
  );
};
