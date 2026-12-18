"use client";

import React, { useEffect, useState } from "react";
import { Lang } from "@/lib/i18n";
import { PreviewNavbar } from "@/components/preview/PreviewNavbar";
import { SceneOneCargoAtRisk } from "@/components/preview/SceneOneCargoAtRisk";
import { SceneTwoAiRescue } from "@/components/preview/SceneTwoAiRescue";
import { SceneThreeImpact } from "@/components/preview/SceneThreeImpact";

export default function CryoSalvagePreviewPage() {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === "en" ? "ar" : "en"));

  return (
    <div
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="min-h-screen bg-[#081D3F] text-[#081D3F] selection:bg-[#2563EB]/15 selection:text-[#081D3F]"
    >
      <PreviewNavbar lang={lang} onToggleLang={toggleLang} />
      <main>
        <SceneOneCargoAtRisk lang={lang} />
        <SceneTwoAiRescue lang={lang} />
        <SceneThreeImpact lang={lang} onToggleLang={toggleLang} />
      </main>
    </div>
  );
}
