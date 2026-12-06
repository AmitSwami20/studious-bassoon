import { interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import React, { useEffect, useRef } from "react";
import { Canvas } from "@remotion/three";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface AroviaAdProps {
  brandColor: string;
  accentColor: string;
}

const DURATION = 15; // seconds
const FPS = 60;
const TOTAL_FRAMES = DURATION * FPS;

// ==================== SCENE TIMELINE ====================
const SCENES = {
  intro: { start: 0, end: 90 },           // 0-1.5s: Logo reveal + particle burst
  hook: { start: 90, end: 240 },          // 1.5-4s: "We build digital products that scale"
  services: { start: 240, end: 480 },     // 4-8s: Service cards flip/rotate
  techStack: { start: 480, end: 660 },    // 8-11s: Tech logos orbit/floating
  proof: { start: 660, end: 810 },        // 11-13.5s: Stats counter + testimonials
  cta: { start: 810, end: 900 },          // 13.5-15s: CTA + logo lockup
};

// ==================== UTILITY FUNCTIONS ====================
const ease = (t: number, type: "expo" | "circ" | "back" | "elastic" = "expo") => {
  switch (type) {
    case "expo": return 1 - Math.pow(2, -10 * t);
    case "circ": return Math.sqrt(1 - Math.pow(t - 1, 2));
    case "back": return 1 - Math.pow(t - 1, 3) * ((1.70158 + 1) * (t - 1) + 1.70158);
    case "elastic": return 1 - Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 0.3);
  }
};

const stagger = (index: number, baseDelay: number = 0, gap: number = 0.06) => baseDelay + index * gap;

// ==================== COMPONENTS ====================

// Background with animated gradient mesh
function Background({ frame }: { frame: number }) {
  const progress = frame / TOTAL_FRAMES;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `
          radial-gradient(ellipse 80% 50% at 50% 0%, rgba(0, 212, 170, 0.12) 0%, transparent 60%),
          radial-gradient(ellipse 60% 40% at 100% 100%, rgba(99, 102, 241, 0.1) 0%, transparent 50%),
          radial-gradient(ellipse 50% 50% at 0% 50%, rgba(245, 158, 11, 0.06) 0%, transparent 40%),
          #030712
        `,
        overflow: "hidden",
      }}
    >
      {/* Floating geometric shapes */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <FloatingShape key={i} index={i} frame={frame} />
      ))}

      {/* Grid overlay */}
      <GridOverlay frame={frame} />

      {/* Scanline effect */}
      <Scanlines frame={frame} />
    </div>
  );
}

function FloatingShape({ index, frame }: { index: number; frame: number }) {
  const configs = [
    { size: 300, x: 0.1, y: 0.2, speed: 0.15, color: "rgba(0, 212, 170, 0.08)", shape: "circle" },
    { size: 200, x: 0.9, y: 0.15, speed: 0.12, color: "rgba(99, 102, 241, 0.07)", shape: "square" },
    { size: 150, x: 0.15, y: 0.8, speed: 0.18, color: "rgba(245, 158, 11, 0.06)", shape: "triangle" },
    { size: 400, x: 0.8, y: 0.75, speed: 0.1, color: "rgba(0, 212, 170, 0.05)", shape: "circle" },
    { size: 120, x: 0.5, y: 0.05, speed: 0.22, color: "rgba(99, 102, 241, 0.08)", shape: "diamond" },
    { size: 180, x: 0.3, y: 0.6, speed: 0.14, color: "rgba(245, 158, 11, 0.05)", shape: "hexagon" },
  ];

  const cfg = configs[index];
  const t = (frame / FPS) * cfg.speed;
  const x = cfg.x * 1080 + Math.sin(t * 1.3) * 60;
  const y = cfg.y * 1920 + Math.cos(t * 1.1) * 80;
  const rotation = t * 20 * (index % 2 === 0 ? 1 : -1);
  const scale = 1 + Math.sin(t * 0.7) * 0.15;

  const shapeStyles: Record<string, React.CSSProperties> = {
    circle: { borderRadius: "50%" },
    square: { borderRadius: "8px", transform: `rotate(45deg)` },
    triangle: { width: 0, height: 0, borderLeft: `${cfg.size/2}px solid transparent`, borderRight: `${cfg.size/2}px solid transparent`, borderBottom: `${cfg.size}px solid ${cfg.color}`, background: "transparent" },
    diamond: { borderRadius: "0", transform: `rotate(45deg)` },
    hexagon: { clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" },
  };

  return (
    <div
      style={{
        position: "absolute",
        left: x - cfg.size / 2,
        top: y - cfg.size / 2,
        width: cfg.size,
        height: cfg.size,
        background: cfg.color,
        transform: `rotate(${rotation}deg) scale(${scale})`,
        ...shapeStyles[cfg.shape],
        filter: "blur(40px)",
        pointerEvents: "none",
      }}
    />
  );
}

function GridOverlay({ frame }: { frame: number }) {
  const progress = (frame % (FPS * 4)) / (FPS * 4);
  const opacity = 0.03 + Math.sin(progress * Math.PI * 2) * 0.02;

  return (
    <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity }} viewBox="0 0 1080 1920">
      <defs>
        <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
          <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#00D4AA" strokeWidth="0.5" opacity="0.5"/>
        </pattern>
      </defs>
      <rect width="1080" height="1920" fill="url(#grid)" />
      {/* Perspective grid lines */}
      <g stroke="#6366F1" strokeWidth="0.3" opacity="0.3">
        {[...Array(8)].map((_, i) => (
          <line key={i} x1={60 * i} y1={0} x2={540} y2={1920} />
        ))}
        {[...Array(8)].map((_, i) => (
          <line key={i + 8} x1={1080 - 60 * i} y1={0} x2={540} y2={1920} />
        ))}
      </g>
    </svg>
  );
}

function Scanlines({ frame }: { frame: number }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)",
        pointerEvents: "none",
        opacity: 0.4,
        animation: `scan ${4}s linear infinite`,
      }}
    >
      <style jsx global>{`
        @keyframes scan {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
      `}</style>
    </div>
  );
}

// Logo component with animated reveal
function Logo({ frame, delay = 0 }: { frame: number; delay?: number }) {
  const localFrame = Math.max(0, frame - delay);
  const progress = Math.min(1, localFrame / 45); // 0.75s reveal

  const scale = spring({ frame: localFrame, fps: FPS, config: { damping: 12, stiffness: 180 } });
  const opacity = interpolate(progress, [0, 0.3, 1], [0, 1, 1]);
  const letterProgress = interpolate(progress, [0.2, 1], [0, 1]);

  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "8px",
      }}
    >
      {/* Logo Mark */}
      <div
        style={{
          width: 80,
          height: 80,
          borderRadius: "20px",
          background: "linear-gradient(135deg, #00D4AA 0%, #6366F1 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 0 60px rgba(0, 212, 170, 0.4), 0 0 120px rgba(99, 102, 241, 0.2)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#030712" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
        {/* Glow ring */}
        <div
          style={{
            position: "absolute",
            inset: -4,
            borderRadius: "24px",
            border: "2px solid #00D4AA",
            opacity: interpolate(progress, [0, 0.5, 1], [0, 0.6, 0]),
            transform: `scale(${interpolate(progress, [0.5, 1], [0.5, 1.5])})`,
            filter: "blur(8px)",
          }}
        />
      </div>

      {/* Brand Name */}
      <div style={{ display: "flex", alignItems: "baseline", gap: "2px" }}>
        <span style={{
          fontFamily: "'Syne', 'Space Grotesk', sans-serif",
          fontWeight: 800,
          fontSize: "36px",
          letterSpacing: "-0.02em",
          color: "#FFFFFF",
          opacity: letterProgress,
          transform: `translateY(${interpolate(letterProgress, [0, 1], [30, 0])}px)`,
        }}>
          AROVIA
        </span>
        <span style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontWeight: 400,
          fontSize: "18px",
          letterSpacing: "0.15em",
          color: "#00D4AA",
          textTransform: "uppercase",
          opacity: letterProgress,
          transform: `translateY(${interpolate(letterProgress, [0, 1], [30, 0])}px)`,
        }}>
          STUDIO
        </span>
      </div>

      {/* Tagline */}
      <div style={{
        fontFamily: "'Inter', sans-serif",
        fontWeight: 400,
        fontSize: "14px",
        letterSpacing: "0.08em",
        color: "#94A3B8",
        textTransform: "uppercase",
        opacity: interpolate(progress, [0.6, 1], [0, 1]),
        transform: `translateY(${interpolate(progress, [0.6, 1], [20, 0])}px)`,
        whiteSpace: "nowrap",
      }}>
        We build digital products that scale
      </div>
    </div>
  );
}

// Kinetic Typography Component
function KineticText({
  text,
  frame,
  startFrame,
  duration = 60,
  style = "hero",
  staggerChars = true
}: {
  text: string;
  frame: number;
  startFrame: number;
  duration?: number;
  style?: "hero" | "body" | "stat" | "label";
  staggerChars?: boolean;
}) {
  const localFrame = Math.max(0, frame - startFrame);
  const progress = Math.min(1, localFrame / duration);

  const styles = {
    hero: { fontSize: "48px", lineHeight: 1.1, weight: 800, family: "'Syne', 'Space Grotesk', sans-serif", color: "#FFFFFF", tracking: "-0.02em" },
    body: { fontSize: "22px", lineHeight: 1.5, weight: 400, family: "'Inter', sans-serif", color: "#CBD5E1", tracking: "0" },
    stat: { fontSize: "72px", lineHeight: 1, weight: 800, family: "'Syne', sans-serif", color: "#00D4AA", tracking: "-0.03em" },
    label: { fontSize: "14px", lineHeight: 1, weight: 500, family: "'Space Grotesk', sans-serif", color: "#6366F1", tracking: "0.1em", transform: "uppercase" },
  };

  const s = styles[style];

  if (staggerChars && style !== "body") {
    return (
      <div style={{
        fontFamily: s.family,
        fontWeight: s.weight,
        fontSize: s.fontSize,
        lineHeight: s.lineHeight,
        letterSpacing: s.tracking,
        color: s.color,
        textTransform: style === "label" ? "uppercase" : "none",
        display: "flex",
        flexWrap: "wrap",
        maxWidth: "90%",
      }}>
        {text.split("").map((char, i) => {
          const charProgress = Math.max(0, Math.min(1, (progress - i * 0.02) / 0.8));
          const y = interpolate(charProgress, [0, 0.5, 1], [50, -10, 0]);
          const opacity = interpolate(charProgress, [0, 0.3, 1], [0, 0.5, 1]);
          const rotationX = interpolate(charProgress, [0, 1], [90, 0]);

          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                transform: `translateY(${y}px) rotateX(${rotationX}deg)`,
                opacity,
                transformOrigin: "center bottom",
                willChange: "transform, opacity",
              }}
            >
              {char === " " ? " " : char}
            </span>
          );
        })}
      </div>
    );
  }

  // Word-level stagger for body text
  if (style === "body") {
    const words = text.split(" ");
    return (
      <div style={{
        fontFamily: s.family,
        fontWeight: s.weight,
        fontSize: s.fontSize,
        lineHeight: s.lineHeight,
        color: s.color,
        maxWidth: "85%",
      }}>
        {words.map((word, i) => {
          const wordProgress = Math.max(0, Math.min(1, (progress - i * 0.04) / 0.9));
          const y = interpolate(wordProgress, [0, 1], [30, 0]);
          const opacity = interpolate(wordProgress, [0, 0.2, 1], [0, 0.5, 1]);

          return (
            <span key={i} style={{
              display: "inline-block",
              transform: `translateY(${y}px)`,
              opacity,
              marginRight: "0.3em",
            }}>
              {word}
            </span>
          );
        })}
      </div>
    );
  }

  return (
    <div style={{
      fontFamily: s.family,
      fontWeight: s.weight,
      fontSize: s.fontSize,
      lineHeight: s.lineHeight,
      letterSpacing: s.tracking,
      color: s.color,
      opacity: progress,
      transform: `translateY(${interpolate(progress, [0, 1], [30, 0])}px)`,
    }}>
      {text}
    </div>
  );
}

// Service Card with 3D flip
function ServiceCard({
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
  const flipProgress = ease(progress, "back");

  const rotateY = interpolate(flipProgress, [0, 0.5, 1], [90, 0, 0]);
  const scale = interpolate(flipProgress, [0, 0.3, 1], [0.7, 1.05, 1]);
  const opacity = interpolate(flipProgress, [0, 0.4, 1], [0, 0.8, 1]);

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: `translate(-50%, -50%) perspective(1000px) rotateY(${rotateY}deg) scale(${scale})`,
        opacity,
        width: "75%",
        maxWidth: 700,
        aspectRatio: "1 / 0.6",
        borderRadius: "24px",
        background: "rgba(15, 23, 42, 0.8)",
        backdropFilter: "blur(20px)",
        border: `1px solid ${data.color}40`,
        boxShadow: `0 20px 40px rgba(0,0,0,0.4), 0 0 60px ${data.color}20`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "16px",
        padding: "32px",
        textAlign: "center",
        willChange: "transform, opacity",
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: "16px",
          background: `linear-gradient(135deg, ${data.color} 0%, ${data.color}CC 100%)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 0 30px ${data.color}60`,
        }}
      >
        {data.icon}
      </div>
      <KineticText text={data.title} frame={localFrame} startFrame={15} duration={30} style="hero" staggerChars={true} />
      <KineticText text={data.desc} frame={localFrame} startFrame={30} duration={40} style="body" staggerChars={false} />
    </div>
  );
}

// Stats Counter
function StatCounter({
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
  const eased = ease(progress, "expo");
  const currentValue = Math.floor(data.value * eased);

  const slideY = interpolate(eased, [0, 1], [60, 0]);
  const opacity = interpolate(eased, [0, 0.3, 1], [0, 1, 1]);
  const scale = spring({ frame: localFrame, fps: FPS, config: { damping: 15, stiffness: 200 } });

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: `translate(-50%, -50%) translateY(${slideY}px) scale(${scale})`,
        opacity,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "8px",
        willChange: "transform, opacity",
      }}
    >
      <div style={{
        fontFamily: "'Syne', sans-serif",
        fontWeight: 800,
        fontSize: "88px",
        lineHeight: 1,
        color: data.color,
        letterSpacing: "-0.03em",
        display: "flex",
        alignItems: "flex-start",
        gap: "4px",
      }}>
        <span>{currentValue.toLocaleString()}</span>
        <span style={{ fontSize: "36px", marginTop: "8px", fontWeight: 600 }}>{data.suffix}</span>
      </div>
      <div style={{
        fontFamily: "'Space Grotesk', sans-serif",
        fontWeight: 500,
        fontSize: "16px",
        letterSpacing: "0.1em",
        textTransform: "uppercase",
        color: "#94A3B8"
      }}>
        {data.label}
      </div>
    </div>
  );
}

// Tech Stack Orbit
function TechOrbit({ frame }: { frame: number }) {
  const techs = [
    { name: "React", color: "#61DAFB", icon: "⚛" },
    { name: "Next.js", color: "#000000", icon: "▲", bg: "#61DAFB" },
    { name: "TypeScript", color: "#3178C6", icon: "TS" },
    { name: "Node.js", color: "#339933", icon: "◆" },
    { name: "PostgreSQL", color: "#4169E1", icon: "◇" },
    { name: "AWS", color: "#FF9900", icon: "☁" },
    { name: "Docker", color: "#2496ED", icon: "▲" },
    { name: "GraphQL", color: "#E10098", icon: "◈" },
    { name: "Tailwind", color: "#06B6D4", icon: "◆" },
    { name: "Prisma", color: "#2D3748", icon: "◇" },
  ];

  const t = frame / FPS;
  const radius = 380;

  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: radius * 2,
        height: radius * 2,
        pointerEvents: "none",
      }}
    >
      {/* Central glow */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 120,
          height: 120,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(0,212,170,0.3) 0%, transparent 70%)",
          filter: "blur(20px)",
        }}
      />

      {/* Orbital paths */}
      <svg style={{ position: "absolute", inset: 0, opacity: 0.15 }}>
        {[1, 2, 3].map((ring) => (
          <circle key={ring} cx={radius} cy={radius} r={radius * (0.3 + ring * 0.2)} fill="none" stroke="#00D4AA" strokeWidth="0.5" strokeDasharray="8,8" />
        ))}
      </svg>

      {techs.map((tech, i) => {
        const angle = (i / techs.length) * Math.PI * 2 + t * 0.3;
        const ring = i % 3;
        const r = radius * (0.35 + ring * 0.2);
        const x = radius + Math.cos(angle) * r;
        const y = radius + Math.sin(angle) * r;
        const scale = 0.8 + Math.sin(t * 2 + i) * 0.2;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              transform: `translate(-50%, -50%) scale(${scale})`,
              transition: "transform 0.1s linear",
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: "18px",
                background: tech.bg ? `linear-gradient(135deg, ${tech.bg} 0%, ${tech.color} 100%)` : `rgba(15, 23, 42, 0.9)`,
                border: tech.bg ? "none" : `1px solid ${tech.color}60`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                fontWeight: 800,
                color: tech.bg ? "#030712" : tech.color,
                fontFamily: "'Space Grotesk', sans-serif",
                boxShadow: `0 8px 30px rgba(0,0,0,0.4), 0 0 20px ${tech.color}30`,
                backdropFilter: "blur(10px)",
              }}
            >
              {tech.icon}
            </div>
            <div
              style={{
                marginTop: 6,
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: "12px",
                fontWeight: 600,
                color: "#E2E8F0",
                textAlign: "center",
                whiteSpace: "nowrap",
                textShadow: "0 2px 10px rgba(0,0,0,0.5)",
              }}
            >
              {tech.name}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// CTA Button with pulse
function CTAButton({ frame, delay = 0 }: { frame: number; delay?: number }) {
  const localFrame = Math.max(0, frame - delay);
  const progress = Math.min(1, localFrame / 40);
  const pulse = 1 + Math.sin((frame / FPS) * 3) * 0.05;

  const scale = spring({ frame: localFrame, fps: FPS, config: { damping: 12, stiffness: 180 } }) * pulse;
  const opacity = progress;

  return (
    <div
      style={{
        position: "absolute",
        bottom: "15%",
        left: "50%",
        transform: `translateX(-50%) scale(${scale})`,
        opacity,
        willChange: "transform, opacity",
      }}
    >
      <button
        style={{
          padding: "20px 56px",
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: "18px",
          fontWeight: 700,
          letterSpacing: "0.05em",
          textTransform: "uppercase",
          color: "#030712",
          background: "linear-gradient(135deg, #00D4AA 0%, #6366F1 100%)",
          border: "none",
          borderRadius: "100px",
          cursor: "pointer",
          boxShadow: "0 0 40px rgba(0, 212, 170, 0.5), 0 0 80px rgba(99, 102, 241, 0.3), 0 20px 40px rgba(0,0,0,0.3)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <span style={{ position: "relative", zIndex: 1 }}>Start Your Project</span>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(135deg, #6366F1 0%, #00D4AA 100%)",
            opacity: 0,
            transition: "opacity 0.3s ease",
          }}
        />
      </button>

      {/* Arrow indicator */}
      <div
        style={{
          marginTop: "16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          color: "#64748B",
          fontFamily: "'Inter', sans-serif",
          fontSize: "14px",
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: "bounce 1.5s ease-in-out infinite" }}>
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
        <style jsx global>{`
          @keyframes bounce {
            0%, 100% { transform: translateX(0); }
            50% { transform: translateX(6px); }
          }
        `}</style>
        <span>Scroll to explore</span>
      </div>
    </div>
  );
}

// Final Logo Lockup
function FinalLockup({ frame, delay = 0 }: { frame: number; delay?: number }) {
  const localFrame = Math.max(0, frame - delay);
  const progress = Math.min(1, localFrame / 60);

  return (
    <div
      style={{
        position: "absolute",
        bottom: "25%",
        left: "50%",
        transform: `translateX(-50%) translateY(${interpolate(progress, [0, 1], [40, 0])}px)`,
        opacity: progress,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "16px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: "16px",
          background: "linear-gradient(135deg, #00D4AA 0%, #6366F1 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 0 40px rgba(0, 212, 170, 0.4)",
        }}
      >
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#030712" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
        </svg>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: "2px" }}>
        <span style={{
          fontFamily: "'Syne', 'Space Grotesk', sans-serif",
          fontWeight: 800,
          fontSize: "28px",
          letterSpacing: "-0.02em",
          color: "#FFFFFF",
        }}>
          AROVIA
        </span>
        <span style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontWeight: 400,
          fontSize: "14px",
          letterSpacing: "0.15em",
          color: "#00D4AA",
          textTransform: "uppercase",
        }}>
          STUDIO
        </span>
      </div>
      <div style={{
        fontFamily: "'Inter', sans-serif",
        fontWeight: 400,
        fontSize: "13px",
        letterSpacing: "0.08em",
        color: "#64748B",
        textTransform: "uppercase",
      }}>
        arovia.studio • hello@arovia.studio
      </div>
    </div>
  );
}

// ==================== MAIN COMPONENT ====================
export const AroviaAd: React.FC<AroviaAdProps> = ({ brandColor, accentColor }) => {
  const frame = useCurrentFrame();

  const services = [
    { icon: "⚡", title: "Web Applications", desc: "Custom React/Next.js apps engineered for performance, accessibility, and scale.", color: "#00D4AA", delay: SCENES.services.start + 0 },
    { icon: "🎯", title: "Product Strategy", desc: "Discovery, architecture, and roadmap — from MVP to market-leading platforms.", color: "#6366F1", delay: SCENES.services.start + 60 },
    { icon: "🔧", title: "DevOps & Cloud", desc: "CI/CD, infrastructure as code, observability — AWS, Vercel, Kubernetes native.", color: "#F59E0B", delay: SCENES.services.start + 120 },
    { icon: "🎨", title: "Design Systems", desc: "Component libraries, tokens, motion specs — consistent UI at any scale.", color: "#EC4899", delay: SCENES.services.start + 180 },
  ];

  const stats = [
    { value: 50, suffix: "+", label: "Projects Delivered", color: "#00D4AA", delay: SCENES.proof.start + 0 },
    { value: 12, suffix: "", label: "Team Members", color: "#6366F1", delay: SCENES.proof.start + 40 },
    { value: 98, suffix: "%", label: "Client Retention", color: "#F59E0B", delay: SCENES.proof.start + 80 },
    { value: 3, suffix: "x", label: "Avg ROI", color: "#EC4899", delay: SCENES.proof.start + 120 },
  ];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#030712", color: "#FFFFFF" }}>
      <Background frame={frame} />

      {/* Scene: Intro - Logo Reveal */}
      {(frame >= SCENES.intro.start && frame < SCENES.hook.start) && (
        <Logo frame={frame - SCENES.intro.start} />
      )}

      {/* Scene: Hook - Kinetic Typography */}
      {(frame >= SCENES.hook.start && frame < SCENES.services.start) && (
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", textAlign: "center", width: "90%" }}>
          <KineticText
            text="We build"
            frame={frame - SCENES.hook.start}
            startFrame={0}
            duration={50}
            style="hero"
            staggerChars={true}
          />
          <KineticText
            text="digital products"
            frame={frame - SCENES.hook.start}
            startFrame={20}
            duration={50}
            style="hero"
            staggerChars={true}
          />
          <KineticText
            text="that scale"
            frame={frame - SCENES.hook.start}
            startFrame={40}
            duration={50}
            style="stat"
            staggerChars={true}
          />
          <KineticText
            text="From concept to production. Fast, reliable, future-proof."
            frame={frame - SCENES.hook.start}
            startFrame={90}
            duration={60}
            style="body"
            staggerChars={false}
          />
        </div>
      )}

      {/* Scene: Services - 3D Flip Cards */}
      {(frame >= SCENES.services.start && frame < SCENES.techStack.start) && (
        <>
          <div style={{ position: "absolute", top: "8%", left: "50%", transform: "translateX(-50%)", textAlign: "center" }}>
            <KineticText text="What we do" frame={frame - SCENES.services.start} startFrame={0} duration={30} style="label" staggerChars={false} />
          </div>
          {services.map((svc, i) => (
            <ServiceCard key={i} frame={frame} index={i} data={svc} />
          ))}
        </>
      )}

      {/* Scene: Tech Stack - Orbital */}
      {(frame >= SCENES.techStack.start && frame < SCENES.proof.start) && (
        <>
          <div style={{ position: "absolute", top: "8%", left: "50%", transform: "translateX(-50%)", textAlign: "center" }}>
            <KineticText text="Our Stack" frame={frame - SCENES.techStack.start} startFrame={0} duration={30} style="label" staggerChars={false} />
          </div>
          <TechOrbit frame={frame - SCENES.techStack.start} />
        </>
      )}

      {/* Scene: Proof - Stats Counters */}
      {(frame >= SCENES.proof.start && frame < SCENES.cta.start) && (
        <>
          <div style={{ position: "absolute", top: "8%", left: "50%", transform: "translateX(-50%)", textAlign: "center" }}>
            <KineticText text="Results that speak" frame={frame - SCENES.proof.start} startFrame={0} duration={30} style="label" staggerChars={false} />
            <KineticText text="Numbers don't lie" frame={frame - SCENES.proof.start} startFrame={20} duration={40} style="hero" staggerChars={true} />
          </div>
          <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "40px 60px" }}>
            {stats.map((stat, i) => (
              <StatCounter key={i} frame={frame} index={i} data={stat} />
            ))}
          </div>
        </>
      )}

      {/* Scene: CTA */}
      {(frame >= SCENES.cta.start && frame <= SCENES.cta.end) && (
        <>
          <CTAButton frame={frame} delay={SCENES.cta.start} />
          <FinalLockup frame={frame} delay={SCENES.cta.start + 30} />
        </>
      )}

      {/* Noise texture overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.02,
          pointerEvents: "none",
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
};

export default AroviaAd;