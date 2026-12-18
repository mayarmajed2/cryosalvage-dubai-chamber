"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { Lang } from "@/lib/i18n";

interface Props {
  lang: Lang;
}

export function SceneOneCargoAtRisk({ lang }: Props) {
  return (
    <section
      id="scene-risk"
      className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-[#081D3F] text-white"
    >
      {/* Photorealistic Natural Daylight Maritime Environment */}
      <motion.div
        aria-hidden="true"
        initial={{ scale: 1.02 }}
        animate={{ scale: [1.02, 1.06, 1.02] }}
        transition={{ duration: 32, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/preview-hero-daylight.jpg')` }}
      />

      {/* Restrained Left-Only Atmospheric Scrim (Preserves Natural Sunlit Ocean & Reefers on Right) */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(95deg, rgba(8, 29, 63, 0.78) 0%, rgba(8, 29, 63, 0.44) 44%, rgba(8, 29, 63, 0.06) 76%, rgba(8, 29, 63, 0.0) 100%)",
        }}
      />
      {/* Top subtle navbar legibility veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#081D3F]/55 to-transparent"
      />
      {/* Bottom subtle horizon transition into Scene 2 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#081D3F]/88 via-[#081D3F]/35 to-transparent"
      />

      {/* Top Spacer for Fixed Navbar */}
      <div className="h-24" />

      {/* Main Editorial Hero Content (One Headline, One Supporting Sentence, One Primary Action) */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-6 sm:px-10 py-12">
        <div className="max-w-xl space-y-6">
          <p className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#BAE6FD] uppercase">
            {lang === "ar"
              ? "المشهد ٠١ — شحنة في خطر"
              : "SCENE 01 — CARGO AT RISK"}
          </p>

          <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.25rem] font-bold tracking-tight text-white leading-[1.03]">
            {lang === "ar"
              ? "عندما يتعطل التبريد، وكيلنا ينقذ الشحنة."
              : "When Cold Chain Fails, Our Agent Rescues the Cargo."}
          </h1>

          <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-lg">
            {lang === "ar"
              ? "يرصد CryoSalvage انحراف الحرارة في الحاويات المبردة، يتفاوض مع المشترين المحليين، وينسّق التأمين والجمارك تلقائياً قبل أن تتحول الشحنة إلى خسارة."
              : "CryoSalvage detects thermal drift inside refrigerated containers, negotiates local recovery, and coordinates insurance and customs before perishable cargo becomes waste."}
          </p>

          <div className="pt-2">
            <a
              href="#scene-rescue"
              className="group inline-flex items-center gap-3 rounded-full bg-white hover:bg-[#E2EEFF] text-[#081D3F] px-7 py-4 text-sm font-bold shadow-[0_18px_40px_-14px_rgba(8,29,63,0.45)] transition-all duration-300"
            >
              <span>
                {lang === "ar" ? "شاهد الوكيل أثناء الإنقاذ" : "Watch the AI Rescue"}
              </span>
              <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Minimal Maritime Horizon Bar (Bridges Scene 1 Photography to Scene 2 Ivory Surface) */}
      <div className="relative z-10 border-t border-white/15 bg-[#081D3F]/75 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-4 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] text-white/75">
          <span>
            {lang === "ar"
              ? "حاوية مبردة ٤٠ قدم · أفوكادو هاس (٢٠ طن)"
              : "40FT REEFER · HASS AVOCADOS (20 MT)"}
          </span>
          <span className="hidden sm:inline text-white/40">|</span>
          <span>
            {lang === "ar"
              ? "مصمم لمراكز التجارة المبردة مثل ميناء جبل علي"
              : "DESIGNED FOR COLD-CHAIN HUBS · JEBEL ALI PORT"}
          </span>
        </div>
      </div>
    </section>
  );
}
