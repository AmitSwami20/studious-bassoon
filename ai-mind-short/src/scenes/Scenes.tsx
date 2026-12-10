import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { theme } from "../theme";
import { CartoonCharacter } from "../components/CartoonCharacter";

// Helper for multi-layered background
const CartoonBackground: React.FC<{
  bgType: "bedroom" | "vault" | "park" | "crimson" | "lab" | "desk" | "split" | "spotlight";
}> = ({ bgType }) => {
  if (bgType === "bedroom") {
    return (
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${theme.colors.skyTop} 0%, ${theme.colors.skyBottom} 60%, ${theme.colors.floorWood1} 60%)`, overflow: "hidden" }}>
        {/* Wall & Floor Perspective with baseboard & wood planks */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "58%", background: `linear-gradient(180deg, ${theme.colors.wallTop}, ${theme.colors.wallBottom})` }} />
        <div style={{ position: "absolute", top: "58%", left: 0, right: 0, height: 18, background: "#94A3B8", borderTop: "4px solid #334155", borderBottom: "4px solid #334155" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "42%", background: `repeating-linear-gradient(90deg, ${theme.colors.floorWood1} 0px, ${theme.colors.floorWood1} 135px, #78350F 135px, #78350F 140px)` }} />
        {/* Window with cross-panes, curtains & sunbeams */}
        <div style={{ position: "absolute", top: 140, left: 100, width: 250, height: 340, background: "linear-gradient(180deg, #7DD3FC, #E0F2FE)", border: "12px solid #334155", borderRadius: 16, boxShadow: "0 20px 40px rgba(0,0,0,0.25)", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 10, background: "#334155" }} />
          <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 10, background: "#334155" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(255,255,255,0.55) 0%, transparent 60%)" }} />
        </div>
        {/* Framed Wall Art */}
        <div style={{ position: "absolute", top: 170, right: 120, width: 170, height: 210, background: "#F8FAFC", border: "10px solid #475569", borderRadius: 10, display: "flex", justifyContent: "center", alignItems: "center", boxShadow: "0 12px 24px rgba(0,0,0,0.18)" }}>
          <div style={{ width: 90, height: 90, borderRadius: "50%", background: "#38BDF8", opacity: 0.45 }} />
        </div>
        {/* Cozy Bed (headboard, mattress, blanket, pillow) */}
        <div style={{ position: "absolute", top: 820, left: 110, width: 520, height: 320 }}>
          {/* Headboard */}
          <div style={{ position: "absolute", top: 0, left: 0, width: 42, height: 290, background: "#78350F", border: "6px solid #0F172A", borderRadius: 12 }} />
          {/* Mattress & Pillow */}
          <div style={{ position: "absolute", top: 120, left: 36, width: 460, height: 120, background: "#F8FAFC", border: "6px solid #0F172A", borderRadius: 18 }} />
          <div style={{ position: "absolute", top: 85, left: 52, width: 110, height: 55, background: "#E2E8F0", border: "5px solid #0F172A", borderRadius: 24, transform: "rotate(-6deg)" }} />
          {/* Blue Blanket */}
          <div style={{ position: "absolute", top: 135, left: 180, width: 320, height: 115, background: "#2563EB", border: "6px solid #0F172A", borderRadius: 18 }} />
          {/* Bed Frame */}
          <div style={{ position: "absolute", top: 220, left: 30, width: 475, height: 55, background: "#92400E", border: "6px solid #0F172A", borderRadius: 10 }} />
        </div>
        {/* Nightstand */}
        <div style={{ position: "absolute", top: 920, right: 110, width: 210, height: 210, background: "#92400E", border: "6px solid #0F172A", borderRadius: 14, boxShadow: "0 16px 30px rgba(0,0,0,0.28)" }}>
          <div style={{ position: "absolute", top: 28, left: 22, right: 22, height: 60, background: "#78350F", border: "4px solid #0F172A", borderRadius: 8 }} />
          <div style={{ position: "absolute", top: 48, left: "50%", transform: "translateX(-50%)", width: 22, height: 22, borderRadius: "50%", background: "#FACC15", border: "3px solid #0F172A" }} />
        </div>
      </AbsoluteFill>
    );
  }

  if (bgType === "vault") {
    return (
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${theme.colors.tealRoom1} 0%, ${theme.colors.tealRoom2} 100%)`, overflow: "hidden" }}>
        {/* Steel Vault Door Frame & Shelves */}
        <div style={{ position: "absolute", inset: 40, border: "16px solid #475569", borderRadius: 32, background: "rgba(15, 23, 42, 0.7)", boxShadow: "inset 0 0 60px rgba(0,0,0,0.8)" }} />
        {/* Wooden Shelves on walls */}
        <div style={{ position: "absolute", top: 300, left: 80, width: 250, height: 20, background: "#78350F", borderRadius: 4, boxShadow: "0 10px 20px rgba(0,0,0,0.5)" }} />
        <div style={{ position: "absolute", top: 300, right: 80, width: 250, height: 20, background: "#78350F", borderRadius: 4, boxShadow: "0 10px 20px rgba(0,0,0,0.5)" }} />
      </AbsoluteFill>
    );
  }

  if (bgType === "park") {
    return (
      <AbsoluteFill style={{ background: `linear-gradient(180deg, #38BDF8 0%, #BAE6FD 50%, ${theme.colors.parkGrass1} 50%)`, overflow: "hidden" }}>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "50%", background: `linear-gradient(180deg, ${theme.colors.parkGrass1}, ${theme.colors.parkGrass2})` }} />
        {/* Sun & Cloud */}
        <div style={{ position: "absolute", top: 100, right: 120, width: 140, height: 140, borderRadius: "50%", background: "#FEF08A", boxShadow: "0 0 60px #FEF08A" }} />
      </AbsoluteFill>
    );
  }

  if (bgType === "crimson") {
    return (
      <AbsoluteFill style={{ background: `radial-gradient(circle at center, rgba(220, 38, 38, 0.3) 0%, ${theme.colors.ink} 85%)`, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, border: "24px solid rgba(220, 38, 38, 0.4)" }} />
      </AbsoluteFill>
    );
  }

  if (bgType === "lab") {
    return (
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0F172A 0%, #1E293B 100%)", overflow: "hidden" }}>
        {/* Server rack grid lines */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(to right, rgba(6, 182, 212, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(6, 182, 212, 0.08) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
      </AbsoluteFill>
    );
  }

  if (bgType === "desk") {
    return (
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #1E293B 0%, #0F172A 100%)", overflow: "hidden" }}>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "35%", background: "linear-gradient(180deg, #78350F, #451A03)", borderTop: "8px solid #92400E" }} />
      </AbsoluteFill>
    );
  }

  if (bgType === "split") {
    return (
      <AbsoluteFill style={{ display: "flex", flexDirection: "row", overflow: "hidden" }}>
        <div style={{ flex: 1, background: "linear-gradient(135deg, #38BDF8, #0284C7)" }} />
        <div style={{ flex: 1, background: "linear-gradient(135deg, #0F172A, #1E293B)" }} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at center, #1E293B 0%, #080B14 90%)", overflow: "hidden" }}>
      {/* Spotlight cone */}
      <div style={{ position: "absolute", top: -100, left: "50%", transform: "translateX(-50%)", width: 600, height: 1200, background: "linear-gradient(180deg, rgba(254, 240, 138, 0.2) 0%, rgba(8, 11, 20, 0) 100%)", clipPath: "polygon(30% 0%, 70% 0%, 100% 100%, 0% 100%)" }} />
    </AbsoluteFill>
  );
};

export const Scene1: React.FC<{ startFrame: number; endFrame: number }> = ({ startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > endFrame - startFrame) return null;

  const entrance = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 120 } });
  const scale = interpolate(entrance, [0, 1], [0.85, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const phoneY = Math.sin(localFrame * 0.12) * 12;
  const eyePulse = Math.sin(localFrame * 0.25) * 0.35 + 0.65;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <CartoonBackground bgType="bedroom" />
      <div style={{ position: "relative", width: 1080, height: 1920, transform: `scale(${scale})`, zIndex: 10 }}>
        {/* Character sitting up beside bed */}
        <div style={{ position: "absolute", top: 610, left: 160 }}>
          <CartoonCharacter outfit="pajamas" pose="waking" expression="yawn" size={460} glowColor={theme.colors.skyTop} />
        </div>

        {/* Floating smartphone with AI eye over nightstand */}
        <div style={{ position: "absolute", top: 630, right: 125, width: 170, height: 280, background: "#0F172A", borderRadius: 26, border: `5px solid ${theme.colors.cyan}`, boxShadow: `0 0 35px ${theme.colors.cyanGlow}`, transform: `translateY(${phoneY}px) rotate(6deg)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 15 }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: `radial-gradient(circle, ${theme.colors.cyan} 0%, rgba(6,182,212,0.2) 70%)`, boxShadow: `0 0 ${25 * eyePulse}px ${theme.colors.cyan}`, display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div style={{ width: 20, height: 20, borderRadius: "50%", background: theme.colors.white }} />
          </div>
          <div style={{ marginTop: 18, fontFamily: theme.fonts.heading, fontSize: 14, color: theme.colors.cyan, fontWeight: 800 }}>AI_CORE.exe</div>
        </div>

        {/* Floating Location Tag cleanly above phone */}
        <div style={{ position: "absolute", top: 530, right: 110, background: "#0F172A", border: `3px solid ${theme.colors.cyan}`, padding: "10px 20px", borderRadius: 16, fontFamily: theme.fonts.heading, fontSize: 18, color: theme.colors.cyan, fontWeight: 800, transform: `translateY(${phoneY * -0.6}px) rotate(-4deg)`, boxShadow: `0 8px 20px rgba(0,0,0,0.35)` }}>
          LOC: 37.7749° N
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene2: React.FC<{ startFrame: number; endFrame: number }> = ({ startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > endFrame - startFrame) return null;
  const t = localFrame * 0.07;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <CartoonBackground bgType="vault" />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", zIndex: 10 }}>
        <CartoonCharacter outfit="hoodie" pose="shocked" expression="shocked" size={480} glowColor={theme.colors.crimson} />

        {/* Orbiting Memory Cards */}
        <div style={{ position: "absolute", width: 520, height: 520, borderRadius: "50%" }}>
          <div style={{ position: "absolute", top: `${220 + Math.sin(t) * 240}px`, left: `${180 + Math.cos(t) * 240}px`, background: "rgba(220, 38, 38, 0.25)", border: `2px solid ${theme.colors.crimson}`, padding: "12px 20px", borderRadius: 18, fontFamily: theme.fonts.heading, fontSize: 15, color: theme.colors.white, fontWeight: 800, boxShadow: `0 0 25px ${theme.colors.crimsonGlow}` }}>
            🔒 SECRETS UNLOCKED
          </div>
          <div style={{ position: "absolute", top: `${220 + Math.sin(t + 2.1) * 240}px`, left: `${180 + Math.cos(t + 2.1) * 240}px`, background: "rgba(245, 158, 11, 0.25)", border: `2px solid ${theme.colors.amber}`, padding: "12px 20px", borderRadius: 18, fontFamily: theme.fonts.heading, fontSize: 15, color: theme.colors.white, fontWeight: 800, boxShadow: `0 0 25px ${theme.colors.amberGlow}` }}>
            ⚡ DEEP FEARS
          </div>
          <div style={{ position: "absolute", top: `${220 + Math.sin(t + 4.2) * 240}px`, left: `${180 + Math.cos(t + 4.2) * 240}px`, background: "rgba(6, 182, 212, 0.25)", border: `2px solid ${theme.colors.cyan}`, padding: "12px 20px", borderRadius: 18, fontFamily: theme.fonts.heading, fontSize: 15, color: theme.colors.white, fontWeight: 800, boxShadow: `0 0 25px ${theme.colors.cyanGlow}` }}>
            🧠 PAST MEMORIES
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene3: React.FC<{ startFrame: number; endFrame: number }> = ({ startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > endFrame - startFrame) return null;

  const bounce = spring({ frame: localFrame, fps, config: { damping: 10, stiffness: 160 } });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <CartoonBackground bgType="park" />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", zIndex: 10 }}>
        <CartoonCharacter outfit="hoodie" pose="shrug" expression="thinking" size={480} glowColor={theme.colors.amber} />
        <div style={{ position: "absolute", top: 140, transform: `scale(${bounce})`, fontFamily: theme.fonts.heading, fontSize: 110, fontWeight: 900, color: theme.colors.amber, textShadow: `0 0 45px ${theme.colors.amber}, -4px -4px 0 ${theme.colors.ink}, 4px -4px 0 ${theme.colors.ink}, -4px 4px 0 ${theme.colors.ink}, 4px 4px 0 ${theme.colors.ink}` }}>
          ? ? ?
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene4: React.FC<{ startFrame: number; endFrame: number }> = ({ startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > endFrame - startFrame) return null;

  const zoom = interpolate(localFrame, [0, endFrame - startFrame], [1, 1.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => Math.pow(t, 2) });
  const pulse = Math.sin(localFrame * 0.6) * 18 + 30;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <CartoonBackground bgType="crimson" />
      <div style={{ transform: `scale(${zoom})`, display: "flex", flexDirection: "column", alignItems: "center", zIndex: 10 }}>
        <div style={{ position: "absolute", width: 380, height: 380, borderRadius: "50%", border: `4px solid ${theme.colors.crimson}`, boxShadow: `0 0 ${pulse}px ${theme.colors.crimson}`, opacity: 0.8 }} />
        <CartoonCharacter outfit="ai_bot" pose="scared" expression="scared" size={500} glowColor={theme.colors.crimson} />
      </div>
    </AbsoluteFill>
  );
};

export const Scene5: React.FC<{ startFrame: number; endFrame: number }> = ({ startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > endFrame - startFrame) return null;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <CartoonBackground bgType="lab" />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", zIndex: 10 }}>
        <CartoonCharacter outfit="ai_bot" pose="puppet" expression="neutral" size={480} glowColor={theme.colors.cyan} />

        <div style={{ position: "absolute", top: 130, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <div style={{ position: "relative", fontFamily: theme.fonts.heading, fontSize: 34, fontWeight: 900, color: theme.colors.crimson, background: "rgba(220, 38, 38, 0.2)", padding: "14px 28px", borderRadius: 18, border: `3px solid ${theme.colors.crimson}`, boxShadow: `0 0 30px ${theme.colors.crimsonGlow}` }}>
            MIND READING
            <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 5, background: theme.colors.crimson, transform: "rotate(-8deg)" }} />
          </div>

          <div style={{ fontFamily: theme.fonts.heading, fontSize: 22, fontWeight: 800, color: theme.colors.cyan, background: "rgba(6, 182, 212, 0.2)", padding: "12px 24px", borderRadius: 16, border: `3px solid ${theme.colors.cyan}`, boxShadow: `0 0 30px ${theme.colors.cyanGlow}` }}>
            BEHAVIORAL DATA WEB
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene6: React.FC<{ startFrame: number; endFrame: number }> = ({ startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > endFrame - startFrame) return null;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <CartoonBackground bgType="desk" />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", zIndex: 10 }}>
        <CartoonCharacter outfit="hoodie" pose="typing" expression="thinking" size={480} glowColor={theme.colors.cyan} />

        <div style={{ position: "absolute", top: 150, width: "82%", maxWidth: 620, background: "rgba(15, 23, 42, 0.92)", border: `3px solid ${theme.colors.cyan}`, borderRadius: 22, padding: "18px 26px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: `0 0 35px ${theme.colors.cyanGlow}` }}>
          <span style={{ fontFamily: theme.fonts.body, color: theme.colors.white, fontSize: 19, fontWeight: 600 }}>
            How to build a neural network...
          </span>
          <div style={{ background: theme.colors.cyan, color: theme.colors.ink, padding: "10px 18px", borderRadius: 14, fontFamily: theme.fonts.heading, fontWeight: 800, fontSize: 15 }}>
            SEARCH
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene7: React.FC<{ startFrame: number; endFrame: number }> = ({ startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > endFrame - startFrame) return null;

  const pulseQ = Math.sin(localFrame * 0.35) * 12 + 45;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <CartoonBackground bgType="split" />
      <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 50, zIndex: 10 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <CartoonCharacter outfit="hoodie" pose="puppet" expression="neutral" size={380} glowColor={theme.colors.skyTop} />
          <span style={{ fontFamily: theme.fonts.heading, color: theme.colors.white, fontSize: 24, fontWeight: 900, marginTop: -15, textShadow: "0 2px 8px rgba(0,0,0,0.8)" }}>HUMAN</span>
        </div>

        <div style={{ fontFamily: theme.fonts.heading, fontSize: 80, fontWeight: 900, color: theme.colors.yellow, textShadow: `0 0 ${pulseQ}px ${theme.colors.yellow}, -3px -3px 0 ${theme.colors.ink}, 3px -3px 0 ${theme.colors.ink}, -3px 3px 0 ${theme.colors.ink}, 3px 3px 0 ${theme.colors.ink}` }}>
          VS
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <CartoonCharacter outfit="ai_bot" pose="puppet" expression="shocked" size={380} glowColor={theme.colors.crimson} />
          <span style={{ fontFamily: theme.fonts.heading, color: theme.colors.cyan, fontSize: 24, fontWeight: 900, marginTop: -15, textShadow: "0 2px 8px rgba(0,0,0,0.8)" }}>AI</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Scene8: React.FC<{ startFrame: number; endFrame: number }> = ({ startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > endFrame - startFrame) return null;

  const finalScale = interpolate(localFrame, [0, endFrame - startFrame], [1, 1.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => 1 - Math.pow(1 - t, 3) });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <CartoonBackground bgType="spotlight" />
      <div style={{ transform: `scale(${finalScale})`, display: "flex", flexDirection: "column", alignItems: "center", zIndex: 10 }}>
        {/* Glowing data strings above */}
        <div style={{ position: "absolute", top: 100, display: "flex", gap: 24 }}>
          {[...Array(5)].map((_, i) => (
            <div key={i} style={{ width: 6, height: 70 + Math.sin(localFrame * 0.25 + i) * 30, background: theme.colors.cyan, boxShadow: `0 0 20px ${theme.colors.cyan}`, borderRadius: 3 }} />
          ))}
        </div>

        <CartoonCharacter outfit="hoodie" pose="thinking" expression="thinking" size={500} glowColor={theme.colors.yellow} />
      </div>
    </AbsoluteFill>
  );
};
