"use client";

import React, { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ChevronDown, Clock, Compass, RotateCcw, Thermometer } from "lucide-react";
import { PortMidnightBackdrop } from "./PortMidnightBackdrop";
import { ThreeReeferContainer } from "./ThreeReeferContainer";
import { SharedTelemetry } from "./CryoSalvageLanding";
import { Lang } from "@/lib/i18n";

interface Props {
  lang: Lang;
  telemetry: SharedTelemetry;
}

export function HeroSection({ lang, telemetry }: Props) {
  const [resetCount, setResetCount] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Cinematic scroll-linked depth & handoff
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.1]);
  const copyY = useTransform(scrollYProgress, [0, 1], ["0px", "40px"]);
  const twinY = useTransform(scrollYProgress, [0, 1], ["0px", "-28px"]);
  const conduitOpacity = useTransform(scrollYProgress, [0, 0.7], [0.45, 1]);

  const hh = String(Math.floor(telemetry.interveneSecs / 3600)).padStart(2, "0");
  const mm = String(Math.floor((telemetry.interveneSecs % 3600) / 60)).padStart(2, "0");
  const ss = String(telemetry.interveneSecs % 60).padStart(2, "0");

  return (
    <section
      ref={sectionRef}
      id="overview"
      className="relative min-h-screen flex flex-col justify-center pt-28 pb-16 sm:pt-28 sm:pb-20 overflow-hidden bg-[#081525]"
    >
      {/* Real photorealistic blue-hour port depth clearly visible beneath the live animated overlay */}
      <motion.div
        aria-hidden="true"
        style={{
          y: bgY,
          scale: bgScale,
          backgroundImage: `url('${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/hero-port.jpg')`,
        }}
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-95"
      />
      {/* Clean directional readability scrim ONLY behind the left copy — leaves the right port vivid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(100deg, rgba(8, 21, 37, 0.86) 0%, rgba(8, 21, 37, 0.56) 38%, rgba(8, 21, 37, 0.14) 68%, rgba(8, 21, 37, 0.24) 100%)",
        }}
      />

      <PortMidnightBackdrop />

      {/* Subtle bottom transition + hairline divider into Live Agent navy surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#081525] via-[#081525]/70 to-transparent z-[1]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#08B4CB]/22 to-transparent z-[2]"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* LEFT (~42%): Headline + Supporting Sentence + Primary CTA */}
        <motion.div
          style={{ y: copyY }}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#08B4CB]/28 bg-[#102640]/78 backdrop-blur-sm px-3.5 py-1.5 font-mono text-[10.5px] sm:text-[11px] font-semibold tracking-[0.16em] text-[#08B4CB] shadow-[inset_0_1px_0_rgba(244,247,250,0.06)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#08B4CB] shadow-[0_0_8px_rgba(8,180,203,0.8)]" />
            {lang === "ar" ? "رصد · قرار · تنسيق · إنقاذ" : "DETECT · DECIDE · COORDINATE · RESCUE"}
          </div>

          <h1 className="font-display text-[40px] sm:text-5xl lg:text-[58px] font-bold leading-[1.04] tracking-[-0.032em] text-[#F4F7FA]">
            {lang === "ar" ? (
              <>
                وكيل ذكي واحد.
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#08B4CB] to-[#2563EB]">
                  من الخطر إلى
                  <br />
                  الإنقاذ.
                </span>
              </>
            ) : (
              <>
                One AI Agent.
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#08B4CB] to-[#2563EB]">
                  From Risk to
                  <br />
                  Rescue.
                </span>
              </>
            )}
          </h1>

          <p className="text-[15px] sm:text-base text-[#DFE9F1]/80 leading-[1.65] max-w-[42ch]">
            {lang === "ar"
              ? "يرصد مخاطر التبريد وينسّق التأمين والتفاوض والجمارك تلقائياً قبل تلف الشحنة — بموافقة بشرية."
              : "Autonomous cold-chain recovery across insurance, buyer negotiation, and customs—with dual human approval."}
          </p>

          <div className="pt-1.5">
            <a
              href="#mission-control"
              className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#08B4CB] to-[#2563EB] px-6 py-3.5 text-sm font-bold tracking-[0.01em] text-[#081525] shadow-[inset_0_1px_0_rgba(244,247,250,0.34),0_8px_26px_rgba(8,180,203,0.26)] hover:shadow-[inset_0_1px_0_rgba(244,247,250,0.44),0_12px_34px_rgba(8,180,203,0.4)] hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08B4CB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#081525]"
            >
              <span>{lang === "ar" ? "شاهد الوكيل يعمل" : "Watch the Agent in Action"}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
            </a>
          </div>
        </motion.div>

        {/* RIGHT (~58%): Stabilized Interactive White 3D Refrigerated Container */}
        <motion.div
          style={{ y: twinY }}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7 flex flex-col"
        >
          <div className="relative">
            {/* Compact Synchronized Telemetry HUD Chips (Stacked cleanly on 390px mobile, floating on sm+) */}
            <div className="flex flex-wrap items-stretch justify-between gap-2 mb-3 sm:mb-0 sm:block">
              <div className="bg-[#081525]/78 backdrop-blur-xl border border-[#08B4CB]/26 shadow-[inset_0_1px_0_rgba(244,247,250,0.08),0_10px_28px_rgba(8,21,37,0.46)] sm:absolute sm:top-2 sm:left-3 z-10 rounded-xl px-3.5 py-2 pointer-events-none flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-[#08B4CB] ring-4 ring-[#08B4CB]/15 shrink-0" />
                <div className="leading-tight">
                  <div className="font-mono text-xs font-bold tracking-[0.04em] text-[#F4F7FA]">
                    {telemetry.containerId}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] sm:text-[10.5px] tracking-[0.06em] text-[#08B4CB] tabular-nums">
                    ${telemetry.cargoValueUsd.toLocaleString()} · JEBEL ALI
                  </div>
                </div>
              </div>

              <div className="bg-[#081525]/78 backdrop-blur-xl border border-[#08B4CB]/26 shadow-[inset_0_1px_0_rgba(244,247,250,0.08),0_10px_28px_rgba(8,21,37,0.46)] sm:absolute sm:top-2 sm:right-3 z-10 rounded-xl px-3.5 py-2 pointer-events-none flex items-center gap-3">
                <div
                  className="flex items-center gap-1.5 font-mono text-xs sm:text-[13px] font-bold tracking-[0.02em] text-[#E5A32B] tabular-nums"
                  title="Simulated container temperature"
                >
                  <Thermometer className="h-3.5 w-3.5 shrink-0" />
                  {telemetry.liveTemp.toFixed(1)}°C
                </div>
                <span className="h-4 w-px bg-[#F4F7FA]/15" />
                <div
                  className="flex items-center gap-1.5 font-mono text-xs sm:text-[13px] font-bold tracking-[0.02em] text-[#F4F7FA] tabular-nums"
                  title="Time remaining to intervene"
                >
                  <Clock className="h-3.5 w-3.5 text-[#08B4CB] shrink-0" />
                  {hh}:{mm}:{ss}
                </div>
              </div>
            </div>

            <ThreeReeferContainer
              state="cyan"
              viewMode="exterior"
              zoomLevel={0.92}
              interactive={true}
              resetSignal={resetCount}
              className="w-full h-[360px] sm:h-[460px] lg:h-[500px]"
            />
          </div>

          {/* Interaction Controls Placed Cleanly Outside Model Bounding Area */}
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[10.5px] font-mono tracking-[0.12em] uppercase text-[#DFE9F1]/65">
            <span>
              {lang === "ar"
                ? "اسحب للتدوير · مرّر للتقريب · محاكاة حية"
                : "DRAG TO ROTATE · SCROLL TO ZOOM · LIVE SIMULATION"}
            </span>
            <button
              type="button"
              onClick={() => setResetCount((c) => c + 1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#F4F7FA]/14 bg-[#102640]/72 hover:bg-[#102640] hover:border-[#08B4CB]/40 px-2.5 py-1 text-[11px] font-sans font-medium normal-case tracking-normal text-[#F4F7FA] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08B4CB]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#081525] cursor-pointer"
              aria-label="Reset 3D camera view"
            >
              <RotateCcw className="h-3 w-3 text-[#08B4CB]" />
              <span>{lang === "ar" ? "إعادة ضبط" : "Reset View"}</span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Subtle CryoSalvage Maritime Corridor & Identity Bar + Live Conduit into Live Agent */}
      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full mt-10 sm:mt-12 pt-4 border-t border-[#F4F7FA]/10 flex flex-wrap items-center justify-between gap-3 font-mono text-[10.5px] tracking-[0.12em] uppercase text-[#DFE9F1]/65">
        <div className="flex items-center gap-2">
          <Compass className="h-3.5 w-3.5 text-[#08B4CB] shrink-0" />
          <span dir="ltr">MOMBASA → SUEZ → JEBEL ALI HUB</span>
        </div>
        <div dir="ltr" className="flex items-center gap-4 tabular-nums">
          <span className="hidden sm:inline">25.0045° N · 55.0608° E</span>
          <span className="inline-flex items-center gap-1.5 text-[#08B4CB]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#08B4CB] animate-pulse" />
            {lang === "ar" ? "مراقبة سلسلة التبريد · مباشر" : "COLD-CHAIN WATCH · SIMULATED"}
          </span>
        </div>
      </div>

      {/* Animated Vertical Telemetry Conduit bridging Hero -> Live Agent AI Core */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: conduitOpacity }}
        className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 z-10 h-14 w-px bg-gradient-to-b from-transparent via-[#08B4CB]/60 to-[#08B4CB]"
      />

      <a
        href="#mission-control"
        aria-label="Scroll to Agent Mission Control"
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 rounded-full bg-[#081525]/80 border border-[#08B4CB]/30 p-1.5 text-[#08B4CB] hover:bg-[#08B4CB]/15 hover:translate-y-0.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08B4CB]/80"
      >
        <ChevronDown className="h-4 w-4" />
      </a>
    </section>
  );
}
