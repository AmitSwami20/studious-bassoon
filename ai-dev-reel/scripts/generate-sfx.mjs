import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve("public/sfx");
fs.mkdirSync(outDir, { recursive: true });

const SAMPLE_RATE = 44100;

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(outDir, filename), buffer);
}

// Deterministic PRNG for clean reproducible noise
let seed = 1337;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646 * 2 - 1;
}

// 1. Whoosh (0.35s filtered noise sweep)
{
  const dur = 0.35;
  const n = Math.floor(SAMPLE_RATE * dur);
  const s = new Float32Array(n);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const env = Math.sin(Math.PI * t) ** 1.4;
    const cutoff = 0.04 + 0.25 * Math.sin(Math.PI * t);
    lp = lp + cutoff * (rand() - lp);
    s[i] = lp * env * 0.55;
  }
  writeWav("whoosh.wav", s);
}

// 2. Pop / UI click (0.12s pitch-drop sine)
{
  const dur = 0.12;
  const n = Math.floor(SAMPLE_RATE * dur);
  const s = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const freq = 520 * Math.exp(-t * 14) + 110;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.exp(-t * 24);
    s[i] = Math.sin(phase) * env * 0.5;
  }
  writeWav("pop.wav", s);
}

// 3. Sub Thump / Hit (0.4s deep kick)
{
  const dur = 0.4;
  const n = Math.floor(SAMPLE_RATE * dur);
  const s = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const freq = 140 * Math.exp(-t * 16) + 42;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.exp(-t * 9);
    s[i] = Math.sin(phase) * env * 0.7;
  }
  writeWav("thump.wav", s);
}

// 4. Riser (0.7s upward shimmer)
{
  const dur = 0.7;
  const n = Math.floor(SAMPLE_RATE * dur);
  const s = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const freq = 180 + 520 * (t * t);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = t ** 1.8 * (1 - Math.max(0, (t - 0.9) * 10));
    s[i] = (Math.sin(phase) * 0.6 + rand() * 0.12) * env * 0.4;
  }
  writeWav("riser.wav", s);
}

// 5. Ambient Dark Tech Pad Bed (30s loopable)
{
  const dur = 30.0;
  const n = Math.floor(SAMPLE_RATE * dur);
  const s = new Float32Array(n);
  const freqs = [65.41, 98.0, 130.81, 155.56, 196.0]; // C2, G2, C3, Eb3, G3 (Cm9 moody bed)
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const lfo = 0.7 + 0.3 * Math.sin((2 * Math.PI * t) / 6);
    const fadeIn = Math.min(1, t / 1.5);
    const fadeOut = Math.min(1, (dur - t) / 1.5);
    let val = 0;
    for (let k = 0; k < freqs.length; k++) {
      const detune = 1 + (k % 2 === 0 ? 0.002 : -0.002);
      val += Math.sin(2 * Math.PI * freqs[k] * detune * t) * (1 / (k + 1.5));
    }
    s[i] = val * lfo * fadeIn * fadeOut * 0.16;
  }
  writeWav("bed.wav", s);
}

console.log("Generated SFX WAV files in public/sfx/");
