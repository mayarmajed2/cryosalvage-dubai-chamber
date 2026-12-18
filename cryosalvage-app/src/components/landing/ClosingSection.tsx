"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Lang } from "@/lib/i18n";
import { CryoSalvageLogo } from "./CryoSalvageLogo";

interface Props {
  lang: Lang;
  onToggleLang: () => void;
}

export function ClosingSection({ lang, onToggleLang }: Props) {
  return (
    <section className="relative pt-24 sm:pt-28 pb-10 overflow-hidden bg-[#081525]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[300px]"
        style={{
          background:
            "radial-gradient(ellipse 65% 48% at 50% 98%, rgba(8, 180, 203, 0.12) 0%, rgba(37, 99, 235, 0.06) 45%, rgba(8, 21, 37, 0) 78%)",
        }}
      />

      <div className="relative z-10 max-w-3xl mx-auto px-5 sm:px-8 text-center space-y-5 pb-16 sm:pb-20">
        <h2 className="font-display text-3xl sm:text-5xl lg:text-[52px] font-bold leading-[1.08] tracking-[-0.028em] text-[#F4F7FA]">
          {lang === "ar" ? "كل شحنة تستحق فرصة ثانية." : "Every Shipment Deserves a Second Chance."}
        </h2>

        <p className="text-[15px] sm:text-base text-[#DFE9F1]/80 leading-relaxed">
          {lang === "ar"
            ? "جرّب وحدة تحكم الوكيل الذكي الحية الآن."
            : "Step inside the live autonomous rescue console."}
        </p>

        <div className="pt-2">
          <Link
            href="/demo"
            className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#08B4CB] to-[#2563EB] px-7 py-3.5 text-sm font-bold tracking-[0.01em] text-[#081525] shadow-[inset_0_1px_0_rgba(244,247,250,0.34),0_8px_28px_rgba(8,180,203,0.26)] hover:shadow-[inset_0_1px_0_rgba(244,247,250,0.44),0_12px_36px_rgba(8,180,203,0.4)] hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08B4CB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#081525]"
          >
            <span>{lang === "ar" ? "افتح وحدة تحكم الوكيل" : "Launch CryoSalvage Console"}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
          </Link>
        </div>
      </div>

      <footer className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-7 border-t border-[#F4F7FA]/10 flex flex-col sm:flex-row items-center justify-between gap-5">
        <CryoSalvageLogo size={26} animated={false} />
        <div className="flex flex-wrap items-center justify-center gap-6 text-[13px] font-medium text-[#DFE9F1]/75">
          <a
            href="#overview"
            className="hover:text-[#F4F7FA] transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08B4CB]/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#081525]"
          >
            {lang === "ar" ? "الرئيسية" : "Overview"}
          </a>
          <a
            href="#mission-control"
            className="hover:text-[#08B4CB] transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08B4CB]/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#081525]"
          >
            {lang === "ar" ? "الوكيل الحي" : "Live Agent"}
          </a>
          <a
            href="#impact"
            className="hover:text-[#F4F7FA] transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08B4CB]/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#081525]"
          >
            {lang === "ar" ? "الأثر" : "Impact"}
          </a>
          <button
            type="button"
            onClick={onToggleLang}
            className="font-mono text-xs text-[#08B4CB] hover:text-[#F4F7FA] transition-colors rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08B4CB]/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#081525] cursor-pointer"
          >
            {lang === "en" ? "العربية" : "English"}
          </button>
        </div>
        <div className="font-mono text-[10.5px] tracking-[0.08em] text-[#DFE9F1]/60 tabular-nums">
          25.0045° N · 55.0608° E · JEBEL ALI, DUBAI
        </div>
      </footer>
    </section>
  );
}
