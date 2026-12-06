import React from "react";
import { useCurrentFrame } from "remotion";
import { ShieldCheck, Database, GitBranch, Cpu, Gauge } from "lucide-react";
import { theme } from "../theme";
import { Entrance, Kicker, SceneWrap, WordReveal } from "../components/MotionPrimitives";

const layers = [
  { icon: ShieldCheck, title: "Auth, Sessions & Security", tag: "ZERO-TRUST" },
  { icon: Database, title: "State, Caching & Data Flow", tag: "CONSISTENCY" },
  { icon: GitBranch, title: "Edge Cases & Error Recovery", tag: "RESILIENCE" },
  { icon: Cpu, title: "API Contracts & Migrations", tag: "ARCHITECTURE" },
  { icon: Gauge, title: "Core Web Vitals & Scale", tag: "PRODUCTION" },
];

export const Scene2Reality: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <SceneWrap>
      <Kicker label="Developers Know" delay={2} color={theme.colors.primary} />

      <WordReveal
        text="Real apps take real architecture."
        delay={6}
        per={4}
        highlightWord="architecture."
        highlightColor={theme.colors.primary}
        style={{
          fontFamily: theme.fonts.display,
          fontSize: 82,
          fontWeight: 700,
          lineHeight: 1.06,
          letterSpacing: "-0.03em",
          color: theme.colors.text,
          marginBottom: 42,
        }}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {layers.map((item, i) => {
          const Icon = item.icon;
          const isHeroCard = i === 3;
          const floatY = Math.sin((frame + i * 14) / 28) * 3;
          return (
            <Entrance key={item.title} delay={22 + i * 6} distance={36}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "24px 28px",
                  borderRadius: 22,
                  background: isHeroCard
                    ? "rgba(124, 58, 237, 0.14)"
                    : theme.colors.surface,
                  border: `1px solid ${
                    isHeroCard ? theme.colors.primary : theme.colors.border
                  }`,
                  boxShadow: isHeroCard
                    ? `0 0 48px ${theme.colors.glow}`
                    : "0 16px 36px -16px rgba(0,0,0,0.5)",
                  transform: `translateY(${floatY}px)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                  <div
                    style={{
                      width: 54,
                      height: 54,
                      borderRadius: 14,
                      background: isHeroCard
                        ? `${theme.colors.primary}33`
                        : "rgba(255,255,255,0.06)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon
                      size={28}
                      color={
                        isHeroCard ? theme.colors.primary : theme.colors.text
                      }
                    />
                  </div>
                  <span
                    style={{
                      fontFamily: theme.fonts.body,
                      fontSize: 32,
                      fontWeight: 600,
                      color: theme.colors.text,
                    }}
                  >
                    {item.title}
                  </span>
                </div>

                <span
                  style={{
                    fontFamily: theme.fonts.mono,
                    fontSize: 19,
                    fontWeight: 700,
                    color: isHeroCard
                      ? theme.colors.primary
                      : theme.colors.textDim,
                    letterSpacing: "0.06em",
                  }}
                >
                  {item.tag}
                </span>
              </div>
            </Entrance>
          );
        })}
      </div>
    </SceneWrap>
  );
};
