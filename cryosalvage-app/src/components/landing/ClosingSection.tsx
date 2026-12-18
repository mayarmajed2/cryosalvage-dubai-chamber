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
    <section className="relative pt-16 pb-8 overflow-hidden bg-[#081525]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[280px]"
        style={{
          background:
            "radial-gradient(ellipse 65% 45% at 50% 98%, rgba(8, 180, 203, 0.12) 0%, rgba(37, 99, 235, 0.06) 45%, rgba(8, 21, 37, 0) 78%)",
        }}
      />

      <div className="relative z-10 max-w-3xl mx-auto px-5 sm:px-8 text-center space-y-4 pb-14">
        <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F4F7FA]">
          {lang === "ar" ? "كل شحنة تستحق فرصة ثانية." : "Every Shipment Deserves a Second Chance."}
        </h2>

        <p className="text-sm sm:text-base text-[#B0C5DF]">
          {lang === "ar"
            ? "جرّب وحدة تحكم الوكيل الذكي الحية الآن."
            : "Step inside the live autonomous rescue console."}
        </p>

        <div className="pt-2">
          <Link
            href="/demo"
            className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#08B4CB] to-[#2563EB] px-7 py-3.5 text-sm font-bold text-[#081525] shadow-[0_8px_28px_rgba(8,180,203,0.24)] hover:shadow-[0_12px_36px_rgba(8,180,203,0.36)] hover:-translate-y-0.5 transition-all"
          >
            <span>{lang === "ar" ? "افتح وحدة تحكم الوكيل" : "Launch CryoSalvage Console"}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
          </Link>
        </div>
      </div>

      <footer className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <CryoSalvageLogo size={26} animated={false} />
        <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#B0C5DF]">
          <a href="#overview" className="hover:text-[#F4F7FA] transition-colors">
            {lang === "ar" ? "الرئيسية" : "Overview"}
          </a>
          <a href="#mission-control" className="hover:text-[#08B4CB] transition-colors">
            {lang === "ar" ? "الوكيل الحي" : "Live Agent"}
          </a>
          <a href="#impact" className="hover:text-[#F4F7FA] transition-colors">
            {lang === "ar" ? "الأثر" : "Impact"}
          </a>
          <button
            type="button"
            onClick={onToggleLang}
            className="font-mono text-xs text-[#08B4CB] hover:underline cursor-pointer"
          >
            {lang === "en" ? "العربية" : "English"}
          </button>
        </div>
        <div className="font-mono text-[11px] text-[#B0C5DF]/75">
          25.0045° N · 55.0608° E · JEBEL ALI, DUBAI
        </div>
      </footer>
    </section>
  );
}
