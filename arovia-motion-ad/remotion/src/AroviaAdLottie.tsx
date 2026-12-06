/**
 * Arovia Studio Ad - Lottie-Compatible Version
 *
 * Simplified for Bodymovin/Lottie export:
 * - No 3D transforms (rotateX, rotateY, perspective)
 * - No complex filters (blur, glow via CSS)
 * - No blend modes beyond normal/multiply/screen
 * - Uses shape layers, trim paths, and transform animations only
 * - Text converted to shapes where possible, or kept as text layers
 */

import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import React from "react";

const FPS = 30;
const DURATION = 15;
const TOTAL_FRAMES = DURATION * FPS; // 450

// ==================== EASING FUNCTIONS (JS implementations) ====================
const easeOutExpo = (t: number) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeOutCirc = (t: number) => Math.sqrt(1 - Math.pow(t - 1, 2));

// ==================== SCENE TIMELINE ====================
const SCENES = {
  intro: { start: 0, end: 45 },        // 0-1.5s
  hook: { start: 45, end: 120 },       // 1.5-4s
  services: { start: 120, end: 240 },  // 4-8s
  techStack: { start: 240, end: 330 }, // 8-11s
  proof: { start: 330, end: 405 },     // 11-13.5s
  cta: { start: 405, end: 450 },       // 13.5-15s
};

// ==================== COLOR CONSTANTS ====================
const C = {
  bg: "#030712",
  brand: "#00D4AA",
  brandDark: "#00A888",
  secondary: "#6366F1",
  accent: "#F59E0B",
  white: "#F8FAFC",
  textSecondary: "#94A3B8",
  textMuted: "#64748B",
  cardBg: "rgba(15, 23, 42, 0.8)",
  border: "#334155",
};

// ==================== REUSABLE ANIMATION HOOKS ====================
function useSpring(frame: number, config = { damping: 12, stiffness: 180 }) {
  return spring({ frame, fps: FPS, config });
}

function useStagger(frame: number, index: number, baseDelay: number, gap: number) {
  return Math.max(0, frame - (baseDelay + index * gap));
}

// ==================== COMPONENTS ====================

// Background with animated gradients (using shape layers)
function LottieBackground({ frame }: { frame: number }) {
  const progress = frame / TOTAL_FRAMES;

  return (
    <g>
      {/* Base background */}
      <rect x={0} y={0} width={1080} height={1920} fill={C.bg} />

      {/* Animated gradient orbs - using animated circles with opacity */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <LottieFloatOrb key={i} index={i} frame={frame} />
      ))}

      {/* Grid pattern - static for Lottie, could animate opacity */}
      <LottieGrid frame={frame} />

      {/* Vignette */}
      <rect
        x={0} y={0} width={1080} height={1920}
        fill="url(#vignetteGradient)"
        opacity={0.3}
      />
    </g>
  );
}

function LottieFloatOrb({ index, frame }: { index: number; frame: number }) {
  const configs = [
    { size: 300, x: 108, y: 384, speed: 0.15, color: C.brand, opacity: 0.08 },
    { size: 200, x: 972, y: 288, speed: 0.12, color: C.secondary, opacity: 0.07 },
    { size: 150, x: 162, y: 1536, speed: 0.18, color: C.accent, opacity: 0.06 },
    { size: 400, x: 864, y: 1440, speed: 0.1, color: C.brand, opacity: 0.05 },
    { size: 120, x: 540, y: 96, speed: 0.22, color: C.secondary, opacity: 0.08 },
    { size: 180, x: 324, y: 1152, speed: 0.14, color: C.accent, opacity: 0.05 },
  ];

  const cfg = configs[index];
  const t = (frame / FPS) * cfg.speed;
  const x = cfg.x + Math.sin(t * 1.3) * 60;
  const y = cfg.y + Math.cos(t * 1.1) * 80;

  // Create gradient definition for this orb
  const gradId = `orbGrad${index}`;

  return (
    <g>
      <defs>
        <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={cfg.color} stopOpacity={cfg.opacity} />
          <stop offset="100%" stopColor={cfg.color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle
        cx={x}
        cy={y}
        r={cfg.size / 2}
        fill={`url(#${gradId})`}
        filter="url(#blur40)"
      />
    </g>
  );
}

function LottieGrid({ frame }: { frame: number }) {
  // Subtle animated grid opacity
  const opacity = 0.03 + Math.sin((frame / FPS) * 0.5) * 0.01;

  return (
    <g opacity={opacity} stroke={C.brand} strokeWidth="0.5" fill="none">
      {/* Vertical lines */}
      {[...Array(18)].map((_, i) => (
        <line key={i} x1={60 * i} y1={0} x2={60 * i} y2={1920} />
      ))}
      {/* Horizontal lines */}
      {[...Array(32)].map((_, i) => (
        <line key={i} x1={0} y1={60 * i} x2={1080} y2={60 * i} />
      ))}
      {/* Perspective lines */}
      <g stroke={C.secondary} strokeWidth="0.3" opacity={0.15}>
        {[...Array(8)].map((_, i) => (
          <line key={i} x1={60 * i} y1={0} x2={540} y2={1920} />
        ))}
        {[...Array(8)].map((_, i) => (
          <line key={i + 8} x1={1080 - 60 * i} y1={0} x2={540} y2={1920} />
        ))}
      </g>
    </g>
  );
}

// Logo with spring animation
function LottieLogo({ frame, delay = 0 }: { frame: number; delay?: number }) {
  const localFrame = Math.max(0, frame - delay);
  const progress = Math.min(1, localFrame / 45);

  const scale = useSpring(localFrame);
  const opacity = interpolate(progress, [0, 0.3, 1], [0, 1, 1]);

  return (
    <g
      transform={`translate(540, 960) scale(${scale})`}
      opacity={opacity}
    >
      {/* Logo Mark - Rounded Square with Gradient */}
      <defs>
        <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={C.brand} />
          <stop offset="100%" stopColor={C.secondary} />
        </linearGradient>
        <linearGradient id="logoGlowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={C.brand} stopOpacity={0.4} />
          <stop offset="100%" stopColor={C.secondary} stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* Glow ring (animated) */}
      <circle
        r={48}
        fill="none"
        stroke="url(#logoGlowGrad)"
        strokeWidth={4}
        opacity={interpolate(progress, [0.5, 1], [0.6, 0])}
        transform={`scale(${interpolate(progress, [0.5, 1], [0.5, 1.5])})`}
      >
        <animate
          attributeName="r"
          from="40"
          to="56"
          dur="1s"
          repeatCount="indefinite"
          begin={`${progress > 0.5 ? 0 : 'indefinite'}`} // Simplified
        />
      </circle>

      {/* Logo Background */}
      <rect x={-40} y={-40} width={80} height={80} rx={20} fill="url(#logoGrad)" />

      {/* Logo Icon - Triangle/Building */}
      <path
        d="M0,-15 L-15,10 L15,10 Z M-10,5 L0,15 L10,5 M-5,-5 L5,-5 L0,0 Z"
        fill={C.bg}
        stroke="none"
        transform="scale(1.2)"
      />

      {/* Brand Name */}
      <text
        x={0}
        y={70}
        textAnchor="middle"
        fontFamily="Space Grotesk, Inter, sans-serif"
        fontSize="36"
        fontWeight="800"
        fill={C.white}
        letterSpacing="-0.02em"
        opacity={interpolate(progress, [0.2, 1], [0, 1])}
        transform={`translate(0, ${interpolate(progress, [0.2, 1], [30, 0])})`}
      >
        AROVIA
      </text>

      <text
        x={0}
        y={100}
        textAnchor="middle"
        fontFamily="Space Grotesk, Inter, sans-serif"
        fontSize="18"
        fontWeight="400"
        fill={C.brand}
        letterSpacing="0.15em"
        textTransform="uppercase"
        opacity={interpolate(progress, [0.3, 1], [0, 1])}
        transform={`translate(0, ${interpolate(progress, [0.3, 1], [30, 0])})`}
      >
        STUDIO
      </text>

      <text
        x={0}
        y={125}
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontSize="14"
        fontWeight="400"
        fill={C.textSecondary}
        letterSpacing="0.08em"
        textTransform="uppercase"
        opacity={interpolate(progress, [0.6, 1], [0, 1])}
        transform={`translate(0, ${interpolate(progress, [0.6, 1], [20, 0])})`}
      >
        We build digital products that scale
      </text>
    </g>
  );
}

// Kinetic Text - simplified for Lottie (word-level, not char-level)
function LottieKineticText({
  text,
  frame,
  startFrame,
  duration = 60,
  style = "hero",
  y = 0,
  align = "center"
}: {
  text: string;
  frame: number;
  startFrame: number;
  duration?: number;
  style?: "hero" | "body" | "stat" | "label";
  y?: number;
  align?: "left" | "center" | "right";
}) {
  const localFrame = Math.max(0, frame - startFrame);
  const progress = Math.min(1, localFrame / duration);

  const styles = {
    hero: { fontSize: 48, lineHeight: 1.1, weight: 800, family: "Syne, Space Grotesk, sans-serif", color: C.white, tracking: -20 },
    body: { fontSize: 22, lineHeight: 1.5, weight: 400, family: "Inter, sans-serif", color: C.textSecondary, tracking: 0 },
    stat: { fontSize: 72, lineHeight: 1, weight: 800, family: "Syne, sans-serif", color: C.brand, tracking: -30 },
    label: { fontSize: 14, lineHeight: 1, weight: 500, family: "Space Grotesk, sans-serif", color: C.secondary, tracking: 200, uppercase: true },
  };

  const s = styles[style];
  const words = text.split(" ");
  const eased = easeOutExpo(progress);

  return (
    <g transform={`translate(540, ${960 + y})`} opacity={eased}>
      {words.map((word, i) => {
        const wordProgress = Math.max(0, Math.min(1, (progress - i * 0.04) / 0.9));
        const wordEased = easeOutBack(wordProgress);
        const wordY = interpolate(wordEased, [0, 1], [30, 0]);
        const wordOpacity = interpolate(wordEased, [0, 0.2, 1], [0, 0.5, 1]);

        return (
          <text
            key={i}
            x={align === "center" ? 0 : align === "left" ? -400 : 400}
            y={wordY}
            textAnchor={align}
            fontFamily={s.family}
            fontSize={s.fontSize}
            fontWeight={s.weight}
            fill={s.color}
            letterSpacing={`${s.tracking / 1000}em`}
            opacity={wordOpacity}
            style={s.uppercase ? { textTransform: "uppercase" } : {}}
          >
            {word}
          </text>
        );
      })}
    </g>
  );
}

// Service Card - simplified 2D flip (scaleX simulation)
function LottieServiceCard({
  frame,
  index,
  data
}: {
  frame: number;
  index: number;
  data: { icon: string; title: string; desc: string; color: string; delay: number };
}) {
  const localFrame = Math.max(0, frame - data.delay);
  const progress = Math.min(1, localFrame / 60);
  const flipProgress = easeOutBack(progress);

  // Simulate 3D flip with scaleX
  const scaleX = interpolate(flipProgress, [0, 0.5, 1], [0.1, 1.05, 1]);
  const opacity = interpolate(flipProgress, [0, 0.4, 1], [0, 0.8, 1]);

  return (
    <g
      transform={`translate(540, 960) scale(${scaleX}, 1)`}
      opacity={opacity}
    >
      {/* Card Background */}
      <defs>
        <linearGradient id={`cardGrad${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={data.color} stopOpacity={0.1} />
          <stop offset="100%" stopColor={data.color} stopOpacity={0.02} />
        </linearGradient>
      </defs>

      <rect
        x={-405}
        y={-288}
        width={810}
        height={576}
        rx={24}
        fill={C.cardBg}
        stroke={data.color}
        strokeWidth={1}
        strokeOpacity={0.25}
        filter="url(#dropShadow)"
      />

      {/* Icon Circle */}
      <circle
        cx={0}
        cy={-160}
        r={32}
        fill={data.color}
        filter="url(#blur2)"
      />

      {/* Icon Text */}
      <text
        x={0}
        y={-156}
        textAnchor="middle"
        fontFamily="Space Grotesk, sans-serif"
        fontSize="28"
        fontWeight="800"
        fill={C.bg}
      >
        {data.icon}
      </text>

      {/* Title */}
      <text
        x={0}
        y={-80}
        textAnchor="middle"
        fontFamily="Syne, Space Grotesk, sans-serif"
        fontSize="32"
        fontWeight="800"
        fill={C.white}
        letterSpacing="-0.02em"
        opacity={interpolate(progress, [0.4, 1], [0, 1])}
        transform={`translate(0, ${interpolate(progress, [0.4, 1], [30, 0])})`}
      >
        {data.title}
      </text>

      {/* Description - wrapped text simulation */}
      <text
        x={0}
        y={20}
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontSize="18"
        fontWeight="400"
        fill={C.textSecondary}
        opacity={interpolate(progress, [0.5, 1], [0, 1])}
        transform={`translate(0, ${interpolate(progress, [0.5, 1], [30, 0])})`}
      >
        {data.desc}
      </text>
    </g>
  );
}

// Stat Counter
function LottieStatCounter({
  frame,
  index,
  data
}: {
  frame: number;
  index: number;
  data: { value: number; suffix: string; label: string; delay: number; color: string };
}) {
  const localFrame = Math.max(0, frame - data.delay);
  const progress = Math.min(1, localFrame / 50);
  const eased = easeOutExpo(progress);
  const currentValue = Math.floor(data.value * eased);

  const slideY = interpolate(eased, [0, 1], [60, 0]);
  const opacity = interpolate(eased, [0, 0.3, 1], [0, 1, 1]);
  const scale = useSpring(localFrame, { damping: 15, stiffness: 200 });

  return (
    <g
      transform={`translate(${index % 2 === 0 ? 190 : 890}, ${index < 2 ? 700 : 1200}) translate(0, ${slideY}) scale(${scale})`}
      opacity={opacity}
    >
      <text
        x={0}
        y={0}
        textAnchor="middle"
        fontFamily="Syne, sans-serif"
        fontSize="88"
        fontWeight="800"
        fill={data.color}
        letterSpacing="-0.03em"
      >
        {currentValue.toLocaleString()}
        <tspan fontSize="36" fontWeight="600" dy="-0.5em">
          {data.suffix}
        </tspan>
      </text>

      <text
        x={0}
        y={100}
        textAnchor="middle"
        fontFamily="Space Grotesk, sans-serif"
        fontSize="16"
        fontWeight="500"
        fill={C.textSecondary}
        letterSpacing="0.1em"
        textTransform="uppercase"
      >
        {data.label}
      </text>
    </g>
  );
}

// Tech Stack - simplified orbital (just rotating group)
function LottieTechStack({ frame }: { frame: number }) {
  const techs = [
    { name: "React", color: "#61DAFB", icon: "⚛", bg: true },
    { name: "Next.js", color: "#000", icon: "▲", bg: "#61DAFB" },
    { name: "TypeScript", color: "#3178C6", icon: "TS", bg: false },
    { name: "Node.js", color: "#339933", icon: "◆", bg: false },
    { name: "PostgreSQL", color: "#4169E1", icon: "◇", bg: false },
    { name: "AWS", color: "#FF9900", icon: "☁", bg: false },
    { name: "Docker", color: "#2496ED", icon: "▲", bg: false },
    { name: "GraphQL", color: "#E10098", icon: "◈", bg: false },
    { name: "Tailwind", color: "#06B6D4", icon: "◆", bg: false },
    { name: "Prisma", color: "#2D3748", icon: "◇", bg: false },
  ];

  const t = frame / FPS;

  return (
    <g transform="translate(540, 960)">
      {/* Central glow */}
      <circle r={60} fill={C.brand} opacity={0.2} filter="url(#blur40)" />

      {techs.map((tech, i) => {
        const angle = (i / techs.length) * Math.PI * 2 + t * 0.3;
        const ring = i % 3;
        const r = 380 * (0.35 + ring * 0.2);
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        const scale = 0.8 + Math.sin(t * 2 + i) * 0.2;

        return (
          <g key={i} transform={`translate(${x}, ${y}) scale(${scale})`}>
            <rect
              x={-36} y={-36} width={72} height={72} rx={18}
              fill={tech.bg ? `url(#techGrad${i})` : "rgba(15, 23, 42, 0.9)"}
              stroke={tech.bg ? "none" : tech.color}
              strokeWidth={1}
              strokeOpacity={0.4}
            />
            {tech.bg && (
              <defs>
                <linearGradient id={`techGrad${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={tech.bg!} />
                  <stop offset="100%" stopColor={tech.color} />
                </linearGradient>
              </defs>
            )}
            <text
              x={0} y={4}
              textAnchor="middle"
              fontFamily="Space Grotesk, sans-serif"
              fontSize={tech.bg ? 28 : 24}
              fontWeight="800"
              fill={tech.bg ? C.bg : tech.color}
            >
              {tech.icon}
            </text>
            <text
              x={0} y={50}
              textAnchor="middle"
              fontFamily="Space Grotesk, sans-serif"
              fontSize="12"
              fontWeight="600"
              fill={C.white}
            >
              {tech.name}
            </text>
          </g>
        );
      })}
    </g>
  );
}

// CTA Button
function LottieCTA({ frame, delay = 0 }: { frame: number; delay?: number }) {
  const localFrame = Math.max(0, frame - delay);
  const progress = Math.min(1, localFrame / 40);
  const pulse = 1 + Math.sin((frame / FPS) * 3) * 0.03;
  const scale = useSpring(localFrame) * pulse;
  const opacity = progress;

  return (
    <g
      transform={`translate(540, 1630) scale(${scale})`}
      opacity={opacity}
    >
      {/* Button Background */}
      <defs>
        <linearGradient id="ctaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={C.brand} />
          <stop offset="100%" stopColor={C.secondary} />
        </linearGradient>
      </defs>

      <rect
        x={-200} y={-40} width={400} height={80} rx={40}
        fill="url(#ctaGrad)"
        filter="url(#glowShadow)"
      />

      <text
        x={0} y={6}
        textAnchor="middle"
        fontFamily="Space Grotesk, sans-serif"
        fontSize="18"
        fontWeight="700"
        fill={C.bg}
        letterSpacing="0.05em"
        textTransform="uppercase"
      >
        START YOUR PROJECT
      </text>

      {/* Arrow */}
      <g transform="translate(0, 60)" opacity={progress}>
        <text
          x={0} y={0}
          textAnchor="middle"
          fontFamily="Space Grotesk, sans-serif"
          fontSize="20"
          fontWeight="400"
          fill={C.textMuted}
        >
          ↓
        </text>
        <text
          x={0} y={24}
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontSize="14"
          fontWeight="400"
          fill={C.textMuted}
        >
          Scroll to explore
        </text>
      </g>
    </g>
  );
}

// Final Lockup
function LottieFinalLockup({ frame, delay = 0 }: { frame: number; delay?: number }) {
  const localFrame = Math.max(0, frame - delay);
  const progress = Math.min(1, localFrame / 60);
  const slideY = interpolate(progress, [0, 1], [40, 0]);
  const opacity = progress;

  return (
    <g
      transform={`translate(540, 1440) translate(0, ${slideY})`}
      opacity={opacity}
    >
      {/* Logo Mark */}
      <rect x={-32} y={-32} width={64} height={64} rx={16} fill="url(#logoGrad)" />
      <text
        x={0} y={6}
        textAnchor="middle"
        fontFamily="Space Grotesk, sans-serif"
        fontSize="32"
        fontWeight="800"
        fill={C.bg}
      >
        ▲
      </text>

      {/* Name */}
      <text
        x={0} y={60}
        textAnchor="middle"
        fontFamily="Syne, Space Grotesk, sans-serif"
        fontSize="28"
        fontWeight="800"
        fill={C.white}
        letterSpacing="-0.02em"
      >
        AROVIA
        <tspan fontWeight="400" fontSize="14" fill={C.brand} letterSpacing="0.15em" dy="0.2em">
          STUDIO
        </tspan>
      </text>

      {/* Contact */}
      <text
        x={0} y={100}
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontSize="13"
        fontWeight="400"
        fill={C.textMuted}
        letterSpacing="0.08em"
        textTransform="uppercase"
      >
        arovia.studio  •  hello@arovia.studio
      </text>
    </g>
  );
}

// ==================== MAIN COMPONENT ====================
export const AroviaAdLottie: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const services = [
    { icon: "⚡", title: "Web Applications", desc: "Custom React/Next.js apps engineered for performance, accessibility, and scale.", color: C.brand, delay: SCENES.services.start + 0 },
    { icon: "🎯", title: "Product Strategy", desc: "Discovery, architecture, and roadmap — from MVP to market-leading platforms.", color: C.secondary, delay: SCENES.services.start + 20 },
    { icon: "🔧", title: "DevOps & Cloud", desc: "CI/CD, infrastructure as code, observability — AWS, Vercel, Kubernetes native.", color: C.accent, delay: SCENES.services.start + 40 },
    { icon: "🎨", title: "Design Systems", desc: "Component libraries, tokens, motion specs — consistent UI at any scale.", color: "#EC4899", delay: SCENES.services.start + 60 },
  ];

  const stats = [
    { value: 50, suffix: "+", label: "Projects Delivered", color: C.brand, delay: SCENES.proof.start + 0 },
    { value: 12, suffix: "", label: "Team Members", color: C.secondary, delay: SCENES.proof.start + 15 },
    { value: 98, suffix: "%", label: "Client Retention", color: C.accent, delay: SCENES.proof.start + 30 },
    { value: 3, suffix: "x", label: "Avg ROI", color: "#EC4899", delay: SCENES.proof.start + 45 },
  ];

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Blur filter for glows */}
        <filter id="blur40" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="40" />
        </filter>
        <filter id="blur2" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
        <filter id="dropShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="20" stdDeviation="40" floodColor="#000" floodOpacity="0.4" />
        </filter>
        <filter id="glowShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="0" stdDeviation="20" floodColor={C.brand} floodOpacity="0.5" />
          <feDropShadow dx="0" dy="20" stdDeviation="40" floodColor="#000" floodOpacity="0.3" />
        </filter>

        {/* Vignette gradient */}
        <radialGradient id="vignetteGradient" cx="50%" cy="50%" r="70%">
          <stop offset="0%" stopColor="black" stopOpacity="0" />
          <stop offset="100%" stopColor="black" stopOpacity="0.6" />
        </radialGradient>

        {/* Logo gradient (reused) */}
        <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={C.brand} />
          <stop offset="100%" stopColor={C.secondary} />
        </linearGradient>
      </defs>

      {/* Background */}
      <LottieBackground frame={frame} />

      {/* Scene 1: Intro - Logo Reveal */}
      {frame >= SCENES.intro.start && frame < SCENES.hook.start && (
        <LottieLogo frame={frame} delay={SCENES.intro.start} />
      )}

      {/* Scene 2: Hook - Kinetic Typography */}
      {frame >= SCENES.hook.start && frame < SCENES.services.start && (
        <g transform="translate(540, 960)">
          <LottieKineticText
            text="We build"
            frame={frame}
            startFrame={SCENES.hook.start + 0}
            duration={50}
            style="hero"
            y={-120}
          />
          <LottieKineticText
            text="digital products"
            frame={frame}
            startFrame={SCENES.hook.start + 15}
            duration={50}
            style="hero"
            y={-40}
          />
          <LottieKineticText
            text="that scale"
            frame={frame}
            startFrame={SCENES.hook.start + 30}
            duration={50}
            style="stat"
            y={40}
          />
          <LottieKineticText
            text="From concept to production. Fast, reliable, future-proof."
            frame={frame}
            startFrame={SCENES.hook.start + 70}
            duration={60}
            style="body"
            y={160}
          />
        </g>
      )}

      {/* Scene 3: Services */}
      {frame >= SCENES.services.start && frame < SCENES.techStack.start && (
        <>
          {/* Section Label */}
          <text
            x={540} y={150}
            textAnchor="middle"
            fontFamily="Space Grotesk, sans-serif"
            fontSize="14"
            fontWeight="500"
            fill={C.secondary}
            letterSpacing="0.1em"
            textTransform="uppercase"
            opacity={frame < SCENES.services.start + 15 ? 0 : easeOutExpo((frame - SCENES.services.start) / 30)}
          >
            WHAT WE DO
          </text>

          {services.map((svc, i) => (
            <LottieServiceCard key={i} frame={frame} index={i} data={svc} />
          ))}
        </>
      )}

      {/* Scene 4: Tech Stack */}
      {frame >= SCENES.techStack.start && frame < SCENES.proof.start && (
        <>
          <text
            x={540} y={150}
            textAnchor="middle"
            fontFamily="Space Grotesk, sans-serif"
            fontSize="14"
            fontWeight="500"
            fill={C.secondary}
            letterSpacing="0.1em"
            textTransform="uppercase"
            opacity={frame < SCENES.techStack.start + 15 ? 0 : easeOutExpo((frame - SCENES.techStack.start) / 30)}
          >
            OUR STACK
          </text>
          <LottieTechStack frame={frame - SCENES.techStack.start} />
        </>
      )}

      {/* Scene 5: Proof - Stats */}
      {frame >= SCENES.proof.start && frame < SCENES.cta.start && (
        <>
          <text
            x={540} y={150}
            textAnchor="middle"
            fontFamily="Space Grotesk, sans-serif"
            fontSize="14"
            fontWeight="500"
            fill={C.secondary}
            letterSpacing="0.1em"
            textTransform="uppercase"
            opacity={frame < SCENES.proof.start + 15 ? 0 : easeOutExpo((frame - SCENES.proof.start) / 30)}
          >
            RESULTS THAT SPEAK
          </text>
          <text
            x={540} y={220}
            textAnchor="middle"
            fontFamily="Syne, Space Grotesk, sans-serif"
            fontSize="40"
            fontWeight="800"
            fill={C.white}
            letterSpacing="-0.02em"
            opacity={frame < SCENES.proof.start + 25 ? 0 : easeOutExpo((frame - SCENES.proof.start - 25) / 40)}
          >
            Numbers don't lie
          </text>

          {stats.map((stat, i) => (
            <LottieStatCounter key={i} frame={frame} index={i} data={stat} />
          ))}
        </>
      )}

      {/* Scene 6: CTA */}
      {frame >= SCENES.cta.start && (
        <>
          <LottieCTA frame={frame} delay={SCENES.cta.start} />
          <LottieFinalLockup frame={frame} delay={SCENES.cta.start + 15} />
        </>
      )}

      {/* Noise texture - simulated with pattern */}
      <rect
        x={0} y={0} width={1080} height={1920}
        fill="url(#noisePattern)"
        opacity="0.02"
      />
    </svg>
  );
};

export default AroviaAdLottie;