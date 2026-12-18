"use client";

import React, { useEffect, useRef } from "react";

export function PortMidnightBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: MouseEvent) => {
      mouseRef.current.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseRef.current.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    // Floating Arctic ice micro-particles
    const particles = Array.from({ length: 58 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.6,
      vx: (Math.random() - 0.5) * 0.00018,
      vy: -0.00008 - Math.random() * 0.00018,
      a: 0.12 + Math.random() * 0.35,
    }));

    // Distant cargo vessels gliding slowly across the horizon
    const ships = [
      { x: 0.18, speed: 0.000035, scale: 0.75 },
      { x: 0.68, speed: -0.000028, scale: 1.0 },
      { x: 0.92, speed: -0.000018, scale: 0.55 },
    ];

    // Port gantry cranes along right horizon
    const cranes = [0.58, 0.64, 0.71, 0.77, 0.85, 0.91];

    const render = (t: number) => {
      const time = t * 0.001;
      mouseRef.current.x += (mouseRef.current.tx - mouseRef.current.x) * 0.04;
      mouseRef.current.y += (mouseRef.current.ty - mouseRef.current.y) * 0.04;
      const px = mouseRef.current.x;
      const py = mouseRef.current.y;

      const horizonY = height * 0.64 + py * 10;

      // 1. Blue-hour midnight sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, "#061530");
      skyGrad.addColorStop(0.55, "#0B2044");
      skyGrad.addColorStop(1, "#123266");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, horizonY);

      // Subtle atmospheric cyan-blue volumetric glow on right side (behind 3D container)
      const rightGlow = ctx.createRadialGradient(
        width * 0.74 - px * 18,
        height * 0.48 - py * 12,
        20,
        width * 0.74 - px * 18,
        height * 0.48 - py * 12,
        width * 0.42
      );
      rightGlow.addColorStop(0, "rgba(6, 182, 212, 0.12)");
      rightGlow.addColorStop(0.45, "rgba(37, 99, 235, 0.06)");
      rightGlow.addColorStop(1, "rgba(3, 11, 20, 0)");
      ctx.fillStyle = rightGlow;
      ctx.fillRect(0, 0, width, height);

      // 2. Distant Jebel Ali port gantry cranes & stacked container silhouettes
      ctx.save();
      ctx.translate(-px * 12, 0);
      cranes.forEach((cxRatio, idx) => {
        const cx = width * cxRatio;
        const h = 42 + (idx % 3) * 14;
        ctx.strokeStyle = "rgba(145, 169, 191, 0.15)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        // Legs
        ctx.moveTo(cx - 7, horizonY);
        ctx.lineTo(cx - 4, horizonY - h);
        ctx.moveTo(cx + 7, horizonY);
        ctx.lineTo(cx + 4, horizonY - h);
        // Horizontal boom
        ctx.moveTo(cx - 24, horizonY - h * 0.72);
        ctx.lineTo(cx + 26, horizonY - h * 0.84);
        // Support cable
        ctx.moveTo(cx, horizonY - h);
        ctx.lineTo(cx + 24, horizonY - h * 0.83);
        ctx.stroke();

        // Warm industrial beacon light at crane peak
        const pulse = 0.55 + 0.45 * Math.sin(time * 1.8 + idx * 1.3);
        ctx.fillStyle = `rgba(245, 158, 11, ${0.42 * pulse})`;
        ctx.beginPath();
        ctx.arc(cx, horizonY - h, 1.8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Stacked terminal container blocks
      ctx.fillStyle = "rgba(9, 27, 46, 0.82)";
      ctx.fillRect(width * 0.52, horizonY - 12, width * 0.44, 12);
      ctx.restore();

      // 3. Dark Ocean Surface + shimmering reflections
      const seaGrad = ctx.createLinearGradient(0, horizonY, 0, height);
      seaGrad.addColorStop(0, "#0E2754");
      seaGrad.addColorStop(0.35, "#081D3F");
      seaGrad.addColorStop(1, "#081D3F");
      ctx.fillStyle = seaGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      // Subtle horizon line
      ctx.strokeStyle = "rgba(6, 182, 212, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      // Slowly moving cargo ships + water light reflections
      ships.forEach((ship, sIdx) => {
        ship.x += ship.speed;
        if (ship.x > 1.15) ship.x = -0.15;
        if (ship.x < -0.15) ship.x = 1.15;

        const sx = ship.x * width - px * (16 * ship.scale);
        const sy = horizonY + (sIdx === 1 ? 14 : 4);
        const sw = 68 * ship.scale;
        const sh = 11 * ship.scale;

        // Hull
        ctx.fillStyle = "rgba(6, 17, 30, 0.92)";
        ctx.beginPath();
        ctx.moveTo(sx - sw / 2, sy);
        ctx.lineTo(sx + sw / 2, sy);
        ctx.lineTo(sx + sw / 2 - 6, sy + sh * 0.45);
        ctx.lineTo(sx - sw / 2 + 5, sy + sh * 0.45);
        ctx.closePath();
        ctx.fill();

        // Container stack on ship
        ctx.fillStyle = "rgba(16, 38, 59, 0.85)";
        ctx.fillRect(sx - sw * 0.34, sy - sh * 0.65, sw * 0.56, sh * 0.65);

        // Navigation light + shimmer reflection in water
        ctx.fillStyle = "rgba(6, 182, 212, 0.55)";
        ctx.fillRect(sx + sw * 0.24, sy - sh * 0.85, 2.2, 2.2);

        for (let r = 1; r <= 6; r++) {
          const ry = sy + r * 6 + Math.sin(time * 2 + r + sIdx) * 1.2;
          const rw = (14 - r * 1.4) * ship.scale;
          ctx.fillStyle = `rgba(6, 182, 212, ${0.09 / r})`;
          ctx.fillRect(sx - rw / 2 + Math.sin(time + r) * 3, ry, rw, 1.3);
        }
      });

      // Ocean wave ripples
      for (let i = 0; i < 18; i++) {
        const y = horizonY + 18 + Math.pow(i / 18, 1.6) * (height - horizonY - 24);
        const xOff = Math.sin(time * 0.6 + i * 0.8) * 28;
        ctx.strokeStyle = `rgba(6, 182, 212, ${0.035 + (i / 18) * 0.02})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(width * 0.45 + xOff, y);
        ctx.lineTo(width * 0.92 + xOff, y);
        ctx.stroke();
      }

      // 4. Animated maritime tracking arcs across the bay
      ctx.save();
      ctx.strokeStyle = "rgba(6, 182, 212, 0.11)";
      ctx.setLineDash([4, 7]);
      ctx.lineDashOffset = -time * 16;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(width * 0.12, horizonY + 90);
      ctx.quadraticCurveTo(width * 0.48, horizonY - 40, width * 0.82, horizonY + 35);
      ctx.stroke();
      ctx.restore();

      // 5. Cold atmospheric mist drifting softly across horizon
      const mistGrad = ctx.createLinearGradient(0, horizonY - 60, 0, horizonY + 90);
      mistGrad.addColorStop(0, "rgba(6, 182, 212, 0)");
      mistGrad.addColorStop(0.5, "rgba(145, 169, 191, 0.055)");
      mistGrad.addColorStop(1, "rgba(3, 11, 20, 0)");
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, horizonY - 60, width, 150);

      // 6. Floating Arctic ice particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -0.02) {
          p.y = 1.02;
          p.x = Math.random();
        }
        if (p.x < 0) p.x = 1;
        if (p.x > 1) p.x = 0;

        ctx.fillStyle = `rgba(242, 250, 255, ${p.a})`;
        ctx.beginPath();
        ctx.arc(p.x * width - px * 22, p.y * height - py * 14, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // 7. Calm dark vignette on left side so hero typography has crisp contrast
      const leftCalm = ctx.createLinearGradient(0, 0, width * 0.56, 0);
      leftCalm.addColorStop(0, "rgba(3, 11, 20, 0.88)");
      leftCalm.addColorStop(0.65, "rgba(3, 11, 20, 0.58)");
      leftCalm.addColorStop(1, "rgba(3, 11, 20, 0)");
      ctx.fillStyle = leftCalm;
      ctx.fillRect(0, 0, width * 0.56, height);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}
