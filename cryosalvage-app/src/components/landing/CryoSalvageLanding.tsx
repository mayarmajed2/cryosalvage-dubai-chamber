"use client";

import React, { useState, useEffect } from "react";
import { Lang } from "@/lib/i18n";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { AgentMissionControlSection } from "./AgentMissionControlSection";
import { ImpactSection } from "./ImpactSection";
import { ClosingSection } from "./ClosingSection";

export interface SharedTelemetry {
  containerId: string;
  liveTemp: number;
  interveneSecs: number;
  rulHours: number;
  cargoValueUsd: number;
}

export function CryoSalvageLanding() {
  const [lang, setLang] = useState<Lang>("en");
  const [liveTemp, setLiveTemp] = useState(6.8);
  const [interveneSecs, setInterveneSecs] = useState(17 * 3600 + 52 * 60 + 56);

  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);

  // Single synchronized telemetry source shared between Hero and Live Agent for CS-2048
  useEffect(() => {
    const tId = setInterval(() => {
      setLiveTemp((prev) => {
        const next = prev >= 7.0 ? 6.7 : Number((prev + 0.1).toFixed(1));
        return next;
      });
    }, 2600);
    const cId = setInterval(() => {
      setInterveneSecs((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => {
      clearInterval(tId);
      clearInterval(cId);
    };
  }, []);

  const sharedTelemetry: SharedTelemetry = {
    containerId: "CS-2048",
    liveTemp,
    interveneSecs,
    rulHours: 54,
    cargoValueUsd: 240000,
  };

  const toggleLang = () => setLang((prev) => (prev === "en" ? "ar" : "en"));

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} className="min-h-screen bg-[#081525] text-[#F4F7FA]">
      <Navbar lang={lang} onToggleLang={toggleLang} />
      <main>
        <HeroSection lang={lang} telemetry={sharedTelemetry} />
        <AgentMissionControlSection lang={lang} telemetry={sharedTelemetry} />
        <ImpactSection lang={lang} />
        <ClosingSection lang={lang} onToggleLang={toggleLang} />
      </main>
    </div>
  );
}
