import React, { useEffect, useRef } from "react";
import { Easing, interpolate } from "remotion";

type Vec3 = [number, number, number];

/**
 * Software 3D perspective projector + painter's algorithm renderer on 2D Canvas.
 * Produces crisp low-poly 3D environments with directional lighting and shadows
 * without requiring WebGL in headless Chrome.
 */
class Scene3DProjector {
  camPos: Vec3 = [0, 2, 6];
  lookAtPos: Vec3 = [0, 1.4, -1];
  fov = 950;
  cx = 540;
  cy = 960;

  // Camera basis vectors
  private right: Vec3 = [1, 0, 0];
  private up: Vec3 = [0, 1, 0];
  private forward: Vec3 = [0, 0, -1];

  updateCamera(cam: Vec3, target: Vec3) {
    this.camPos = cam;
    this.lookAtPos = target;
    const fx = target[0] - cam[0];
    const fy = target[1] - cam[1];
    const fz = target[2] - cam[2];
    const fl = Math.hypot(fx, fy, fz) || 1;
    this.forward = [fx / fl, fy / fl, fz / fl];

    // world up = [0, 1, 0], right = forward x worldUp
    const rx = -this.forward[2];
    const ry = 0;
    const rz = this.forward[0];
    const rl = Math.hypot(rx, ry, rz) || 1;
    this.right = [rx / rl, ry / rl, rz / rl];

    // up = right x forward
    this.up = [
      this.right[1] * this.forward[2] - this.right[2] * this.forward[1],
      this.right[2] * this.forward[0] - this.right[0] * this.forward[2],
      this.right[0] * this.forward[1] - this.right[1] * this.forward[0],
    ];
  }

  project(p: Vec3): { x: number; y: number; z: number } | null {
    const dx = p[0] - this.camPos[0];
    const dy = p[1] - this.camPos[1];
    const dz = p[2] - this.camPos[2];
    const vx = dx * this.right[0] + dy * this.right[1] + dz * this.right[2];
    const vy = dx * this.up[0] + dy * this.up[1] + dz * this.up[2];
    const vz = dx * this.forward[0] + dy * this.forward[1] + dz * this.forward[2];
    if (vz <= 0.2) return null;
    const scale = this.fov / vz;
    return {
      x: this.cx + vx * scale,
      y: this.cy - vy * scale,
      z: vz,
    };
  }

  drawPoly(
    ctx: CanvasRenderingContext2D,
    pts: Vec3[],
    fill: string,
    stroke?: string,
    lineWidth = 2
  ) {
    const projected: { x: number; y: number }[] = [];
    for (const p of pts) {
      const pr = this.project(p);
      if (!pr) return;
      projected.push(pr);
    }
    ctx.beginPath();
    ctx.moveTo(projected[0].x, projected[0].y);
    for (let i = 1; i < projected.length; i++) {
      ctx.lineTo(projected[i].x, projected[i].y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = "round";
      ctx.stroke();
    }
  }

  drawBox(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    colors: { top: string; front: string; side: string },
    outline = "#1E293B"
  ) {
    const hw = w / 2;
    const hh = h / 2;
    const hd = d / 2;

    // Back-to-front faces visible from front-right-above camera
    const faces: { pts: Vec3[]; col: string }[] = [
      // Top
      {
        pts: [
          [x - hw, y + hh, z - hd],
          [x + hw, y + hh, z - hd],
          [x + hw, y + hh, z + hd],
          [x - hw, y + hh, z + hd],
        ],
        col: colors.top,
      },
      // Left or Right side depending on camera x
      this.camPos[0] >= x
        ? {
            pts: [
              [x + hw, y - hh, z - hd],
              [x + hw, y + hh, z - hd],
              [x + hw, y + hh, z + hd],
              [x + hw, y - hh, z + hd],
            ],
            col: colors.side,
          }
        : {
            pts: [
              [x - hw, y - hh, z - hd],
              [x - hw, y + hh, z - hd],
              [x - hw, y + hh, z + hd],
              [x - hw, y - hh, z + hd],
            ],
            col: colors.side,
          },
      // Front
      {
        pts: [
          [x - hw, y - hh, z + hd],
          [x + hw, y - hh, z + hd],
          [x + hw, y + hh, z + hd],
          [x - hw, y + hh, z + hd],
        ],
        col: colors.front,
      },
    ];

    // Sort faces by average depth (painter's)
    faces.sort((a, b) => {
      const za =
        a.pts.reduce((acc, p) => acc + (this.project(p)?.z ?? 0), 0) / 4;
      const zb =
        b.pts.reduce((acc, p) => acc + (this.project(p)?.z ?? 0), 0) / 4;
      return zb - za;
    });

    for (const f of faces) {
      this.drawPoly(ctx, f.pts, f.col, outline, 2.5);
    }
  }
}

/**
 * Draws the exact reference-style 2D cartoon character:
 * pure white round head with thick black outline, arched eyebrows,
 * crisp dark eyes, blue pajama shirt with stripes, and black stick limbs.
 */
function drawReferenceCharacter(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  blink: boolean,
  shockAmount: number,
  armLift: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const ink = "#111827";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Soft floor shadow beneath character
  ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
  ctx.beginPath();
  ctx.ellipse(0, 175, 55, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stick legs
  ctx.strokeStyle = ink;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-24, 72);
  ctx.lineTo(-34, 162);
  ctx.moveTo(24, 72);
  ctx.lineTo(34, 162);
  ctx.stroke();

  // Shoes
  ctx.fillStyle = "#1F2937";
  ctx.beginPath();
  ctx.ellipse(-42, 166, 20, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(42, 166, 20, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stick arms
  const handY = -12 - armLift * 45;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-44, -8);
  ctx.quadraticCurveTo(-88, 2, -96, handY);
  ctx.moveTo(44, -8);
  ctx.quadraticCurveTo(88, 2, 96, handY);
  ctx.stroke();

  // White hands
  for (const [hx, hy] of [
    [-96, handY],
    [96, handY],
  ]) {
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(hx, hy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Pajama Torso
  ctx.fillStyle = "#3B82F6";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(-48, -28, 96, 108, 18);
  ctx.fill();
  ctx.stroke();

  // Pajama stripes
  ctx.strokeStyle = "#93C5FD";
  ctx.lineWidth = 4;
  for (const sx of [-26, 0, 26]) {
    ctx.beginPath();
    ctx.moveTo(sx, -18);
    ctx.lineTo(sx, 70);
    ctx.stroke();
  }

  // White collar V
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-22, -28);
  ctx.lineTo(0, 0);
  ctx.lineTo(22, -28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pure White Round Head
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, -88, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Morning hair tuft
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(-18, -145);
  ctx.quadraticCurveTo(-6, -168, 6, -149);
  ctx.quadraticCurveTo(20, -168, 24, -142);
  ctx.closePath();
  ctx.fill();

  // Eyes & Eyebrows
  if (blink) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-30, -90);
    ctx.lineTo(-12, -90);
    ctx.moveTo(12, -90);
    ctx.lineTo(30, -90);
    ctx.stroke();
  } else {
    const browY = -112 - shockAmount * 8;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-34, browY);
    ctx.quadraticCurveTo(-21, browY - 8, -10, browY);
    ctx.moveTo(10, browY);
    ctx.quadraticCurveTo(21, browY - 8, 34, browY);
    ctx.stroke();

    ctx.fillStyle = ink;
    const eyeR = 5.5 + shockAmount * 2.5;
    ctx.beginPath();
    ctx.arc(-21, -90, eyeR, 0, Math.PI * 2);
    ctx.arc(21, -90, eyeR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mouth
  ctx.fillStyle = "#991B1B";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(0, -60, 9 + shockAmount * 3, 7 + shockAmount * 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export const Scene1Bedroom3D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const proj = new Scene3DProjector();
    const camProgress = interpolate(localFrame, [0, 165], [0, 1], {
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const camX = interpolate(camProgress, [0, 1], [1.6, 0.55], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const camY = interpolate(camProgress, [0, 1], [2.45, 2.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const camZ = interpolate(camProgress, [0, 1], [5.8, 4.3], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    proj.updateCamera([camX, camY, camZ], [0.15, 1.35, -1.2]);

    // 1. Bright outdoor sky backdrop (for window view)
    ctx.fillStyle = "#7DD3FC";
    ctx.fillRect(0, 0, 1080, 1920);

    // Distant green hill & low-poly pine trees visible through window
    ctx.fillStyle = "#4ADE80";
    ctx.fillRect(0, 610, 1080, 400);
    for (const [tx, ty, ts] of [
      [340, 625, 0.9],
      [430, 615, 1.15],
      [530, 630, 0.85],
    ]) {
      ctx.fillStyle = "#78350F";
      ctx.fillRect(tx - 6 * ts, ty - 18 * ts, 12 * ts, 22 * ts);
      ctx.fillStyle = "#16A34A";
      ctx.beginPath();
      ctx.moveTo(tx, ty - 95 * ts);
      ctx.lineTo(tx - 34 * ts, ty - 15 * ts);
      ctx.lineTo(tx + 34 * ts, ty - 15 * ts);
      ctx.closePath();
      ctx.fill();
    }

    // 2. 3D Room Floor (subdivided into quads so front edge never clips behind camera)
    for (let px = -6; px < 4.5; px += 1.5) {
      for (let pz = -3.5; pz < 3.2; pz += 1.1) {
        proj.drawPoly(
          ctx,
          [
            [px, 0, pz],
            [px + 1.5, 0, pz],
            [px + 1.5, 0, pz + 1.1],
            [px, 0, pz + 1.1],
          ],
          (Math.floor((px + 6) / 1.5) % 2 === 0) ? "#A16234" : "#93572B",
          "#6E3D19",
          2
        );
      }
    }

    // 3. 3D Back Wall around Window cutout (extends high up to y=12)
    proj.drawPoly(
      ctx,
      [
        [-8, 4.1, -3.5],
        [4.5, 4.1, -3.5],
        [4.5, 12.0, -3.5],
        [-8, 12.0, -3.5],
      ],
      "#F1EDE4"
    ); // top
    proj.drawPoly(
      ctx,
      [
        [-8, 0, -3.5],
        [4.5, 0, -3.5],
        [4.5, 2.1, -3.5],
        [-8, 2.1, -3.5],
      ],
      "#EAE4D7"
    ); // bottom
    proj.drawPoly(
      ctx,
      [
        [-8, 2.1, -3.5],
        [-2.3, 2.1, -3.5],
        [-2.3, 4.1, -3.5],
        [-8, 4.1, -3.5],
      ],
      "#EDE8DC"
    ); // left of window
    proj.drawPoly(
      ctx,
      [
        [0.4, 2.1, -3.5],
        [4.5, 2.1, -3.5],
        [4.5, 4.1, -3.5],
        [0.4, 4.1, -3.5],
      ],
      "#EDE8DC"
    ); // right of window

    // Right wall
    proj.drawPoly(
      ctx,
      [
        [4.5, 0, -3.5],
        [4.5, 0, 3.2],
        [4.5, 12.0, 3.2],
        [4.5, 12.0, -3.5],
      ],
      "#DDD6C7",
      "#94A3B8",
      2
    );

    // Baseboard trim
    proj.drawPoly(
      ctx,
      [
        [-6, 0, -3.48],
        [4.5, 0, -3.48],
        [4.5, 0.24, -3.48],
        [-6, 0.24, -3.48],
      ],
      "#6E3D19"
    );

    // 3D Window frame
    proj.drawBox(ctx, -0.95, 2.12, -3.42, 2.9, 0.14, 0.24, {
      top: "#64748B",
      front: "#475569",
      side: "#334155",
    });
    proj.drawBox(ctx, -0.95, 4.1, -3.42, 2.9, 0.14, 0.24, {
      top: "#64748B",
      front: "#475569",
      side: "#334155",
    });
    proj.drawBox(ctx, -2.32, 3.11, -3.42, 0.14, 2.0, 0.24, {
      top: "#64748B",
      front: "#475569",
      side: "#334155",
    });
    proj.drawBox(ctx, 0.42, 3.11, -3.42, 0.14, 2.0, 0.24, {
      top: "#64748B",
      front: "#475569",
      side: "#334155",
    });
    proj.drawBox(ctx, -0.95, 3.11, -3.42, 0.08, 1.95, 0.16, {
      top: "#64748B",
      front: "#475569",
      side: "#334155",
    });

    // Framed Wall Art on back wall
    proj.drawBox(ctx, 2.35, 3.2, -3.44, 1.35, 1.65, 0.1, {
      top: "#64748B",
      front: "#334155",
      side: "#1E293B",
    });
    proj.drawPoly(
      ctx,
      [
        [1.8, 2.52, -3.38],
        [2.9, 2.52, -3.38],
        [2.9, 3.88, -3.38],
        [1.8, 3.88, -3.38],
      ],
      "#BAE6FD"
    );

    // 4. 3D Bed (left-center)
    // Headboard
    proj.drawBox(ctx, -1.45, 0.95, -2.85, 2.7, 1.85, 0.18, {
      top: "#92400E",
      front: "#78350F",
      side: "#5C3515",
    });
    // Bed frame
    proj.drawBox(ctx, -1.45, 0.35, -1.15, 2.7, 0.48, 3.4, {
      top: "#92400E",
      front: "#78350F",
      side: "#5C3515",
    });
    // White mattress
    proj.drawBox(ctx, -1.45, 0.72, -1.15, 2.52, 0.38, 3.2, {
      top: "#FFFFFF",
      front: "#E2E8F0",
      side: "#CBD5E1",
    });
    // Puffy pillow
    proj.drawBox(ctx, -1.45, 0.98, -2.35, 1.25, 0.24, 0.65, {
      top: "#F8FAFC",
      front: "#CBD5E1",
      side: "#94A3B8",
    });
    // Blue blanket
    proj.drawBox(ctx, -1.45, 0.76, -0.45, 2.58, 0.42, 1.95, {
      top: "#3B82F6",
      front: "#2563EB",
      side: "#1D4ED8",
    });

    // 5. 3D Nightstand (right of bed)
    proj.drawBox(ctx, 1.45, 0.58, -2.15, 1.15, 1.15, 1.1, {
      top: "#92400E",
      front: "#78350F",
      side: "#5C3515",
    });
    // Drawer front
    proj.drawBox(ctx, 1.45, 0.78, -1.58, 0.9, 0.36, 0.06, {
      top: "#78350F",
      front: "#5C3515",
      side: "#451A03",
    });

    // 6. 3D Glowing Smartphone on Nightstand
    const phoneBob = Math.sin(localFrame * 0.12) * 0.04;
    proj.drawBox(ctx, 1.45, 1.56 + phoneBob, -2.1, 0.48, 0.82, 0.08, {
      top: "#1E293B",
      front: "#0F172A",
      side: "#020617",
    });
    // Glowing cyan screen
    const screenProj = proj.project([1.45, 1.56 + phoneBob, -2.05]);
    proj.drawPoly(
      ctx,
      [
        [1.26, 1.21 + phoneBob, -2.05],
        [1.64, 1.21 + phoneBob, -2.05],
        [1.64, 1.91 + phoneBob, -2.05],
        [1.26, 1.91 + phoneBob, -2.05],
      ],
      "#0891B2",
      "#22D3EE",
      3
    );
    if (screenProj) {
      const pulse = 0.7 + Math.sin(localFrame * 0.25) * 0.3;
      const glow = ctx.createRadialGradient(
        screenProj.x,
        screenProj.y,
        4,
        screenProj.x,
        screenProj.y,
        65 * pulse
      );
      glow.addColorStop(0, "rgba(255,255,255,0.95)");
      glow.addColorStop(0.35, "rgba(34,211,238,0.65)");
      glow.addColorStop(1, "rgba(34,211,238,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(screenProj.x, screenProj.y, 65 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. 2D Reference-Style Cartoon Character standing beside bed on the floor
    const charAnchor = proj.project([0.42, 0.72, -1.35]);
    if (charAnchor) {
      const charScale = (proj.fov / charAnchor.z) * 0.0052;
      const shockAmount = interpolate(localFrame, [55, 90], [0, 1], {
        easing: Easing.bezier(0.16, 1, 0.3, 1),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const armLift = Math.sin(localFrame * 0.08) * 0.2 + shockAmount * 0.45;
      const blink = localFrame >= 45 && localFrame <= 49;

      drawReferenceCharacter(
        ctx,
        charAnchor.x,
        charAnchor.y - Math.sin(localFrame * 0.1) * 6,
        charScale,
        blink,
        shockAmount,
        armLift
      );
    }
  }, [localFrame]);

  return (
    <canvas
      ref={canvasRef}
      width={1080}
      height={1920}
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
};
