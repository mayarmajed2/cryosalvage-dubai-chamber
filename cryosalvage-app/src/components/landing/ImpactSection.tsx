"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { COPY, Lang } from "@/lib/i18n";

interface Props {
  lang: Lang;
}

function AnimatedCounter({
  value,
  prefix = "",
  suffix = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    const duration = 1100;
    const start = performance.now();
    const isFloat = !Number.isInteger(value);

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const cur = value * eased;
      setDisplay(isFloat ? Number(cur.toFixed(1)) : Math.round(cur));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, value]);

  return (
    <span ref={ref}>
      {prefix}
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

export function ImpactSection({ lang }: Props) {
  const t = COPY[lang].impact;
  const heroMetric = t.metrics[0];
  const secondaryMetrics = t.metrics.slice(1);

  return (
    <section
      id="impact"
      className="scroll-mt-20 relative min-h-[640px] py-24 sm:py-32 overflow-hidden bg-[#081525] text-[#F4F7FA]"
    >
      {/* Photorealistic Golden-Hour Aerial Container Terminal */}
      <motion.div
        aria-hidden="true"
        initial={{ scale: 1.02 }}
        animate={{ scale: [1.02, 1.05, 1.02] }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/jebel-ali-aerial.jpg')" }}
      />

      {/* Localized Contrast Scrim Preserving Natural Sea & Port Colors */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(105deg, rgba(8, 21, 37, 0.88) 0%, rgba(8, 21, 37, 0.62) 52%, rgba(8, 21, 37, 0.36) 100%)",
        }}
      />
      {/* Top & bottom seamless transitions into deep navy sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#081525] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#081525] to-transparent"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 flex flex-col justify-between gap-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-6 space-y-5">
            <p className="inline-flex items-center gap-2.5 font-mono text-xs font-semibold tracking-[0.2em] text-[#08B4CB] uppercase">
              <span className="h-px w-5 bg-[#08B4CB]" />
              {t.eyebrow}
            </p>

            <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-[#F4F7FA] leading-[1.04]">
              {t.headlineTop}
              <br />
              {t.headlineBottom}
            </h2>

            <p className="text-base text-[#F4F7FA]/85 leading-relaxed max-w-md">{t.subtext}</p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-6 lg:text-right space-y-2"
          >
            <div className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#B0C5DF]">
              {heroMetric.label}
            </div>
            <div className="font-display text-6xl sm:text-8xl lg:text-[104px] font-bold tracking-[-0.04em] leading-none text-[#F4F7FA] drop-shadow-[0_6px_24px_rgba(8,21,37,0.45)]">
              <AnimatedCounter
                value={heroMetric.value}
                prefix={heroMetric.prefix}
                suffix={heroMetric.suffix}
              />
            </div>
          </motion.div>
        </div>

        {/* Clean Horizontal Metrics Row + Single Consolidated Illustrative Disclosure */}
        <div className="pt-9 border-t border-white/25 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-10">
            {secondaryMetrics.map((m, idx) => (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="space-y-1.5"
              >
                <div className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F7FA]">
                  <AnimatedCounter value={m.value} prefix={m.prefix} suffix={m.suffix} />
                </div>
                <div className="text-sm font-medium text-[#F4F7FA]/90">{m.label}</div>
              </motion.div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-white/10 font-mono text-[11px] tracking-wide uppercase text-[#B0C5DF]/85">
            <span>{t.disclaimer}</span>
            <span className="shrink-0">25.0045° N · 55.0608° E · JEBEL ALI CORRIDOR</span>
          </div>
        </div>
      </div>
    </section>
  );
}
