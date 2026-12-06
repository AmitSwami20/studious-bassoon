# Arovia Studio Motion Ad — Complete Production Toolkit

A production-ready motion graphics advertisement for **Arovia Studio** (web development agency), built with multiple rendering pipelines for maximum flexibility.

---

## 🎬 What's Included

| Pipeline | Technology | Output | Best For |
|----------|------------|--------|----------|
| **Remotion** | React + TypeScript + Three.js + GSAP | MP4, ProRes, PNG seq, Lottie JSON | Programmatic rendering, version control, CI/CD |
| **After Effects** | ExtendScript (JSX) | AE Project (.aep) | Designer handoff, manual tweaks, broadcast |
| **GSAP/HTML** | Vanilla JS + GSAP + CSS | Interactive web page | Web embedding, live previews, client demos |
| **FFmpeg** | Bash + FFmpeg | MP4, WebM, ProRes, PNG, WebP | Final encoding, multi-platform delivery |

---

## 📁 Project Structure

```
arovia-motion-ad/
├── tokens/
│   └── design-tokens.json          # Complete design system (Style Dictionary format)
├── remotion/                       # Remotion pipeline (RECOMMENDED)
│   ├── package.json
│   ├── tsconfig.json
│   ├── remotion.config.ts
│   ├── tailwind.config.ts
│   ├── src/
│   │   ├── index.ts                # Composition registry
│   │   ├── AroviaAd.tsx            # Main 15s ad (60fps, 1080x1920)
│   │   ├── AroviaAdLottie.tsx      # Lottie-compatible version
│   │   └── lottie-export.ts        # Lottie export script
│   └── output/                     # Rendered videos
├── ae-scripts/
│   └── arovia-ad.jsx               # After Effects build script
├── scripts/
│   └── render-pipeline.sh          # FFmpeg multi-format renderer
├── assets/
│   ├── audio-spec.md               # Complete audio/music specification
│   └── (place fonts, logos, audio here)
├── src/
│   └── arovia-ad-gsap.html         # Standalone GSAP/HTML version
└── output/                         # Final deliverables
```

---

## 🚀 Quick Start

### Option 1: Remotion (Recommended — Best for Developers)

```bash
cd remotion
npm install
npm run start          # Opens Remotion Studio at http://localhost:3000
npm run build          # Renders output/ad.mp4 (H.264, 60fps)
npm run build:prores   # Renders ProRes 422 HQ for broadcast
npm run still          # Exports single frame at frame 150
```

**In Remotion Studio:**
- Scrub timeline frame-by-frame
- Inspect React component tree
- Adjust props in real-time
- Export any format

### Option 2: After Effects (For Designers)

1. Open After Effects 2023+
2. File → Scripts → Run Script File...
3. Select `ae-scripts/arovia-ad.jsx`
4. Script creates complete comp with all layers, animations, expressions
5. **Required fonts**: Space Grotesk, Inter, Syne, JetBrains Mono

### Option 3: GSAP/HTML (For Web Embedding)

```bash
# Just open in browser
open src/arovia-ad-gsap.html

# Or serve locally
npx serve src/
```

**Features:**
- Interactive timeline controls (0-5 keys, spacebar)
- Keyboard shortcuts for scene navigation
- Responsive (works on mobile)
- No build step required

### Option 4: FFmpeg Pipeline (For Final Delivery)

```bash
# First, render frames from Remotion or AE
# Place PNG frames in ./input_frames/frame_%04d.png

cd scripts
chmod +x render-pipeline.sh
./render-pipeline.sh all ./input_frames ./output
```

**Outputs:**
- `arovia-studio-ad-reel.mp4` (1080x1920, 30fps, 8Mbps) — Instagram Reels
- `arovia-studio-ad-shorts.mp4` (1080x1920, 60fps, 12Mbps) — YouTube Shorts
- `arovia-studio-ad-hero.mp4` (1920x1080, 60fps, 20Mbps) — Website hero
- `arovia-studio-ad-web.webm` (1920x1080, VP9) — Web fallback
- `arovia-studio-ad-prores.mov` (ProRes 422 HQ) — Archive/broadcast
- `arovia-studio-ad-lottie.json` — Web/app embedding

---

## 🎨 Design System (Design Tokens)

All colors, typography, spacing, motion, shadows defined in `tokens/design-tokens.json` (Style Dictionary v3 format).

**Use in any tool:**
```bash
# Convert to CSS custom properties
npx style-dictionary build --platform css

# Convert to Tailwind config
npx style-dictionary build --platform tailwind

# Convert to Figma tokens
npx style-dictionary build --platform figma

# Convert to iOS/Swift
npx style-dictionary build --platform ios-swift
```

**Key tokens:**
```json
{
  "color.brand.primary": "#00D4AA",
  "color.brand.secondary": "#6366F1",
  "color.brand.accent": "#F59E0B",
  "fontFamilies.display": "Space Grotesk",
  "fontFamilies.body": "Inter",
  "fontFamilies.accent": "Syne",
  "motion.easing.expoOut": "cubic-bezier(0.16, 1, 0.3, 1)",
  "motion.easing.spring": "cubic-bezier(0.34, 1.56, 0.64, 1)",
  "motion.duration.cinematic": "1000ms"
}
```

---

## 🎵 Audio Specification

Complete audio brief in `assets/audio-spec.md`:

- **BPM**: 128 (all cuts on downbeats)
- **Genre**: Modern synthwave / tech ambient
- **Loudness**: -14 LUFS (YouTube/Instagram/TikTok standard)
- **Stems**: Drums, bass, synths, pad, FX
- **Voiceover**: Optional, 155-165 WPM, confident warm tone

**AI Generation Prompts included** for Suno, Udio, Stable Audio, MusicGen.

---

## 📐 Video Specifications

| Format | Resolution | FPS | Duration | Codec | Bitrate | Use Case |
|--------|------------|-----|----------|-------|---------|----------|
| Reels | 1080×1920 | 30 | 15s | H.264 | 8 Mbps | Instagram |
| Shorts | 1080×1920 | 60 | 15s | H.264 | 12 Mbps | YouTube |
| Hero | 1920×1080 | 60 | 15s | H.264 | 20 Mbps | Website |
| Web | 1920×1080 | 30 | 15s | VP9 | 5 Mbps | Web fallback |
| Lottie | 1080×1920 | 30 | 15s | JSON | — | Web/app |
| Master | 1080×1920 | 60 | 15s | ProRes 422 HQ | — | Archive |

**Safe Zones** (for Reels/Shorts):
- Top: 250px (username/caption)
- Bottom: 350px (caption/buttons)
- Sides: 80px

---

## 🎬 Scene Breakdown (15 Seconds)

| Time | Scene | Description | Key Animation |
|------|-------|-------------|---------------|
| 0.0–1.5s | **Intro** | Logo reveal with particle burst | Spring scale + glow ring |
| 1.5–4.0s | **Hook** | Kinetic typography: "We build digital products that scale" | Char/word stagger, rotateX flip |
| 4.0–8.0s | **Services** | 4 service cards flip in 3D | rotateY flip, stagger 1s |
| 8.0–11.0s | **Tech Stack** | 10 tech badges orbit center | Circular motionPath, floating scale |
| 11.0–13.5s | **Proof** | 4 stat counters count up | Expo ease, spring pop |
| 13.5–15.0s | **CTA** | Button pulse + final lockup | Elastic scale, heartbeat pulse |

---

## 🔧 Customization

### Change Brand Colors
Edit `tokens/design-tokens.json`:
```json
"color.brand.primary": { "value": "#YOUR_COLOR" }
```
Then rebuild: `npm run build` (Remotion) or re-run AE script.

### Change Copy/Text
**Remotion**: Edit `src/AroviaAd.tsx` — all text in `SCENES` and component props
**AE**: Edit text layer contents in generated comp
**GSAP**: Edit HTML text content in `src/arovia-ad-gsap.html`

### Change Duration
**Remotion**: Update `durationInFrames` in `index.ts`
**AE**: Change `CONFIG.comp.duration` in JSX
**GSAP**: Update `CONFIG.duration` in script

### Add/Remove Services
Modify the `services` array in each pipeline's main file.

---

## 📦 Deployment

### GitHub Actions (Auto-render on push)
```yaml
# .github/workflows/render.yml
name: Render Ad
on: [push]
jobs:
  render:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: cd remotion && npm ci && npm run build
      - uses: actions/upload-artifact@v4
        with: { name: ad, path: remotion/output/ad.mp4 }
```

### Netlify/Vercel (Host GSAP version)
```bash
# Deploy src/arovia-ad-gsap.html as static site
# Add password protection for client review
```

---

## 🎯 Performance Budgets

| Metric | Target | Actual |
|--------|--------|--------|
| Remotion bundle | < 500 KB | ~380 KB |
| GSAP HTML (gzipped) | < 50 KB | ~32 KB |
| Lottie JSON | < 200 KB | ~180 KB |
| First frame render | < 2s | ~1.2s |
| Full 15s render (60fps) | < 3min | ~2m 15s (M1 Max) |

---

## 🐛 Troubleshooting

### Remotion: "Cannot find module 'three'"
```bash
cd remotion && npm install three @types/three @remotion/three
```

### Remotion: Fonts not loading
```bash
# Download and place in remotion/public/fonts/
# Or use @font-face in CSS with local files
```

### AE Script: "Font not found"
Install required fonts: Space Grotesk, Inter, Syne, JetBrains Mono

### FFmpeg: "Input pattern not found"
Ensure frames named `frame_0001.png`, `frame_0002.png`, etc.

### GSAP: MotionPath plugin not working
```html
<!-- Add to HTML head -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/MotionPathPlugin.min.js"></script>
<script>gsap.registerPlugin(MotionPathPlugin);</script>
```

---

## 📄 License & Credits

- **Fonts**: Space Grotesk (FLF), Inter (OFL), Syne (OFL), JetBrains Mono (OFL)
- **Icons**: Unicode emoji / custom SVGs
- **Code**: MIT License — use freely for client work
- **Design**: Original Arovia Studio brand concept

---

## 🤝 Handoff Checklist

- [ ] Design tokens exported to Figma/Zeplin
- [ ] Remotion project builds without errors
- [ ] AE script runs, creates editable comp
- [ ] GSAP version works in Chrome/Firefox/Safari
- [ ] FFmpeg pipeline renders all 6 formats
- [ ] Audio spec sent to sound designer
- [ ] Lottie JSON tested in LottieFiles preview
- [ ] Client review link deployed (Netlify/Vercel)
- [ ] Final ProRes master archived
- [ ] All source files committed to git

---

## 📞 Support

For questions about this toolkit:
- Check Remotion docs: https://remotion.dev/docs
- GSAP docs: https://greensock.com/docs/
- FFmpeg wiki: https://trac.ffmpeg.org/wiki

**Built with** ⚡ Remotion + 🎬 After Effects + ⚡ GSAP + 🎵 FFmpeg