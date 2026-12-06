import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Sparkles, X } from "lucide-react";
import { theme } from "../theme";
import { Entrance, Kicker, SceneWrap, WordReveal } from "../components/MotionPrimitives";

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const promptText = '"Build me a full website in 1 click"';
  const charsShown = Math.floor(
    interpolate(frame, [10, 44], [0, promptText.length], {
      easing: theme.ease.out,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  const strikeFrame = 56;
  const strikeP = spring({
    frame: Math.max(0, frame - strikeFrame),
    fps,
    config: theme.spring.bouncy,
  });
  const showStrike = frame >= strikeFrame;

  const breathe = 1 + Math.sin(frame / 22) * 0.012;

  return (
    <SceneWrap>
      <Kicker label="Social Media Says" delay={2} color={theme.colors.accent} />

      <WordReveal
        text="One prompt. Website ready?"
        delay={6}
        per={4}
        highlightWord="ready?"
        highlightColor={theme.colors.accent}
        style={{
          fontFamily: theme.fonts.display,
          fontSize: 94,
          fontWeight: 700,
          lineHeight: 1.04,
          letterSpacing: "-0.03em",
          color: theme.colors.text,
          marginBottom: 48,
        }}
      />

      {/* Prompt mockup card */}
      <Entrance delay={14} distance={50}>
        <div
          style={{
            position: "relative",
            background: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
            borderRadius: 28,
            padding: "36px 34px",
            boxShadow: "0 30px 70px -20px rgba(0,0,0,0.65)",
            transform: `scale(${breathe})`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 20,
            }}
          >
            <Sparkles size={26} color={theme.colors.accent} />
            <span
              style={{
                fontFamily: theme.fonts.mono,
                fontSize: 22,
                color: theme.colors.textDim,
              }}
            >
              AI_PROMPT.TXT
            </span>
          </div>

          <div
            style={{
              fontFamily: theme.fonts.mono,
              fontSize: 34,
              lineHeight: 1.4,
              color: theme.colors.text,
              minHeight: 100,
            }}
          >
            {promptText.slice(0, charsShown)}
            <span
              style={{
                display: "inline-block",
                width: 4,
                height: 36,
                background: theme.colors.accent,
                marginLeft: 6,
                verticalAlign: "middle",
                opacity: frame % 16 < 9 ? 1 : 0.15,
              }}
            />
          </div>

          {/* Strike-through Reality Check Stamp */}
          {showStrike && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "rgba(10, 10, 15, 0.72)",
                borderRadius: 28,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                opacity: strikeP,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "18px 34px",
                  borderRadius: 18,
                  background: theme.colors.bgAlt,
                  border: `2px solid ${theme.colors.primary}`,
                  boxShadow: `0 0 60px ${theme.colors.glow}`,
                  transform: `scale(${interpolate(strikeP, [0, 1], [1.35, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })}) rotate(-3deg)`,
                }}
              >
                <X size={38} color={theme.colors.primary} strokeWidth={3} />
                <span
                  style={{
                    fontFamily: theme.fonts.display,
                    fontSize: 44,
                    fontWeight: 700,
                    color: theme.colors.text,
                    letterSpacing: "-0.02em",
                  }}
                >
                  NOT THAT EASY.
                </span>
              </div>
            </div>
          )}
        </div>
      </Entrance>
    </SceneWrap>
  );
};
