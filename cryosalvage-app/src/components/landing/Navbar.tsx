"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CryoSalvageLogo } from "./CryoSalvageLogo";
import { Lang } from "@/lib/i18n";

interface Props {
  lang: Lang;
  onToggleLang: () => void;
}

type SectionId = "overview" | "mission-control" | "impact";

export function Navbar({ lang, onToggleLang }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>("overview");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);

      const ids: SectionId[] = ["overview", "mission-control", "impact"];
      const probeY = window.scrollY + window.innerHeight * 0.35;
      let current: SectionId = "overview";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= probeY) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkClass = (id: SectionId) =>
    activeSection === id
      ? "text-[#08B4CB] font-semibold transition-colors"
      : "text-[#B0C5DF] hover:text-[#F4F7FA] transition-colors";

  return (
    <header className="fixed top-4 inset-x-0 z-50 px-4 sm:px-6 pointer-events-none">
      <nav
        aria-label="Primary navigation"
        className={`pointer-events-auto max-w-6xl mx-auto rounded-2xl px-4 sm:px-6 h-16 flex items-center justify-between transition-all duration-300 ${
          scrolled
            ? "bg-[#081525]/95 backdrop-blur-xl border border-[#08B4CB]/25 shadow-[0_8px_24px_rgba(8,21,37,0.4)]"
            : "bg-[#102640]/75 backdrop-blur-md border border-white/15"
        }`}
      >
        <a href="#overview" className="shrink-0 focus-visible:outline-2 focus-visible:outline-[#08B4CB] rounded-lg">
          <CryoSalvageLogo size={32} animated={true} />
        </a>

        <div className="hidden md:flex items-center gap-8 text-[13px] font-medium">
          <a
            href="#overview"
            aria-current={activeSection === "overview" ? "location" : undefined}
            className={linkClass("overview")}
          >
            {lang === "ar" ? "الرئيسية" : "Overview"}
          </a>
          <a
            href="#mission-control"
            aria-current={activeSection === "mission-control" ? "location" : undefined}
            className={linkClass("mission-control")}
          >
            {lang === "ar" ? "الوكيل الحي" : "Live Agent"}
          </a>
          <a
            href="#impact"
            aria-current={activeSection === "impact" ? "location" : undefined}
            className={linkClass("impact")}
          >
            {lang === "ar" ? "الأثر" : "Impact"}
          </a>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Switch Language"
            className="rounded-lg border border-white/15 bg-white/5 hover:bg-white/12 px-2.5 py-1.5 font-mono text-xs font-semibold text-[#F4F7FA] transition cursor-pointer"
          >
            {lang === "en" ? "AR" : "EN"}
          </button>

          <Link
            href="/demo"
            className="group inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#08B4CB] to-[#2563EB] px-4 py-2 text-xs font-bold text-[#081525] shadow-[0_4px_18px_rgba(8,180,203,0.22)] hover:shadow-[0_6px_24px_rgba(8,180,203,0.34)] transition"
          >
            <span>{lang === "ar" ? "تشغيل العرض" : "Launch Demo"}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </nav>
    </header>
  );
}
