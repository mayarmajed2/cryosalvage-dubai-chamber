"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ChevronDown, Clock, RotateCcw, Thermometer } from "lucide-react";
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

  const hh = String(Math.floor(telemetry.interveneSecs / 3600)).padStart(2, "0");
  const mm = String(Math.floor((telemetry.interveneSecs % 3600) / 60)).padStart(2, "0");
  const ss = String(telemetry.interveneSecs % 60).padStart(2, "0");

  return (
    <section
      id="overview"
      className="relative min-h-screen flex items-center pt-24 pb-16 overflow-hidden bg-[#081525]"
    >
      <PortMidnightBackdrop />

      {/* Subtle bottom transition into Live Agent navy surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#081525] to-transparent z-[1]"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* LEFT (~42%): Headline + Supporting Sentence + Primary CTA */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#08B4CB]/30 bg-[#102640]/80 px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.14em] text-[#08B4CB]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#08B4CB]" />
            {lang === "ar" ? "رصد · قرار · تنسيق · إنقاذ" : "DETECT · DECIDE · COORDINATE · RESCUE"}
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-bold leading-[1.06] tracking-[-0.03em] text-[#F4F7FA]">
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

          <p className="text-sm sm:text-base text-[#B0C5DF] leading-relaxed max-w-md">
            {lang === "ar"
              ? "يرصد مخاطر التبريد وينسّق التأمين والتفاوض والجمارك تلقائياً قبل تلف الشحنة — بموافقة بشرية."
              : "Autonomous cold-chain recovery across insurance, buyer negotiation, and customs—with dual human approval."}
          </p>

          <div className="pt-1">
            <a
              href="#mission-control"
              className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#08B4CB] to-[#2563EB] px-6 py-3.5 text-sm font-bold text-[#081525] shadow-[0_8px_26px_rgba(8,180,203,0.24)] hover:shadow-[0_12px_34px_rgba(8,180,203,0.36)] hover:-translate-y-0.5 transition-all"
            >
              <span>{lang === "ar" ? "شاهد الوكيل يعمل" : "Watch the Agent in Action"}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
            </a>
          </div>
        </motion.div>

        {/* RIGHT (~58%): Stabilized Interactive White 3D Refrigerated Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7 flex flex-col"
        >
          <div className="relative">
            {/* Compact Synchronized Telemetry HUD Chips (Stacked cleanly on 390px mobile, floating on sm+) */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2 sm:mb-0 sm:block">
              <div className="bg-[#102640]/82 backdrop-blur-md border border-[#08B4CB]/25 shadow-[0_8px_24px_rgba(8,21,37,0.4)] sm:absolute sm:top-2 sm:left-3 z-10 rounded-xl px-3 py-1.5 sm:px-3.5 sm:py-2 pointer-events-none flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#08B4CB]" />
                <div>
                  <div className="font-mono text-xs font-bold text-[#F4F7FA]">
                    {telemetry.containerId}
                  </div>
                  <div className="font-mono text-[10px] sm:text-[11px] text-[#08B4CB]">
                    ${telemetry.cargoValueUsd.toLocaleString()} · JEBEL ALI
                  </div>
                </div>
              </div>

              <div className="bg-[#102640]/82 backdrop-blur-md border border-[#08B4CB]/25 shadow-[0_8px_24px_rgba(8,21,37,0.4)] sm:absolute sm:top-2 sm:right-3 z-10 rounded-xl px-3 py-1.5 sm:px-3.5 sm:py-2 pointer-events-none flex items-center gap-2.5 sm:gap-3">
                <div
                  className="flex items-center gap-1.5 font-mono text-xs sm:text-sm font-bold text-[#E5A32B]"
                  title="Simulated container temperature"
                >
                  <Thermometer className="h-3.5 w-3.5" />
                  {telemetry.liveTemp.toFixed(1)}°C
                </div>
                <span className="h-4 w-px bg-white/15" />
                <div
                  className="flex items-center gap-1.5 font-mono text-xs sm:text-sm font-bold text-[#F4F7FA]"
                  title="Time remaining to intervene"
                >
                  <Clock className="h-3.5 w-3.5 text-[#08B4CB]" />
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
          <div className="mt-2 flex items-center justify-center gap-4 text-[11px] font-mono tracking-wider uppercase text-[#B0C5DF]/80">
            <span>
              {lang === "ar"
                ? "اسحب للتدوير · مرّر للتقريب · محاكاة حية"
                : "DRAG TO ROTATE · SCROLL TO ZOOM · LIVE SIMULATION"}
            </span>
            <button
              type="button"
              onClick={() => setResetCount((c) => c + 1)}
              className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-[#102640]/70 hover:bg-[#153865] px-2.5 py-1 text-[11px] font-sans font-medium normal-case tracking-normal text-[#F4F7FA] transition cursor-pointer"
              aria-label="Reset 3D camera view"
            >
              <RotateCcw className="h-3 w-3 text-[#08B4CB]" />
              <span>{lang === "ar" ? "إعادة ضبط" : "Reset View"}</span>
            </button>
          </div>
        </motion.div>
      </div>

      <a
        href="#mission-control"
        aria-label="Scroll to Agent Mission Control"
        className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 text-[#B0C5DF]/70 hover:text-[#08B4CB] transition"
      >
        <ChevronDown className="h-5 w-5" />
      </a>
    </section>
  );
}
