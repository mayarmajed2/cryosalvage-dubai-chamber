"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { CryoSalvageLogo } from "./CryoSalvageLogo";
import { Lang } from "@/lib/i18n";

interface Props {
  lang: Lang;
  onToggleLang: () => void;
}

type SectionId = "overview" | "mission-control" | "impact";

export function Navbar({ lang, onToggleLang }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>("overview");
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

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
      ? "relative py-1 text-[#F4F7FA] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08B4CB]/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#081525] rounded-sm"
      : "relative py-1 text-[#DFE9F1]/75 hover:text-[#F4F7FA] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08B4CB]/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#081525] rounded-sm";

  const activeIndicator = (id: SectionId) =>
    activeSection === id ? (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 h-[2px] w-4 rounded-full bg-[#08B4CB] shadow-[0_0_8px_rgba(8,180,203,0.65)]"
      />
    ) : null;

  return (
    <header className="fixed top-3.5 sm:top-4 inset-x-0 z-50 px-3.5 sm:px-6 pointer-events-none">
      <nav
        aria-label="Primary navigation"
        className={`relative overflow-hidden pointer-events-auto max-w-6xl mx-auto rounded-2xl px-4 sm:px-6 h-[60px] sm:h-16 flex items-center justify-between transition-all duration-300 ${
          scrolled
            ? "bg-[#081525]/88 backdrop-blur-xl border border-[#08B4CB]/28 shadow-[inset_0_1px_0_rgba(244,247,250,0.06),0_12px_32px_rgba(8,21,37,0.52)]"
            : "bg-[#102640]/62 backdrop-blur-lg border border-[#F4F7FA]/12 shadow-[inset_0_1px_0_rgba(244,247,250,0.05),0_8px_24px_rgba(8,21,37,0.28)]"
        }`}
      >
        {/* Scroll-linked cyan progress hairline */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress, transformOrigin: lang === "ar" ? "right" : "left" }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#08B4CB] via-[#2563EB] to-[#119C76]"
        />
        <a
          href="#overview"
          className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08B4CB]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#081525]"
        >
          <CryoSalvageLogo size={32} animated={true} />
        </a>

        <div className="hidden md:flex items-center gap-7 lg:gap-9 text-[13px] font-medium tracking-[0.01em]">
          <a
            href="#overview"
            aria-current={activeSection === "overview" ? "location" : undefined}
            className={linkClass("overview")}
          >
            {lang === "ar" ? "الرئيسية" : "Overview"}
            {activeIndicator("overview")}
          </a>
          <a
            href="#mission-control"
            aria-current={activeSection === "mission-control" ? "location" : undefined}
            className={linkClass("mission-control")}
          >
            {lang === "ar" ? "الوكيل الحي" : "Live Agent"}
            {activeIndicator("mission-control")}
          </a>
          <a
            href="#impact"
            aria-current={activeSection === "impact" ? "location" : undefined}
            className={linkClass("impact")}
          >
            {lang === "ar" ? "الأثر" : "Impact"}
            {activeIndicator("impact")}
          </a>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label="Switch Language"
            className="rounded-lg border border-[#F4F7FA]/15 bg-[#F4F7FA]/[0.04] hover:bg-[#F4F7FA]/[0.1] hover:border-[#F4F7FA]/25 px-2.5 py-1.5 font-mono text-xs font-semibold tracking-wider text-[#F4F7FA] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08B4CB]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#081525] cursor-pointer"
          >
            {lang === "en" ? "AR" : "EN"}
          </button>

          <Link
            href="/demo"
            className="group inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#08B4CB] to-[#2563EB] px-3 sm:px-4 py-2 text-[11px] sm:text-xs font-bold tracking-[0.01em] text-[#081525] shadow-[inset_0_1px_0_rgba(244,247,250,0.32),0_4px_18px_rgba(8,180,203,0.24)] hover:shadow-[inset_0_1px_0_rgba(244,247,250,0.42),0_6px_24px_rgba(8,180,203,0.38)] hover:-translate-y-px transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08B4CB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#081525]"
          >
            <span>{lang === "ar" ? "الديمو" : "Demo"}</span>
            <span className="hidden sm:inline">{lang === "ar" ? " الحي" : " Console"}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle mobile menu"
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center rounded-lg border border-[#F4F7FA]/15 bg-[#F4F7FA]/[0.05] p-1.5 text-[#F4F7FA] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Compact Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="pointer-events-auto md:hidden max-w-6xl mx-auto mt-2 rounded-2xl bg-[#081525]/96 backdrop-blur-xl border border-[#08B4CB]/25 px-4 py-3 flex flex-col gap-1.5 shadow-xl">
          {[
            { id: "overview" as const, en: "Overview", ar: "الرئيسية" },
            { id: "mission-control" as const, en: "Live Agent", ar: "الوكيل الحي" },
            { id: "impact" as const, en: "Impact", ar: "الأثر" },
          ].map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setMobileMenuOpen(false)}
              className={`rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                activeSection === item.id
                  ? "bg-[#08B4CB]/15 text-[#08B4CB] font-semibold"
                  : "text-[#DFE9F1]/85 hover:bg-white/5"
              }`}
            >
              {lang === "ar" ? item.ar : item.en}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
