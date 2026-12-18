"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Lang } from "@/lib/i18n";
import { CryoSalvageLogo } from "@/components/landing/CryoSalvageLogo";

interface Props {
  lang: Lang;
  onToggleLang: () => void;
}

export function PreviewNavbar({ lang, onToggleLang }: Props) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[#081D3F]/92 backdrop-blur-md border-b border-white/10 py-3.5"
          : "bg-transparent py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 flex items-center justify-between">
        <a href="#scene-risk" className="focus:outline-none">
          <CryoSalvageLogo size={30} animated={false} />
        </a>

        <nav className="hidden md:flex items-center gap-9 text-xs font-medium tracking-wide text-white/80">
          <a href="#scene-risk" className="hover:text-white transition-colors">
            {lang === "ar" ? "٠١ الخطر" : "01 Risk"}
          </a>
          <a href="#scene-rescue" className="hover:text-white transition-colors">
            {lang === "ar" ? "٠٢ الإنقاذ الذكي" : "02 AI Rescue"}
          </a>
          <a href="#scene-impact" className="hover:text-white transition-colors">
            {lang === "ar" ? "٠٣ الأثر" : "03 Impact"}
          </a>
        </nav>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onToggleLang}
            className="text-xs font-mono font-medium text-white/80 hover:text-white transition-colors px-2 py-1"
            aria-label="Toggle language"
          >
            {lang === "en" ? "العربية" : "EN"}
          </button>

          <Link
            href="/demo"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/12 hover:bg-white text-white hover:text-[#081D3F] border border-white/25 px-4 py-2 text-xs font-semibold transition-all duration-300"
          >
            <span>{lang === "ar" ? "وحدة التحكم" : "Live Console"}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
