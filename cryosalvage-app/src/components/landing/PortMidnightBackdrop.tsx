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

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

    // Bright floating Arctic ice micro-particles (two parallax depth layers)
    const particles = Array.from({ length: 78 }, (_, i) => {
      const far = i % 3 !== 0;
      return {
        x: Math.random(),
        y: Math.random(),
        r: far ? 0.9 + Math.random() * 1.1 : 1.4 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * (far ? 0.00018 : 0.00038),
        vy: -(far ? 0.00012 : 0.00028) - Math.random() * 0.00018,
        a: far ? 0.22 + Math.random() * 0.24 : 0.42 + Math.random() * 0.36,
        cyan: i % 3 === 0,
        depth: far ? 14 : 30,
      };
    });

    // Drifting cold vapor clouds across the real port water
    const mistClouds = Array.from({ length: 5 }, (_, i) => ({
      x: i / 5 + 0.05,
      yOff: (i % 3) * 32 - 18,
      w: 320 + (i % 3) * 140,
      h: 90 + (i % 2) * 40,
      speed: 0.00009 + (i % 3) * 0.000035,
      alpha: 0.08 + (i % 2) * 0.04,
    }));

    const qPoint = (
      tVal: number,
      x0: number,
      y0: number,
      cx: number,
      cy: number,
      x1: number,
      y1: number
    ) => {
      const inv = 1 - tVal;
      return {
        x: inv * inv * x0 + 2 * inv * tVal * cx + tVal * tVal * x1,
        y: inv * inv * y0 + 2 * inv * tVal * cy + tVal * tVal * y1,
      };
    };

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      mouseRef.current.x += (mouseRef.current.tx - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (mouseRef.current.ty - mouseRef.current.y) * 0.05;
      const px = mouseRef.current.x;
      const py = mouseRef.current.y;

      const horizonY = height * 0.64 + py * 8;
      const hubX = width * 0.72 - px * 16;
      const hubY = height * 0.48 - py * 10;

      // 1. Subtle volumetric cold spotlight behind the 3D container (no black wash!)
      const rightGlow = ctx.createRadialGradient(hubX, hubY, 20, hubX, hubY, width * 0.36);
      rightGlow.addColorStop(0, "rgba(8, 180, 203, 0.22)");
      rightGlow.addColorStop(0.45, "rgba(37, 99, 235, 0.09)");
      rightGlow.addColorStop(1, "rgba(8, 21, 37, 0)");
      ctx.fillStyle = rightGlow;
      ctx.fillRect(0, 0, width, height);

      // 2. Expanding maritime radar/sonar sweep rings beneath the container zone
      for (let k = 0; k < 2; k++) {
        const sonarR = 70 + ((time * 52 + k * 145) % 290);
        const sonarAlpha = Math.max(0, (1 - (sonarR - 70) / 290) * 0.32);
        ctx.save();
        ctx.strokeStyle = `rgba(8, 180, 203, ${sonarAlpha})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(hubX, horizonY + 18, sonarR * 1.35, sonarR * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Drifting cold vapor mist ribbons across the real port ocean
      mistClouds.forEach((m) => {
        if (!prefersReducedMotion) {
          m.x += m.speed;
          if (m.x > 1.25) m.x = -0.25;
        }
        const mx = m.x * width - px * 22;
        const my = horizonY + m.yOff;
        const mg = ctx.createRadialGradient(mx, my, 12, mx, my, m.w * 0.5);
        mg.addColorStop(0, `rgba(223, 233, 241, ${m.alpha})`);
        mg.addColorStop(0.55, `rgba(8, 180, 203, ${m.alpha * 0.45})`);
        mg.addColorStop(1, "rgba(8, 21, 37, 0)");
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.ellipse(mx, my, m.w * 0.55, m.h * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // 4. Crisp, unmistakable animated maritime cold-chain corridor arcs + glowing packets
      const routes = [
        {
          x0: width * 0.08,
          y0: horizonY + 120,
          cx: width * 0.44,
          cy: horizonY - 120,
          x1: width * 0.72,
          y1: horizonY + 16,
          speed: 0.22,
          color: "8, 180, 203",
          label: "JEBEL ALI HUB · 25.00°N 55.06°E",
        },
        {
          x0: width * 0.24,
          y0: horizonY + 155,
          cx: width * 0.58,
          cy: horizonY - 150,
          x1: width * 0.88,
          y1: horizonY + 4,
          speed: 0.16,
          color: "37, 99, 235",
          label: "",
        },
        {
          x0: width * 0.98,
          y0: horizonY + 95,
          cx: width * 0.80,
          cy: horizonY - 68,
          x1: width * 0.63,
          y1: horizonY + 26,
          speed: 0.26,
          color: "17, 156, 118",
          label: "",
        },
      ];

      routes.forEach((rt, rIdx) => {
        // Dashed glowing route track
        ctx.save();
        ctx.strokeStyle = `rgba(${rt.color}, 0.55)`;
        ctx.setLineDash([6, 8]);
        ctx.lineDashOffset = -time * 32;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(rt.x0, rt.y0);
        ctx.quadraticCurveTo(rt.cx, rt.cy, rt.x1, rt.y1);
        ctx.stroke();
        ctx.restore();

        // Moving luminous telemetry pulse
        const prog = (time * rt.speed + rIdx * 0.31) % 1;
        const pt = qPoint(prog, rt.x0, rt.y0, rt.cx, rt.cy, rt.x1, rt.y1);
        ctx.save();
        ctx.fillStyle = `rgba(${rt.color}, 0.32)`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#F4F7FA";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Destination hub beacon
        const pulse = 0.5 + 0.5 * Math.sin(time * 2.8 + rIdx);
        ctx.save();
        ctx.fillStyle = `rgba(${rt.color}, 0.95)`;
        ctx.beginPath();
        ctx.arc(rt.x1, rt.y1, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(${rt.color}, ${0.75 * pulse})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(rt.x1, rt.y1, 7 + pulse * 9, 0, Math.PI * 2);
        ctx.stroke();

        if (rt.label && width >= 900) {
          ctx.font = '600 10px "IBM Plex Mono", monospace';
          ctx.fillStyle = "rgba(244, 247, 250, 0.85)";
          ctx.fillText(rt.label, rt.x1 + 14, rt.y1 + 4);
        }
        ctx.restore();
      });

      // 5. Floating Arctic ice micro-particles (two parallax layers)
      particles.forEach((p) => {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -0.02) {
            p.y = 1.02;
            p.x = Math.random();
          }
          if (p.x < -0.02) p.x = 1.02;
          if (p.x > 1.02) p.x = -0.02;
        }
        ctx.fillStyle = p.cyan
          ? `rgba(8, 180, 203, ${p.a})`
          : `rgba(244, 247, 250, ${p.a})`;
        ctx.beginPath();
        ctx.arc(
          p.x * width - px * p.depth,
          p.y * height - py * (p.depth * 0.6),
          p.r,
          0,
          Math.PI * 2
        );
        ctx.fill();
      });

      if (!prefersReducedMotion) {
        animId = requestAnimationFrame((now) => drawFrame(now * 0.001));
      }
    };

    drawFrame(0);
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
