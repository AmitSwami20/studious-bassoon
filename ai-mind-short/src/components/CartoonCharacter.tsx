import React from "react";
import { theme } from "../theme";

interface CartoonCharacterProps {
  outfit?: "pajamas" | "hoodie" | "ai_bot";
  pose?: "waking" | "shocked" | "shrug" | "scared" | "typing" | "thinking" | "puppet" | "idle";
  expression?: "neutral" | "happy" | "shocked" | "scared" | "thinking" | "yawn" | "worried";
  size?: number;
  glowColor?: string;
}

export const CartoonCharacter: React.FC<CartoonCharacterProps> = ({
  outfit = "pajamas",
  pose = "idle",
  expression = "neutral",
  size = 400,
  glowColor = theme.colors.cyan,
}) => {
  // Outfit styling configuration
  let shirtFill = "#38BDF8"; // blue PJ stripe top
  let secondaryFill = "#0284C7";
  let pantsFill = "#0F172A";

  if (outfit === "hoodie") {
    shirtFill = "#F43F5E"; // warm coral/red hoodie
    secondaryFill = "#E11D48";
    pantsFill = "#1E293B";
  } else if (outfit === "ai_bot") {
    shirtFill = "#06B6D4"; // metallic cyan AI bot
    secondaryFill = "#0891B2";
    pantsFill = "#0F172A";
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
          filter: `drop-shadow(0 10px 25px ${glowColor}60)`,
        }}
      >
        {/* Soft background glow shadow */}
        <ellipse cx="200" cy="370" rx="90" ry="15" fill={theme.colors.ink} opacity="0.3" />

        {/* Legs / Shoes */}
        {(pose === "waking" || pose === "idle" || pose === "puppet") && (
          <>
            {/* Left Leg */}
            <path
              d="M 170 270 L 160 350 L 140 355"
              fill="none"
              stroke={theme.colors.ink}
              strokeWidth="28"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 170 270 L 160 350 L 140 355"
              fill="none"
              stroke={pantsFill}
              strokeWidth="18"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Right Leg */}
            <path
              d="M 230 270 L 240 350 L 260 355"
              fill="none"
              stroke={theme.colors.ink}
              strokeWidth="28"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 230 270 L 240 350 L 260 355"
              fill="none"
              stroke={pantsFill}
              strokeWidth="18"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}

        {pose === "shocked" && (
          <>
            <path d="M 165 270 L 140 340" fill="none" stroke={theme.colors.ink} strokeWidth="26" strokeLinecap="round" />
            <path d="M 165 270 L 140 340" fill="none" stroke={pantsFill} strokeWidth="16" strokeLinecap="round" />
            <path d="M 235 270 L 260 340" fill="none" stroke={theme.colors.ink} strokeWidth="26" strokeLinecap="round" />
            <path d="M 235 270 L 260 340" fill="none" stroke={pantsFill} strokeWidth="16" strokeLinecap="round" />
          </>
        )}

        {pose === "shrug" && (
          <>
            <path d="M 170 270 L 165 350" fill="none" stroke={theme.colors.ink} strokeWidth="26" strokeLinecap="round" />
            <path d="M 170 270 L 165 350" fill="none" stroke={pantsFill} strokeWidth="16" strokeLinecap="round" />
            <path d="M 230 270 L 235 350" fill="none" stroke={theme.colors.ink} strokeWidth="26" strokeLinecap="round" />
            <path d="M 230 270 L 235 350" fill="none" stroke={pantsFill} strokeWidth="16" strokeLinecap="round" />
          </>
        )}

        {pose === "scared" && (
          <>
            <path d="M 180 270 L 190 350" fill="none" stroke={theme.colors.ink} strokeWidth="26" strokeLinecap="round" />
            <path d="M 180 270 L 190 350" fill="none" stroke={pantsFill} strokeWidth="16" strokeLinecap="round" />
            <path d="M 220 270 L 210 350" fill="none" stroke={theme.colors.ink} strokeWidth="26" strokeLinecap="round" />
            <path d="M 220 270 L 210 350" fill="none" stroke={pantsFill} strokeWidth="16" strokeLinecap="round" />
          </>
        )}

        {pose === "typing" && (
          <>
            <path d="M 170 270 L 140 330 L 120 330" fill="none" stroke={theme.colors.ink} strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 230 270 L 260 330 L 280 330" fill="none" stroke={theme.colors.ink} strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}

        {pose === "thinking" && (
          <>
            <path d="M 170 270 L 160 350" fill="none" stroke={theme.colors.ink} strokeWidth="26" strokeLinecap="round" />
            <path d="M 230 270 L 240 350" fill="none" stroke={theme.colors.ink} strokeWidth="26" strokeLinecap="round" />
          </>
        )}

        {/* Torso / Outfit */}
        <g>
          {/* Collar / Hoodie Details */}
          {outfit === "pajamas" && (
            <>
              <path
                d="M 140 170 Q 200 150 260 170 L 275 280 Q 200 300 125 280 Z"
                fill={shirtFill}
                stroke={theme.colors.ink}
                strokeWidth="6"
                strokeLinejoin="round"
              />
              {/* PJ Striping Lines */}
              <path d="M 160 190 L 150 260" stroke={secondaryFill} strokeWidth="4" strokeLinecap="round" />
              <path d="M 185 185 L 180 270" stroke={secondaryFill} strokeWidth="4" strokeLinecap="round" />
              <path d="M 215 185 L 220 270" stroke={secondaryFill} strokeWidth="4" strokeLinecap="round" />
              <path d="M 240 190 L 250 260" stroke={secondaryFill} strokeWidth="4" strokeLinecap="round" />
              {/* Collar white triangle */}
              <path d="M 185 170 L 200 200 L 215 170 Z" fill={theme.colors.white} stroke={theme.colors.ink} strokeWidth="4" />
            </>
          )}

          {outfit === "hoodie" && (
            <>
              <path
                d="M 135 165 Q 200 145 265 165 L 280 285 Q 200 305 120 285 Z"
                fill={shirtFill}
                stroke={theme.colors.ink}
                strokeWidth="6"
                strokeLinejoin="round"
              />
              {/* Hoodie pocket */}
              <path d="M 160 230 Q 200 220 240 230 L 250 275 Q 200 285 150 275 Z" fill={secondaryFill} stroke={theme.colors.ink} strokeWidth="4" />
              {/* Drawstrings */}
              <path d="M 185 170 L 185 210" stroke={theme.colors.white} strokeWidth="4" strokeLinecap="round" />
              <path d="M 215 170 L 215 210" stroke={theme.colors.white} strokeWidth="4" strokeLinecap="round" />
              {/* Hood shape behind head */}
              <path d="M 155 140 Q 200 110 245 140 Z" fill={secondaryFill} stroke={theme.colors.ink} strokeWidth="6" />
            </>
          )}

          {outfit === "ai_bot" && (
            <>
              <path
                d="M 135 165 Q 200 150 265 165 L 280 285 Q 200 305 120 285 Z"
                fill={shirtFill}
                stroke={theme.colors.ink}
                strokeWidth="6"
                strokeLinejoin="round"
              />
              {/* Glowing chest core */}
              <circle cx="200" cy="225" r="22" fill={theme.colors.ink} stroke={theme.colors.white} strokeWidth="4" />
              <circle cx="200" cy="225" r="12" fill={theme.colors.cyan} style={{ filter: `drop-shadow(0 0 10px ${theme.colors.cyan})` }} />
              {/* Circuit lines */}
              <path d="M 175 225 L 150 225" stroke={theme.colors.white} strokeWidth="3" strokeLinecap="round" />
              <path d="M 225 225 L 250 225" stroke={theme.colors.white} strokeWidth="3" strokeLinecap="round" />
            </>
          )}
        </g>

        {/* Arms */}
        {pose === "waking" && (
          <>
            <path d="M 140 180 Q 90 120 100 90" fill="none" stroke={theme.colors.ink} strokeWidth="24" strokeLinecap="round" />
            <path d="M 140 180 Q 90 120 100 90" fill="none" stroke={shirtFill} strokeWidth="14" strokeLinecap="round" />
            <path d="M 260 180 Q 310 120 300 90" fill="none" stroke={theme.colors.ink} strokeWidth="24" strokeLinecap="round" />
            <path d="M 260 180 Q 310 120 300 90" fill="none" stroke={shirtFill} strokeWidth="14" strokeLinecap="round" />
          </>
        )}

        {pose === "shocked" && (
          <>
            <path d="M 140 180 Q 110 150 115 130" fill="none" stroke={theme.colors.ink} strokeWidth="24" strokeLinecap="round" />
            <path d="M 140 180 Q 110 150 115 130" fill="none" stroke={shirtFill} strokeWidth="14" strokeLinecap="round" />
            <path d="M 260 180 Q 290 150 285 130" fill="none" stroke={theme.colors.ink} strokeWidth="24" strokeLinecap="round" />
            <path d="M 260 180 Q 290 150 285 130" fill="none" stroke={shirtFill} strokeWidth="14" strokeLinecap="round" />
          </>
        )}

        {pose === "shrug" && (
          <>
            <path d="M 140 180 Q 100 190 90 160" fill="none" stroke={theme.colors.ink} strokeWidth="24" strokeLinecap="round" />
            <path d="M 140 180 Q 100 190 90 160" fill="none" stroke={shirtFill} strokeWidth="14" strokeLinecap="round" />
            <path d="M 260 180 Q 300 190 310 160" fill="none" stroke={theme.colors.ink} strokeWidth="24" strokeLinecap="round" />
            <path d="M 260 180 Q 300 190 310 160" fill="none" stroke={shirtFill} strokeWidth="14" strokeLinecap="round" />
          </>
        )}

        {pose === "scared" && (
          <>
            <path d="M 140 190 Q 180 220 200 210" fill="none" stroke={theme.colors.ink} strokeWidth="24" strokeLinecap="round" />
            <path d="M 260 190 Q 220 220 200 210" fill="none" stroke={theme.colors.ink} strokeWidth="24" strokeLinecap="round" />
          </>
        )}

        {pose === "typing" && (
          <>
            <path d="M 140 190 L 170 250 L 190 240" fill="none" stroke={theme.colors.ink} strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 260 190 L 230 250 L 210 240" fill="none" stroke={theme.colors.ink} strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}

        {pose === "thinking" && (
          <>
            <path d="M 140 190 Q 170 170 185 200" fill="none" stroke={theme.colors.ink} strokeWidth="24" strokeLinecap="round" />
            <path d="M 260 190 L 275 250" fill="none" stroke={theme.colors.ink} strokeWidth="24" strokeLinecap="round" />
          </>
        )}

        {(pose === "puppet" || pose === "idle") && (
          <>
            <path d="M 140 180 Q 115 230 120 260" fill="none" stroke={theme.colors.ink} strokeWidth="24" strokeLinecap="round" />
            <path d="M 140 180 Q 115 230 120 260" fill="none" stroke={shirtFill} strokeWidth="14" strokeLinecap="round" />
            <path d="M 260 180 Q 285 230 280 260" fill="none" stroke={theme.colors.ink} strokeWidth="24" strokeLinecap="round" />
            <path d="M 260 180 Q 285 230 280 260" fill="none" stroke={shirtFill} strokeWidth="14" strokeLinecap="round" />
          </>
        )}

        {/* Neck */}
        <rect x="185" y="145" width="30" height="30" rx="10" fill="#FDBA74" stroke={theme.colors.ink} strokeWidth="5" />

        {/* Head */}
        <circle
          cx="200"
          cy="105"
          r="62"
          fill="#FED7AA"
          stroke={theme.colors.ink}
          strokeWidth="6"
        />

        {/* Ears */}
        <circle cx="138" cy="105" r="12" fill="#FED7AA" stroke={theme.colors.ink} strokeWidth="5" />
        <circle cx="262" cy="105" r="12" fill="#FED7AA" stroke={theme.colors.ink} strokeWidth="5" />

        {/* Hair / Hat / Visor */}
        {outfit === "pajamas" && (
          <path
            d="M 142 95 Q 170 40 200 45 Q 230 40 258 95 Q 260 70 200 55 Q 140 70 142 95 Z"
            fill={theme.colors.ink}
            stroke={theme.colors.ink}
            strokeWidth="4"
          />
        )}
        {outfit === "hoodie" && (
          <path
            d="M 140 100 Q 170 40 200 45 Q 230 40 260 100 Q 265 70 200 50 Q 135 70 140 100 Z"
            fill="#334155"
            stroke={theme.colors.ink}
            strokeWidth="5"
          />
        )}
        {outfit === "ai_bot" && (
          <>
            <path
              d="M 145 90 Q 200 45 255 90 Z"
              fill={theme.colors.cyan}
              stroke={theme.colors.ink}
              strokeWidth="5"
            />
            {/* Antenna */}
            <line x1="200" y1="45" x2="200" y2="25" stroke={theme.colors.ink} strokeWidth="5" strokeLinecap="round" />
            <circle cx="200" cy="20" r="8" fill={theme.colors.crimson} stroke={theme.colors.ink} strokeWidth="4" />
          </>
        )}

        {/* Expressions */}
        {expression === "neutral" && (
          <>
            <circle cx="175" cy="100" r="7" fill={theme.colors.ink} />
            <circle cx="225" cy="100" r="7" fill={theme.colors.ink} />
            <circle cx="177" cy="98" r="2" fill={theme.colors.white} />
            <circle cx="227" cy="98" r="2" fill={theme.colors.white} />
            <path d="M 180 125 Q 200 135 220 125" fill="none" stroke={theme.colors.ink} strokeWidth="5" strokeLinecap="round" />
          </>
        )}

        {expression === "happy" && (
          <>
            <path d="M 168 102 Q 175 92 182 102" fill="none" stroke={theme.colors.ink} strokeWidth="5" strokeLinecap="round" />
            <path d="M 218 102 Q 225 92 232 102" fill="none" stroke={theme.colors.ink} strokeWidth="5" strokeLinecap="round" />
            <path d="M 175 120 Q 200 145 225 120" fill="none" stroke={theme.colors.ink} strokeWidth="5" strokeLinecap="round" />
          </>
        )}

        {expression === "shocked" && (
          <>
            <circle cx="175" cy="98" r="11" fill={theme.colors.white} stroke={theme.colors.ink} strokeWidth="4" />
            <circle cx="175" cy="98" r="4" fill={theme.colors.ink} />
            <circle cx="225" cy="98" r="11" fill={theme.colors.white} stroke={theme.colors.ink} strokeWidth="4" />
            <circle cx="225" cy="98" r="4" fill={theme.colors.ink} />
            <ellipse cx="200" cy="132" rx="10" ry="14" fill={theme.colors.crimson} stroke={theme.colors.ink} strokeWidth="4" />
          </>
        )}

        {expression === "scared" && (
          <>
            <line x1="162" y1="90" x2="188" y2="98" stroke={theme.colors.ink} strokeWidth="5" strokeLinecap="round" />
            <line x1="238" y1="90" x2="212" y2="98" stroke={theme.colors.ink} strokeWidth="5" strokeLinecap="round" />
            <circle cx="175" cy="105" r="8" fill={theme.colors.white} stroke={theme.colors.ink} strokeWidth="4" />
            <circle cx="175" cy="105" r="3" fill={theme.colors.ink} />
            <circle cx="225" cy="105" r="8" fill={theme.colors.white} stroke={theme.colors.ink} strokeWidth="4" />
            <circle cx="225" cy="105" r="3" fill={theme.colors.ink} />
            <path d="M 180 132 Q 200 120 220 132" fill="none" stroke={theme.colors.ink} strokeWidth="5" strokeLinecap="round" />
          </>
        )}

        {expression === "thinking" && (
          <>
            <path d="M 165 92 L 185 96" stroke={theme.colors.ink} strokeWidth="5" strokeLinecap="round" />
            <circle cx="175" cy="102" r="7" fill={theme.colors.ink} />
            <circle cx="225" cy="102" r="7" fill={theme.colors.ink} />
            <line x1="185" y1="128" x2="215" y2="128" stroke={theme.colors.ink} strokeWidth="5" strokeLinecap="round" />
          </>
        )}

        {expression === "yawn" && (
          <>
            <circle cx="175" cy="98" r="6" fill={theme.colors.ink} />
            <circle cx="225" cy="98" r="6" fill={theme.colors.ink} />
            <ellipse cx="200" cy="130" rx="14" ry="18" fill={theme.colors.ink} />
            <ellipse cx="200" cy="130" rx="10" ry="13" fill={theme.colors.crimson} />
          </>
        )}
      </svg>
    </div>
  );
};
