import { Easing } from "remotion";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadJetBrainsMono } from "@remotion/google-fonts/JetBrainsMono";

const spaceGrotesk = loadSpaceGrotesk("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});
const inter = loadInter("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});
const jetBrainsMono = loadJetBrainsMono("normal", {
  weights: ["500", "700"],
  subsets: ["latin"],
});

export const theme = {
  colors: {
    bg: "#0A0A0F",
    bgAlt: "#12121A",
    surface: "rgba(24, 24, 36, 0.78)",
    border: "rgba(255, 255, 255, 0.10)",
    primary: "#7C3AED", // Hero color: max ONE glowing/hero element per frame
    accent: "#22D3EE",
    danger: "#EF4444",
    success: "#10B981",
    text: "#F4F4F5",
    textDim: "#A1A1AA",
    glow: "rgba(124, 58, 237, 0.45)",
  },
  fonts: {
    display: spaceGrotesk.fontFamily,
    body: inter.fontFamily,
    mono: jetBrainsMono.fontFamily,
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 11, stiffness: 170, mass: 0.7 },
  },
  safeZone: {
    paddingX: 72,
    paddingTop: 220,
    paddingBottom: 260,
  },
} as const;
