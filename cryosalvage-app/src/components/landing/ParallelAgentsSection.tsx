"use client";

import React from "react";
import { motion } from "framer-motion";
import { Check, FileCheck2, FileText, MessageSquare } from "lucide-react";
import { COPY, Lang } from "@/lib/i18n";

interface Props {
  lang: Lang;
}

export function ParallelAgentsSection({ lang }: Props) {
  const t = COPY[lang].agents;

  return (
    <section className="relative py-28 bg-[#030B14] border-t border-white/5 overflow-hidden">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
        <div className="max-w-2xl space-y-3">
          <div className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#45E6FF] uppercase">
            {t.eyebrow}
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F2FAFF]">
            {t.headline}
          </h2>
          <p className="text-sm sm:text-base text-[#91A9BF] leading-relaxed">
            {t.subtext}
          </p>
        </div>

        {/* Animated Data-Flow Connector Line (Desktop) */}
        <div className="hidden lg:block -mb-8">
          <svg viewBox="0 0 1000 36" className="w-full h-9">
            <motion.path
              d="M 166 36 L 166 14 L 834 14 L 834 36 M 500 0 L 500 36"
              fill="none"
              stroke="rgba(69, 230, 255, 0.35)"
              strokeWidth="1.4"
              strokeDasharray="5 5"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.1 }}
            />
          </svg>
        </div>

        {/* 3 Working Miniature Interface Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* CARD 01: INSURANCE INTELLIGENCE */}
          <motion.div
            whileHover={{ y: -6 }}
            transition={{ duration: 0.25 }}
            className="group glass-panel rounded-2xl p-6 flex flex-col justify-between space-y-6 hover:border-[#45E6FF]/45 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-[#45E6FF]">AGENT 01</span>
                <FileText className="h-4 w-4 text-[#45E6FF]" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#F2FAFF]">{t.card1Title}</h3>
              <p className="text-xs text-[#91A9BF] leading-relaxed">{t.card1Sub}</p>
            </div>

            {/* Miniature Animated Policy Scanner */}
            <div className="relative rounded-xl bg-[#030B14]/85 border border-white/10 p-4 font-mono text-[11px] space-y-2.5 overflow-hidden">
              <div className="animate-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-transparent via-[#45E6FF]/20 to-transparent" />
              <div className="flex justify-between text-[10px] text-[#91A9BF]">
                <span>ICC-A-UAE-2026.PDF</span>
                <span className="text-[#45E6FF]">SCANNING</span>
              </div>
              <div className="h-1.5 w-3/4 rounded bg-white/10" />
              <div className="rounded-lg bg-[#45E6FF]/12 border border-[#45E6FF]/40 px-2.5 py-2 text-[#F2FAFF]">
                <span className="text-[#45E6FF] font-bold">Clause 16 · Sue &amp; Labor</span>
                <div className="text-[10px] text-[#91A9BF] mt-0.5">
                  Duty to avert or minimize insured perishable loss.
                </div>
              </div>
              <div className="flex items-center justify-between pt-1 text-[10px] text-[#42E8B4]">
                <span>Mitigation Notice Drafted</span>
                <span>READY</span>
              </div>
            </div>
          </motion.div>

          {/* CARD 02: AI NEGOTIATION */}
          <motion.div
            whileHover={{ y: -6 }}
            transition={{ duration: 0.25 }}
            className="group glass-panel rounded-2xl p-6 flex flex-col justify-between space-y-6 hover:border-[#42E8B4]/45 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-[#42E8B4]">AGENT 02</span>
                <MessageSquare className="h-4 w-4 text-[#42E8B4]" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#F2FAFF]">{t.card2Title}</h3>
              <p className="text-xs text-[#91A9BF] leading-relaxed">{t.card2Sub}</p>
            </div>

            {/* Miniature Bilingual Messaging Interface */}
            <div className="rounded-xl bg-[#030B14]/85 border border-white/10 p-3.5 space-y-2.5 text-[11px]">
              <div dir="rtl" className="rounded-lg bg-[#10263B] border border-white/10 px-3 py-2 text-[#F2FAFF]">
                <div className="text-[10px] text-[#45E6FF] font-semibold">سوق العوير — بوابة 4</div>
                <div className="mt-0.5">جاهزين للاستلام خلال ساعتين بسعر $136,000</div>
              </div>

              <div className="rounded-lg bg-[#42E8B4]/12 border border-[#42E8B4]/45 px-3 py-2 text-[#F2FAFF]">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-[#42E8B4] font-bold">Emirates Hospitality · BEST</span>
                  <span className="font-mono font-bold text-[#42E8B4]">$148,000</span>
                </div>
                <div className="text-[#DCEFFF] mt-0.5">Binding offer confirmed · Gate 4 reefer ready.</div>
              </div>

              <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#91A9BF]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#42E8B4] animate-pulse" />
                3 verified local bids · Live spread +8.8%
              </div>
            </div>
          </motion.div>

          {/* CARD 03: CUSTOMS INTELLIGENCE */}
          <motion.div
            whileHover={{ y: -6 }}
            transition={{ duration: 0.25 }}
            className="group glass-panel rounded-2xl p-6 flex flex-col justify-between space-y-6 hover:border-[#568BFF]/45 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-[#568BFF]">AGENT 03</span>
                <FileCheck2 className="h-4 w-4 text-[#568BFF]" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#F2FAFF]">{t.card3Title}</h3>
              <p className="text-xs text-[#91A9BF] leading-relaxed">{t.card3Sub}</p>
            </div>

            {/* Miniature Auto-Filling Customs Document */}
            <div className="rounded-xl bg-[#030B14]/85 border border-white/10 p-4 font-mono text-[11px] space-y-2.5">
              <div className="flex justify-between text-[10px] text-[#91A9BF]">
                <span>MIRSAL-2 AMENDMENT</span>
                <span className="text-[#42E8B4]">VALIDATED</span>
              </div>
              {[
                { k: "HS 12-Digit", v: "0804.40.00.00.10" },
                { k: "Regime", v: "Transit → Local" },
                { k: "Gate Slot", v: "JAFZA-G4-412" },
              ].map((row) => (
                <div
                  key={row.k}
                  className="flex items-center justify-between rounded bg-white/5 px-2.5 py-1.5"
                >
                  <span className="text-[#91A9BF] text-[10px]">{row.k}</span>
                  <span className="flex items-center gap-1.5 text-[#F2FAFF]">
                    {row.v}
                    <Check className="h-3 w-3 text-[#42E8B4]" />
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
