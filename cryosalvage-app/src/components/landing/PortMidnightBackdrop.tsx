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

    // Restrained, atmospheric floating Arctic ice particles
    const particles = Array.from({ length: 54 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: i % 4 === 0 ? 1.5 : 0.9,
      vx: (Math.random() - 0.5) * 0.00014,
      vy: -0.0001 - Math.random() * 0.00014,
      a: 0.14 + Math.random() * 0.28,
      cyan: i % 3 === 0,
      depth: i % 2 === 0 ? 12 : 22,
    }));

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      mouseRef.current.x += (mouseRef.current.tx - mouseRef.current.x) * 0.04;
      mouseRef.current.y += (mouseRef.current.ty - mouseRef.current.y) * 0.04;
      const px = mouseRef.current.x;
      const py = mouseRef.current.y;

      const hubX = width * 0.72 - px * 14;
      const hubY = height * 0.48 - py * 10;
      const horizonY = height * 0.72 + py * 6;

      // 1. Clean studio volumetric cyan halo directly behind the 3D container
      const halo = ctx.createRadialGradient(hubX, hubY, 20, hubX, hubY, width * 0.34);
      halo.addColorStop(0, "rgba(8, 180, 203, 0.18)");
      halo.addColorStop(0.5, "rgba(37, 99, 235, 0.07)");
      halo.addColorStop(1, "rgba(8, 21, 37, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);

      // 2. Single whisper-clean animated maritime horizon wave (zero clutter over the 3D model)
      ctx.save();
      ctx.strokeStyle = "rgba(8, 180, 203, 0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 24) {
        const y = horizonY + Math.sin(x * 0.004 + time * 0.7) * 6;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // 3. Soft floating Arctic micro-particles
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
          p.y * height - py * (p.depth * 0.5),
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
