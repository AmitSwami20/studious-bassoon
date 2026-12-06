# Arovia Motion Ad — Quick Reference Card

## 🎯 One-Liner
**15s vertical motion ad** for Arovia Studio (web dev agency) — dark tech aesthetic, teal/indigo/amber palette, kinetic type, 3D card flips, orbital tech badges, stat counters, CTA.

---

## 🎨 Brand Colors (Hex)
| Role | Hex | Usage |
|------|-----|-------|
| Primary | `#00D4AA` | Logo, primary CTAs, key highlights |
| Primary Dark | `#00A888` | Hover states, gradients |
| Secondary | `#6366F1` | "STUDIO" tag, section labels, tech badges |
| Accent | `#F59E0B` | Warning stats, DevOps card, warm highlights |
| Accent 2 | `#EC4899` | Design Systems card, ROI stat |
| BG Primary | `#030712` | Main background |
| BG Card | `rgba(15,23,42,0.8)` | Glassmorphism cards |
| Text Primary | `#F8FAFC` | Headlines |
| Text Secondary | `#94A3B8` | Body copy |
| Text Muted | `#64748B` | Captions, metadata |

---

## 🔤 Typography
| Role | Font | Weight | Tracking |
|------|------|--------|----------|
| Display/Logo | **Syne** | 800 | -0.02em |
| Headlines | **Space Grotesk** | 700-800 | -0.02em |
| Body | **Inter** | 400 | 0 |
| Labels/Tags | **Space Grotesk** | 500 | +0.1em (uppercase) |
| Numbers/Stats | **Syne** | 800 | -0.03em |
| Code | **JetBrains Mono** | 400-500 | 0 |

---

## ⏱️ Timeline (15s @ 60fps = 900 frames)

| Scene | Frames | Time | Key Event |
|-------|--------|------|-----------|
| **Intro** | 0–90 | 0.0–1.5s | Logo spring reveal + glow ring |
| **Hook** | 90–240 | 1.5–4.0s | Kinetic type: "We build digital products that scale" |
| **Services** | 240–480 | 4.0–8.0s | 4 cards flip in (stagger 1s) |
| **Tech Stack** | 480–660 | 8.0–11.0s | 10 badges orbit + float |
| **Proof** | 660–810 | 11.0–13.5s | 4 stats count up (stagger 0.8s) |
| **CTA** | 810–900 | 13.5–15.0s | Button pulse + final lockup |

---

## 🎵 Audio Sync (128 BPM)
| Beat | Frame | Event |
|------|-------|-------|
| 1 | 0 | Logo appears |
| 2 | 28 | "AROVIA" slam |
| 3 | 56 | "STUDIO" fade |
| 4 | 84 | Tagline |
| 5 | 112 | "We build" |
| 6 | 140 | "digital products" |
| 7 | 168 | "that scale" |
| 8 | 196 | Body text |
| 11 | 280 | Service card 1 |
| 12 | 308 | Service card 2 |
| 13 | 336 | Service card 3 |
| 14 | 364 | Service card 4 |
| 19 | 504 | Tech orbit starts |
| 25 | 672 | Stat 1 counts |
| 26 | 700 | Stat 2 counts |
| 27 | 728 | Stat 3 counts |
| 28 | 756 | Stat 4 counts |
| 32 | 840 | CTA button |
| 34 | 896 | Final lockup |

---

## 🎬 Easing Curves (Copy-Paste)

```css
/* CSS */
--ease-expo-out: cubic-bezier(0.16, 1, 0.3, 1);
--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
--ease-spring-soft: cubic-bezier(0.25, 1.2, 0.5, 1);
--ease-back-out: cubic-bezier(0.34, 1.56, 0.64, 1);
--ease-circ-out: cubic-bezier(0.08, 0.82, 0.17, 1);
--ease-elastic: cubic-bezier(0.68, -0.55, 0.265, 1.55);
```

```js
// GSAP
"expo.out"
"back.out(1.7)"
"elastic.out(1, 0.5)"
"elastic.out(1, 0.7)"
"circ.out"
```

```jsx
// Remotion/React
easeOutExpo: "cubic-bezier(0.16, 1, 0.3, 1)"
spring: "cubic-bezier(0.34, 1.56, 0.64, 1)"
springSoft: "cubic-bezier(0.25, 1.2, 0.5, 1)"
```

```javascript
// After Effects Expression
easeOutExpo = t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
easeOutBack = t => { const c1=1.70158, c3=c1+1; return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2); };
easeOutElastic = t => { const c4=2*Math.PI/3; return t===0?0:t===1?1:Math.pow(2,-10*t)*Math.sin((t*10-0.75)*c4)+1; };
```

---

## 📐 Safe Zones (1080×1920)

```
┌─────────────────────────────────────┐
│  ████ TOP SAFE ZONE (250px) ████   │  ← Username, caption
│                                     │
│         CONTENT AREA                │
│         (580px tall)                │
│                                     │
│  ████ BOTTOM SAFE ZONE (350px) ████ │  ← Caption, buttons
│  ██ SIDES (80px each) ██            │
└─────────────────────────────────────┘
```

**Keep all critical content** (logos, text, CTAs) inside the center 920×1320 area.

---

## 🚀 Render Commands

```bash
# Remotion (recommended)
cd remotion && npm run build           # MP4 H.264
cd remotion && npm run build:prores    # ProRes 422 HQ
cd remotion && npm run still           # Single frame PNG

# FFmpeg (from frames)
cd scripts && ./render-pipeline.sh all ./input_frames ./output

# Lottie
cd remotion && npx @remotion/lottie-exporter bundle.js AroviaAdLottie output/ad.lottie.json

# AE Script
# File > Scripts > Run Script File > ae-scripts/arovia-ad.jsx
```

---

## 📦 Deliverables Checklist

- [ ] `ad-reel.mp4` (1080×1920, 30fps, 8Mbps) — Instagram Reels
- [ ] `ad-shorts.mp4` (1080×1920, 60fps, 12Mbps) — YouTube Shorts
- [ ] `ad-hero.mp4` (1920×1080, 60fps, 20Mbps) — Website hero
- [ ] `ad-web.webm` (1920×1080, VP9, 5Mbps) — Web fallback
- [ ] `ad-prores.mov` (ProRes 422 HQ) — Master archive
- [ ] `ad.lottie.json` — Web/app embedding
- [ ] `ad-thumb.jpg` (1280×720) — Thumbnail
- [ ] `audio-final.wav` (48kHz/24-bit, -14 LUFS) — Master audio
- [ ] `design-tokens.json` — Design system for future work

---

## ⌨️ GSAP/HTML Keyboard Controls

| Key | Action |
|-----|--------|
| `Space` | Play/Pause |
| `0` | Intro scene |
| `1` | Hook scene |
| `2` | Services scene |
| `3` | Tech Stack scene |
| `4` | Proof scene |
| `5` | CTA scene |
| `L` | Toggle loop |
| `←/→` | 0.5x / 1.5x speed |

---

## 🔗 Key Files

```
tokens/design-tokens.json       ← Single source of truth
remotion/src/AroviaAd.tsx       ← Main Remotion component
ae-scripts/arovia-ad.jsx        ← After Effects builder
scripts/render-pipeline.sh      ← FFmpeg multi-render
src/arovia-ad-gsap.html         ← Standalone web version
assets/audio-spec.md            ← Audio brief for sound designer
```

---

## 💡 Pro Tips

1. **Change brand color globally**: Edit `tokens/design-tokens.json` → `color.brand.primary` → rebuild
2. **Add a service**: Add to `services` array in all 3 pipelines (Remotion, AE, GSAP)
3. **Faster renders**: Lower `fps` in config (30fps for social, 60fps for hero)
4. **Client preview**: Deploy `src/arovia-ad-gsap.html` to Netlify/Vercel with password
5. **Version control**: Commit Remotion folder — renders are reproducible
6. **Lottie limitations**: No 3D, no blur, no blend modes — use `AroviaAdLottie.tsx`
7. **Audio sync**: Use 128 BPM grid — all animations timed to beats