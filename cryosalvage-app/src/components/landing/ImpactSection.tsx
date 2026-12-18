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
    <span ref={ref} className="tabular-nums">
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
      className="scroll-mt-20 relative min-h-[640px] py-24 sm:py-32 lg:py-36 overflow-hidden bg-[#081525] text-[#F4F7FA]"
    >
      {/* Photorealistic Golden-Hour Aerial Container Terminal */}
      <motion.div
        aria-hidden="true"
        initial={{ scale: 1.02 }}
        animate={{ scale: [1.02, 1.05, 1.02] }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/jebel-ali-aerial.jpg')` }}
      />

      {/* Localized Contrast Scrims Preserving Natural Sea & Golden-Hour Port Tones */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(105deg, rgba(8, 21, 37, 0.86) 0%, rgba(8, 21, 37, 0.50) 48%, rgba(8, 21, 37, 0.24) 100%)",
        }}
      />
      {/* Localized radial cushion behind hero metric ($42.8M) for magazine-grade legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 46% 42% at 78% 42%, rgba(8, 21, 37, 0.58) 0%, rgba(8, 21, 37, 0.18) 58%, rgba(8, 21, 37, 0) 100%)",
        }}
      />
      {/* Top & bottom seamless transitions + hairline dividers into deep navy sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#081525] via-[#081525]/55 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F4F7FA]/12 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#081525] via-[#081525]/76 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#08B4CB]/22 to-transparent"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 flex flex-col justify-between gap-14 sm:gap-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          <div className="lg:col-span-6 space-y-5">
            <p className="inline-flex items-center gap-2.5 font-mono text-[11px] font-semibold tracking-[0.22em] text-[#08B4CB] uppercase">
              <span className="h-px w-6 bg-[#08B4CB]/90" />
              {t.eyebrow}
            </p>

            <h2 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-[-0.03em] text-[#F4F7FA] leading-[1.03] drop-shadow-[0_4px_20px_rgba(8,21,37,0.45)]">
              {t.headlineTop}
              <br />
              {t.headlineBottom}
            </h2>

            <p className="text-[15px] sm:text-base text-[#DFE9F1]/88 leading-[1.65] max-w-[42ch] drop-shadow-[0_2px_10px_rgba(8,21,37,0.5)]">
              {t.subtext}
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-6 lg:text-right space-y-2.5"
          >
            <div className="inline-flex lg:justify-end items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DFE9F1]/88 drop-shadow-[0_2px_10px_rgba(8,21,37,0.65)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#119C76]" />
              {heroMetric.label}
            </div>
            <div className="font-display text-[58px] sm:text-8xl lg:text-[108px] font-bold tracking-[-0.045em] leading-[0.95] text-[#F4F7FA] drop-shadow-[0_8px_28px_rgba(8,21,37,0.65)]">
              <AnimatedCounter
                value={heroMetric.value}
                prefix={heroMetric.prefix}
                suffix={heroMetric.suffix}
              />
            </div>
          </motion.div>
        </div>

        {/* Clean Horizontal Metrics Row + Single Consolidated Illustrative Disclosure */}
        <div className="pt-9 border-t border-[#F4F7FA]/22 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-7 sm:gap-0 sm:divide-x sm:divide-[#F4F7FA]/16 rtl:sm:divide-x-reverse">
            {secondaryMetrics.map((m, idx) => (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="space-y-1.5 sm:px-8 first:sm:pl-0 last:sm:pr-0 rtl:first:sm:pr-0 rtl:last:sm:pl-0"
              >
                <div className="font-display text-3xl sm:text-[38px] font-bold tracking-[-0.025em] leading-none text-[#F4F7FA] drop-shadow-[0_4px_16px_rgba(8,21,37,0.62)]">
                  <AnimatedCounter value={m.value} prefix={m.prefix} suffix={m.suffix} />
                </div>
                <div className="text-[13.5px] font-medium tracking-[0.005em] text-[#DFE9F1]/90 drop-shadow-[0_2px_10px_rgba(8,21,37,0.65)]">
                  {m.label}
                </div>
              </motion.div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-[#F4F7FA]/12 font-mono text-[10.5px] tracking-[0.08em] uppercase text-[#DFE9F1]/72">
            <span>{t.disclaimer}</span>
            <span className="shrink-0 tabular-nums">25.0045° N · 55.0608° E · JEBEL ALI CORRIDOR</span>
          </div>
        </div>
      </div>
    </section>
  );
}
