import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{ts,tsx}",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        arovia: {
          primary: "#00D4AA",
          "primary-dark": "#00A888",
          "primary-light": "#33E8C4",
          secondary: "#6366F1",
          accent: "#F59E0B",
          dark: "#030712",
          "dark-card": "#0F172A",
          "dark-border": "#334155",
        },
      },
      fontFamily: {
        display: ["Space Grotesk", "Inter", "system-ui", "sans-serif"],
        body: ["Inter", "IBM Plex Sans", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "SF Mono", "monospace"],
        accent: ["Syne", "Space Grotesk", "sans-serif"],
      },
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1.5", letterSpacing: "0" }],
        sm: ["0.875rem", { lineHeight: "1.5", letterSpacing: "0" }],
        base: ["1rem", { lineHeight: "1.5", letterSpacing: "0" }],
        lg: ["1.125rem", { lineHeight: "1.5", letterSpacing: "0" }],
        xl: ["1.25rem", { lineHeight: "1.4", letterSpacing: "-0.01em" }],
        "2xl": ["1.5rem", { lineHeight: "1.3", letterSpacing: "-0.01em" }],
        "3xl": ["1.875rem", { lineHeight: "1.2", letterSpacing: "-0.02em" }],
        "4xl": ["2.25rem", { lineHeight: "1.1", letterSpacing: "-0.02em" }],
        "5xl": ["3rem", { lineHeight: "1.1", letterSpacing: "-0.02em" }],
        "6xl": ["3.75rem", { lineHeight: "1", letterSpacing: "-0.03em" }],
        "7xl": ["4.5rem", { lineHeight: "1", letterSpacing: "-0.03em" }],
        "8xl": ["6rem", { lineHeight: "1", letterSpacing: "-0.03em" }],
        "9xl": ["8rem", { lineHeight: "1", letterSpacing: "-0.03em" }],
      },
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "26": "6.5rem",
        "30": "7.5rem",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "bounce-slow": "bounce 2s infinite",
        "spin-slow": "spin 8s linear infinite",
        "float": "float 6s ease-in-out infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
        "scan": "scan 4s linear infinite",
        "shimmer": "shimmer 2s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        glow: {
          "0%": { boxShadow: "0 0 20px rgba(0, 212, 170, 0.3)" },
          "100%": { boxShadow: "0 0 60px rgba(0, 212, 170, 0.6), 0 0 100px rgba(99, 102, 241, 0.3)" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      backgroundImage: {
        "gradient-primary": "linear-gradient(135deg, #00D4AA 0%, #6366F1 100%)",
        "gradient-hero": "radial-gradient(ellipse at 50% 0%, rgba(0, 212, 170, 0.15) 0%, transparent 70%), radial-gradient(ellipse at 50% 100%, rgba(99, 102, 241, 0.1) 0%, transparent 60%)",
        "gradient-mesh": "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(0, 212, 170, 0.12) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 100% 100%, rgba(99, 102, 241, 0.1) 0%, transparent 50%)",
        "shimmer-gradient": "linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)",
      },
      boxShadow: {
        glow: "0 0 40px rgba(0, 212, 170, 0.3)",
        "glow-strong": "0 0 80px rgba(0, 212, 170, 0.5), 0 0 160px rgba(99, 102, 241, 0.2)",
        "glow-secondary": "0 0 40px rgba(99, 102, 241, 0.3)",
        "card": "0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -4px rgba(0, 0, 0, 0.3)",
        "card-hover": "0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.4)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      transitionDuration: {
        "0": "0ms",
        "2000": "2000ms",
      },
      transitionTimingFunction: {
        "spring": "cubic-bezier(0.34, 1.56, 0.64, 1)",
        "spring-soft": "cubic-bezier(0.25, 1.2, 0.5, 1)",
        "expo-out": "cubic-bezier(0.16, 1, 0.3, 1)",
        "circ-out": "cubic-bezier(0.08, 0.82, 0.17, 1)",
        "back-out": "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
    },
  },
  plugins: [],
};

export default config;