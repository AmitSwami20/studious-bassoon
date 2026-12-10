import React from "react";
import { theme } from "../theme";

interface StickCharacterProps {
  outfit?: "pajamas" | "hoodie" | "ai";
  pose?: "waking" | "shocked" | "shrug" | "scared" | "typing" | "thinking" | "puppet" | "idle";
  expression?: "neutral" | "happy" | "shocked" | "scared" | "thinking";
  size?: number;
  glowColor?: string;
}

export const StickCharacter: React.FC<StickCharacterProps> = ({
  outfit = "pajamas",
  pose = "idle",
  expression = "neutral",
  size = 400,
  glowColor = theme.colors.cyan,
}) => {
  // Determine outfit colors
  let shirtColor = theme.colors.slate;
  let accentColor = theme.colors.cyan;
  if (outfit === "hoodie") {
    shirtColor = "#1E293B";
    accentColor = theme.colors.cyan;
  } else if (outfit === "ai") {
    shirtColor = "#0F172A";
    accentColor = theme.colors.crimson;
  }

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <svg
        viewBox="0 0 400 400"
        style={{
          width: "100%",
          height: "100%",
          filter: `drop-shadow(0 0 20px ${glowColor}40)`,
        }}
      >
        {/* Glow halo behind head */}
        <circle cx="200" cy="110" r="65" fill={glowColor} opacity="0.15" filter="blur(15px)" />

        {/* Body / Torso */}
        {outfit === "pajamas" && (
          <path
            d="M 160 180 Q 200 170 240 180 L 250 280 L 150 280 Z"
            fill={shirtColor}
            stroke={theme.colors.white}
            strokeWidth="4"
            strokeLinejoin="round"
          />
        )}
        {outfit === "hoodie" && (
          <path
            d="M 150 170 Q 200 160 250 170 L 260 290 Q 200 305 140 290 Z"
            fill={shirtColor}
            stroke={accentColor}
            strokeWidth="5"
            strokeLinejoin="round"
          />
        )}
        {outfit === "ai" && (
          <path
            d="M 155 175 Q 200 165 245 175 L 255 285 L 145 285 Z"
            fill="#0F172A"
            stroke={theme.colors.crimson}
            strokeWidth="5"
            strokeLinejoin="round"
          />
        )}

        {/* Limbs based on pose */}
        {pose === "waking" && (
          <>
            {/* Arms stretching up */}
            <path d="M 160 200 L 110 130" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
            <path d="M 240 200 L 290 130" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
            {/* Legs */}
            <path d="M 175 280 L 160 360" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
            <path d="M 225 280 L 240 360" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
          </>
        )}

        {pose === "shocked" && (
          <>
            {/* Arms up holding head / sides */}
            <path d="M 160 200 L 120 170" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
            <path d="M 240 200 L 280 170" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
            {/* Legs braced */}
            <path d="M 175 280 L 150 360" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
            <path d="M 225 280 L 250 360" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
          </>
        )}

        {pose === "shrug" && (
          <>
            {/* Arms bent out */}
            <path d="M 160 190 L 120 220 L 100 200" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" fill="none" />
            <path d="M 240 190 L 280 220 L 300 200" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" fill="none" />
            {/* Legs */}
            <path d="M 175 280 L 175 360" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
            <path d="M 225 280 L 225 360" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
          </>
        )}

        {pose === "scared" && (
          <>
            {/* Arms crossed on chest */}
            <path d="M 160 210 L 230 240" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
            <path d="M 240 210 L 170 240" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
            {/* Legs shivering close */}
            <path d="M 185 280 L 190 360" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
            <path d="M 215 280 L 210 360" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
          </>
        )}

        {pose === "typing" && (
          <>
            {/* Arms down typing */}
            <path d="M 160 200 L 180 260 L 200 250" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" fill="none" />
            <path d="M 240 200 L 220 260 L 200 250" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" fill="none" />
            {/* Legs sitting */}
            <path d="M 175 280 L 150 350 L 130 350" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" fill="none" />
            <path d="M 225 280 L 250 350 L 270 350" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" fill="none" />
          </>
        )}

        {pose === "thinking" && (
          <>
            {/* One hand on chin */}
            <path d="M 160 200 L 200 220" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
            <path d="M 240 200 L 270 250" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
            <path d="M 175 280 L 170 360" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
            <path d="M 225 280 L 230 360" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
          </>
        )}

        {(pose === "puppet" || pose === "idle") && (
          <>
            {/* Normal arms down */}
            <path d="M 160 190 L 130 260" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
            <path d="M 240 190 L 270 260" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
            {/* Normal legs */}
            <path d="M 175 280 L 170 360" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
            <path d="M 225 280 L 230 360" stroke={theme.colors.white} strokeWidth="8" strokeLinecap="round" />
          </>
        )}

        {/* Neck */}
        <line x1="200" y1="160" x2="200" y2="180" stroke={theme.colors.white} strokeWidth="10" strokeLinecap="round" />

        {/* Head */}
        <circle
          cx="200"
          cy="110"
          r="55"
          fill="#1E293B"
          stroke={theme.colors.white}
          strokeWidth="6"
        />

        {/* Face Expressions */}
        {expression === "neutral" && (
          <>
            <circle cx="180" cy="100" r="6" fill={theme.colors.cyan} />
            <circle cx="220" cy="100" r="6" fill={theme.colors.cyan} />
            <path d="M 185 125 Q 200 135 215 125" stroke={theme.colors.white} strokeWidth="4" strokeLinecap="round" fill="none" />
          </>
        )}

        {expression === "happy" && (
          <>
            <path d="M 175 105 Q 180 95 185 105" stroke={theme.colors.cyan} strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d="M 215 105 Q 220 95 225 105" stroke={theme.colors.cyan} strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d="M 180 120 Q 200 145 220 120" stroke={theme.colors.white} strokeWidth="4" strokeLinecap="round" fill="none" />
          </>
        )}

        {expression === "shocked" && (
          <>
            <circle cx="180" cy="95" r="9" fill={theme.colors.white} />
            <circle cx="180" cy="95" r="4" fill={theme.colors.midnight} />
            <circle cx="220" cy="95" r="9" fill={theme.colors.white} />
            <circle cx="220" cy="95" r="4" fill={theme.colors.midnight} />
            <ellipse cx="200" cy="130" rx="8" ry="12" fill={theme.colors.crimson} />
          </>
        )}

        {expression === "scared" && (
          <>
            {/* Angled eyebrows */}
            <path d="M 170 90 L 190 98" stroke={theme.colors.crimson} strokeWidth="4" strokeLinecap="round" />
            <path d="M 230 90 L 210 98" stroke={theme.colors.crimson} strokeWidth="4" strokeLinecap="round" />
            <circle cx="180" cy="105" r="7" fill={theme.colors.white} />
            <circle cx="180" cy="105" r="3" fill={theme.colors.midnight} />
            <circle cx="220" cy="105" r="7" fill={theme.colors.white} />
            <circle cx="220" cy="105" r="3" fill={theme.colors.midnight} />
            <path d="M 185 130 Q 200 120 215 130" stroke={theme.colors.white} strokeWidth="4" strokeLinecap="round" fill="none" />
          </>
        )}

        {expression === "thinking" && (
          <>
            <line x1="170" y1="95" x2="190" y2="98" stroke={theme.colors.cyan} strokeWidth="4" strokeLinecap="round" />
            <circle cx="180" cy="105" r="6" fill={theme.colors.cyan} />
            <circle cx="220" cy="105" r="6" fill={theme.colors.cyan} />
            <line x1="190" y1="128" x2="210" y2="128" stroke={theme.colors.white} strokeWidth="4" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
};
