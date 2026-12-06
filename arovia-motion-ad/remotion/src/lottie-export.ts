/**
 * Lottie/Bodymovin Export Configuration for Arovia Studio Ad
 *
 * This file configures the export of Remotion compositions to Lottie JSON format
 * for web/app embedding via lottie-web, LottieFiles, or native mobile SDKs.
 *
 * Note: Lottie has limitations - no 3D, no complex shaders, no blend modes beyond
 * normal/multiply/screen. We create a simplified "Lottie-friendly" version of the ad.
 */

import { registerRoot, compose } from "remotion";
import { LottieExporter } from "@remotion/lottie-exporter";
import React from "react";
import { AroviaAdLottie } from "./AroviaAdLottie";

// ==================== LOTTIE-COMPATIBLE COMPOSITION ====================
// Simplified version without 3D, complex effects, or unsupported features

const LOTTIE_CONFIG = {
  width: 1080,
  height: 1920,
  fps: 30,
  duration: 15, // seconds
  totalFrames: 450,
};

// Register the Lottie composition
registerRoot(() => (
  <compose.Composition
    id="AroviaAdLottie"
    component={AroviaAdLottie}
    width={LOTTIE_CONFIG.width}
    height={LOTTIE_CONFIG.height}
    fps={LOTTIE_CONFIG.fps}
    durationInFrames={LOTTIE_CONFIG.totalFrames}
  />
));

// ==================== EXPORT SCRIPT ====================
/*
To export to Lottie JSON, run:

npx remotion bundle --output=bundle.js
npx @remotion/lottie-exporter bundle.js AroviaAdLottie output/arovia-lottie.json --frames=450 --width=1080 --height=1920 --fps=30

Or use the programmatic API below:
*/

async function exportLottie() {
  const exporter = new LottieExporter({
    compositionId: "AroviaAdLottie",
    serveUrl: await bundle({
      entryPoint: "./src/index.ts",
      webpackOverride: (config) => config,
    }),
    outputFile: "./output/arovia-studio-ad.lottie.json",
    frames: LOTTIE_CONFIG.totalFrames,
    width: LOTTIE_CONFIG.width,
    height: LOTTIE_CONFIG.height,
    fps: LOTTIE_CONFIG.fps,
    // Lottie-specific options
    includeMarkers: true,
    disableOptimizations: false,
    // Only include these features (Lottie subset)
    supportedFeatures: {
      shapes: true,
      solids: true,
      texts: true,
      images: true,
      masks: true,
      mattes: true,
      trimPaths: true,
      repeater: true,
      mergePaths: true,
      // Unsupported: 3D, cameras, lights, blend modes (except normal/multiply/screen),
      // effects, expressions (limited), time remapping
    },
  });

  await exporter.export();
  console.log("Lottie export complete!");
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  exportLottie().catch(console.error);
}

export { LOTTIE_CONFIG, exportLottie };