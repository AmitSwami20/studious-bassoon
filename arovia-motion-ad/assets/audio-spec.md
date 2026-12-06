# Arovia Studio Motion Ad — Audio Specification

## Overview
15-second motion graphics ad for web development agency. Music-driven, rhythmic editing with voiceover option.

---

## Music Track

### Style Brief
| Parameter | Specification |
|-----------|---------------|
| **Genre** | Modern electronic / synthwave / tech ambient |
| **BPM** | **128 BPM** (exact — all cuts on beat) |
| **Time Signature** | 4/4 |
| **Key** | A minor / C major (relative) |
| **Duration** | 15s exact (1920 frames @ 60fps = 192 beats) |
| **Structure** | Intro (2 beats) → Verse (16 beats) → Chorus (16 beats) → Bridge (8 beats) → Chorus (16 beats) → Outro (4 beats) |

### Sonic Palette
- **Kick**: Deep sub, sidechained to bass, hits on 1 & 3
- **Snare/Clap**: Crisp, layered with white noise, hits on 2 & 4
- **Hi-hats**: 16th notes, open on off-beats, velocity variation
- **Bass**: Reese-style modulated saw, follows root notes
- **Lead**: Pluck synth, arpeggiated, minor pentatonic
- **Pad**: Evolving ambient, low-pass filtered, sidechained to kick
- **FX**: Risers (8-bar), downlifters, glitch stutters on transitions

### Beat Grid (128 BPM = 0.46875s per beat = 28.125 frames @ 60fps)

| Section | Beats | Frames | Time | Visual Sync |
|---------|-------|--------|------|-------------|
| **Intro** | 0–2 | 0–56 | 0.0–0.94s | Logo particle burst on beat 1 |
| **Verse** | 2–18 | 56–506 | 0.94–8.44s | "We build / digital products / that scale" — each phrase on downbeat |
| **Chorus 1** | 18–34 | 506–956 | 8.44–15.94s | Service cards flip on beats 18, 22, 26, 30 |
| **Bridge** | 34–42 | 956–1181 | 15.94–19.69s | Tech orbit accelerates, stats count up |
| **Chorus 2** | 42–58 | 1181–1631 | 19.69–27.05s | Stats emphasize, CTA button pulse |
| **Outro** | 58–62 | 1631–1744 | 27.05–29.06s | Logo lockup, final glow pulse |

> **Note**: Our comp is 15s (900 frames @ 60fps = 31.95 beats). Adjust BPM to **112.5 BPM** for exact 15s = 28.125 beats, or keep 128 BPM and truncate at 15s.

**Recommended**: Use **128 BPM**, render 15s, let audio naturally decay in last 0.5s.

### Sync Points (Frame-Accurate @ 60fps)

| Frame | Beat | Event |
|-------|------|-------|
| 0 | 1.0 | Logo mark appears (scale spring) |
| 28 | 2.0 | "AROVIA" text slam |
| 56 | 3.0 | "STUDIO" fade |
| 84 | 4.0 | Tagline wipe |
| 112 | 5.0 | **Cut to Hook** — "We build" |
| 140 | 6.0 | "digital products" |
| 168 | 7.0 | "that scale" (stat style) |
| 196 | 8.0 | Body text "From concept..." |
| 280 | 11.0 | **Cut to Services** — Card 1 flip |
| 308 | 12.0 | Card 2 flip |
| 336 | 13.0 | Card 3 flip |
| 364 | 14.0 | Card 4 flip |
| 504 | 19.0 | **Cut to Tech Stack** — Orbit starts |
| 672 | 25.0 | **Cut to Proof** — Stat 1 count |
| 700 | 26.0 | Stat 2 count |
| 728 | 27.0 | Stat 3 count |
| 756 | 28.0 | Stat 4 count |
| 840 | 32.0 | **Cut to CTA** — Button pulse |
| 868 | 33.0 | Arrow bounce |
| 896 | 34.0 | Final lockup |

---

## Voiceover (Optional)

### Script
> **VO**: "We build digital products that scale. From concept to production — fast, reliable, future-proof. Arovia Studio. Let's build something remarkable."

### Casting Spec
- **Gender**: Neutral / Non-binary preferred
- **Age**: 30–40s
- **Tone**: Confident, warm, authoritative but approachable
- **Pace**: 155–165 WPM (slightly faster than conversational)
- **Style**: "Modern tech narrator" — think Stripe, Vercel, Linear launch videos

### Delivery
- **Format**: 48kHz / 24-bit WAV, mono
- **Loudness**: -18 LUFS integrated, -1 dBTP true peak
- **Processing**: Light de-ess, subtle compression (2:1, -3dB GR), no reverb
- **Files**: Dry stem + processed stem

### Timing (128 BPM Grid)
| Line | Start Beat | Duration | Notes |
|------|------------|----------|-------|
| "We build digital products that scale." | 5 (frame 140) | 4 beats | On "We" (downbeat) |
| "From concept to production —" | 13 (frame 364) | 3 beats | Rush slightly |
| "fast, reliable, future-proof." | 16 (frame 448) | 3 beats | Each adjective on beat |
| "Arovia Studio." | 25 (frame 700) | 2 beats | Weight on "Arovia" |
| "Let's build something remarkable." | 29 (frame 812) | 4 beats | Land on "remarkable" |

---

## Sound Design

### UI / Interaction Sounds (Layered Under Music)
| Event | Sound | Timing |
|-------|-------|--------|
| Logo particle burst | Soft magical chime + sub hit | Frame 0 |
| Text slams | Low "thud" + high transient click | Each text reveal |
| Card flip | Whoosh + mechanical click | Each service card |
| Tech badge orbit | Subtle digital chirp (pitch varies) | Every 4 beats |
| Stat count | Digital tick (each 1000) + final "ding" | During count-up |
| Button pulse | Subtle heartbeat sub | Every 2 beats in CTA |
| Final lockup | Warm pad swell + harmonic chime | Frame 896 |

### Mix Levels (Relative to Music = 0 dB)
| Element | Level | Notes |
|---------|-------|-------|
| Music | 0 dB (ref) | Sidechained to VO |
| Voiceover | +3 dB | Duck music -6 dB when VO active |
| UI Sounds | -12 dB | Felt, not heard |
| Risers/FX | -6 dB | Automated per transition |

---

## Deliverables

### Required Audio Files
```
assets/audio/
├── music-final.wav          # 48kHz/24-bit, 15.5s (with tail)
├── music-final.mp3          # 320kbps CBR
├── vo-dry.wav               # Voiceover dry (if used)
├── vo-processed.wav         # Voiceover processed
├── sfx-ui.wav               # All UI sounds on one stem
├── sfx-risers.wav           # Transition effects
└── stems/                   # For remixing
    ├── music-drums.wav
    ├── music-bass.wav
    ├── music-synths.wav
    └── music-pad.wav
```

### Loudness Compliance
| Platform | Target | True Peak |
|----------|--------|-----------|
| YouTube/Shorts | -14 LUFS | -1 dBTP |
| Instagram/Reels | -14 LUFS | -1 dBTP |
| TikTok | -14 LUFS | -1 dBTP |
| Web (auto-play) | -16 LUFS | -1 dBTP |
| Broadcast (if needed) | -24 LUFS | -2 dBTP |

**Master at -14 LUFS** — covers all social platforms.

---

## AI Music Generation Prompts

### Suno / Udio / Stable Audio
> **Style**: Modern synthwave, 128 BPM, A minor, driving but sophisticated. Deep sub bass, crisp electronic drums, arpeggiated pluck lead, evolving ambient pad. Tech/corporate but emotional. Clean production, wide stereo. Structure: 2-bar intro, 16-bar verse, 16-bar chorus, 8-bar bridge, 16-bar chorus, 4-bar outro. No vocals. Key moments at bar 5, 13, 21, 29 for visual sync.

### For Stem Generation (MusicGen / AudioLDM)
```
Prompt: "Electronic synthwave instrumental, 128 BPM, A minor. Driving four-on-the-floor kick, crisp claps on 2 and 4, 16th note hi-hats. Deep Reese bass following chord progression Am-F-C-G. Arpeggiated pluck synth melody using A minor pentatonic. Evolving ambient pad sidechained to kick. Clean, professional production, wide stereo image. 15 seconds."
Negative: "vocals, lyrics, distortion, lo-fi, vinyl crackle, acoustic instruments, jazz, rock, metal, chaotic, dissonant"
```

---

## Implementation Notes

### In Remotion (Web)
```typescript
// Audio sync helper
const beat = (frame: number, fps = 60, bpm = 128) => 
  (frame / fps) * (bpm / 60);

const onDownbeat = (frame: number) => 
  Math.abs(beat(frame) % 1) < 0.02;

// Trigger animations
if (onDownbeat(frame - offset)) {
  // Start animation
}
```

### In After Effects (Expressions)
```javascript
// Beat detection from audio amplitude layer
bpm = 128;
fpb = 60 / bpm * thisComp.frameRate; // frames per beat
beat = Math.floor(time / (fpb / thisComp.frameRate));
onDownbeat = Math.abs((time * bpm / 60) % 1) < 0.02;

// Or use audio amplitude keyframes
amp = thisComp.layer("Audio Amplitude").effect("Both Channels")("Slider");
trigger = amp > threshold && amp.valueAtTime(time - thisComp.frameDuration) <= threshold;
```

### In FFmpeg (Audio Processing)
```bash
# Loudness normalize to -14 LUFS
ffmpeg -i music-final.wav -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null -

# Extract stems (requires Demucs or similar)
# python -m demucs --two-stems=vocals music-final.wav

# Create preview with waveform overlay
ffmpeg -i music-final.wav -filter_complex "[0:a]showwavespic=s=1920x200:colors=0x00D4AA[wv]" -map "[wv]" waveform.png
```

---

## QA Checklist

- [ ] Music exactly 128 BPM (verify with `bpm-tools` or DAW)
- [ ] All visual hits align to downbeats ±1 frame
- [ ] Voiceover timing matches script (if used)
- [ ] Loudness measured at -14 LUFS integrated
- [ ] True peak ≤ -1 dBTP
- [ ] No clipping in any stem
- [ ] Music has 0.5s tail for natural decay
- [ ] Stems provided for future edits
- [ ] SFX synced to visual events
- [ ] Tested on phone speakers, headphones, monitors