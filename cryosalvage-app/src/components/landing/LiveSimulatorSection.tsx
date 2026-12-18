"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, RotateCcw, ShieldAlert, ShieldCheck } from "lucide-react";
import { COPY, Lang } from "@/lib/i18n";
import { ThreeReeferContainer, ContainerVisualState } from "./ThreeReeferContainer";

interface Props {
  lang: Lang;
}

export function LiveSimulatorSection({ lang }: Props) {
  const t = COPY[lang].simulator;
  const [cargoIdx, setCargoIdx] = useState(0);
  const [tempC, setTempC] = useState(5.6);
  const [delayH, setDelayH] = useState(32);
  const [cargoValue, setCargoValue] = useState(240000);

  const [isRunning, setIsRunning] = useState(false);
  const [completedStep, setCompletedStep] = useState(-1);

  const cargo = t.cargos[cargoIdx];

  // Deterministic illustrative risk & safety modeling (separating pharma from food!)
  const sim = useMemo(() => {
    const delta = Math.max(0, tempC - cargo.optTemp);
    const decayMultiplier = Math.pow(2.2, delta / 10);
    const aged = 48 + delayH * decayMultiplier;
    const estHours = Math.max(0, Math.round(cargo.baseHours - aged));

    const isPharma = cargo.category === "pharma";
    const tempBreach = tempC >= cargo.critTemp || (isPharma && (tempC < 2.0 || tempC > 8.0));
    const tempWarn = tempC >= cargo.warnTemp || estHours < 48;

    let risk: "LOW" | "ELEVATED" | "QUARANTINE" = "LOW";
    let visualState: ContainerVisualState = "cyan";
    let recoveryRatio = 0.64;
    let action =
      lang === "ar"
        ? "مؤهل لمزاد الإنقاذ المحلي بعد الفحص المعتمد"
        : "Eligible for local wholesale rescue pending certified inspection";

    if (isPharma) {
      if (tempBreach) {
        risk = "QUARANTINE";
        visualState = "coral";
        recoveryRatio = 0;
        action =
          lang === "ar"
            ? "حجر صحي دوائي إلزامي (GDP) — يُحظر إعادة البيع، مراجعة فورية للشركة المصنّعة"
            : "Mandatory GDP Pharma Quarantine — Resale prohibited; manufacturer stability review required";
      } else {
        risk = delayH > 48 ? "ELEVATED" : "LOW";
        visualState = delayH > 48 ? "amber" : "cyan";
        recoveryRatio = 0.85;
        action =
          lang === "ar"
            ? "ضمن نطاق 2–8°C — أولوية تخليص جمركي وتدقيق سلسلة تبريد دوائية"
            : "Within 2–8°C GDP band — Expedite priority customs clearance & QA sign-off";
      }
    } else if (tempBreach || estHours < 16) {
      risk = "QUARANTINE";
      visualState = "coral";
      recoveryRatio = 0.07;
      action =
        lang === "ar"
          ? "حظر الاستهلاك البشري — توجيه إلزامي للسماد أو الوقود الحيوي لتفادي رسوم الإعدام"
          : "Safety Review / Human Food Blocked — Divert to biofuel or composting to avoid landfill fees";
    } else if (tempWarn) {
      risk = "ELEVATED";
      visualState = "amber";
      recoveryRatio = 0.48;
      action =
        lang === "ar"
          ? "توجيه لمصانع التصنيع الغذائي والبسترة بشرط فحص سلامة معتمد"
          : "Route to licensed thermal/pasteurization processors subject to municipal safety inspection";
    }

    if (completedStep >= t.sequence.length - 1 && risk !== "QUARANTINE") {
      visualState = "mint";
    }

    return {
      estHours,
      risk,
      visualState,
      recoveryUsd: Math.round(cargoValue * recoveryRatio),
      action,
    };
  }, [cargo, tempC, delayH, cargoValue, completedStep, lang, t.sequence.length]);

  async function runSequence() {
    if (isRunning) return;
    setIsRunning(true);
    setCompletedStep(0);
    for (let i = 0; i < t.sequence.length; i++) {
      setCompletedStep(i);
      await new Promise((r) => setTimeout(r, 480));
    }
    setCompletedStep(t.sequence.length);
    setIsRunning(false);
  }

  return (
    <section
      id="simulator"
      className="relative py-28 bg-gradient-to-b from-[#030B14] via-[#071626] to-[#030B14] border-t border-white/5"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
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

        {/* Main Glass Simulator Shell */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.45)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* LEFT 5 COLS: Interactive Controls */}
            <div className="lg:col-span-5 space-y-6">
              {/* Cargo Selector */}
              <div className="space-y-2.5">
                <label className="block font-mono text-[11px] uppercase tracking-wider text-[#91A9BF]">
                  {t.cargoType}
                </label>
                <div className="flex flex-wrap gap-2">
                  {t.cargos.map((c, idx) => {
                    const active = idx === cargoIdx;
                    return (
                      <button
                        key={c.id}
                        onClick={() => {
                          setCargoIdx(idx);
                          setTempC(Number((c.optTemp + 2.2).toFixed(1)));
                          setCompletedStep(-1);
                        }}
                        className={`rounded-xl px-3.5 py-2 text-xs font-semibold border transition cursor-pointer ${
                          active
                            ? "bg-[#45E6FF]/15 border-[#45E6FF] text-[#F2FAFF]"
                            : "bg-[#030B14]/60 border-white/10 text-[#91A9BF] hover:border-white/25"
                        }`}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Temperature Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-[#91A9BF]">{t.temperature}</span>
                  <span className="font-mono font-bold text-[#45E6FF]">{tempC.toFixed(1)}°C</span>
                </div>
                <input
                  type="range"
                  min={-1}
                  max={18}
                  step={0.5}
                  value={tempC}
                  onChange={(e) => {
                    setTempC(Number(e.target.value));
                    setCompletedStep(-1);
                  }}
                  className="arctic-slider w-full"
                />
              </div>

              {/* Delay Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-[#91A9BF]">{t.delay}</span>
                  <span className="font-mono font-bold text-[#F2FAFF]">{delayH}h</span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={120}
                  step={6}
                  value={delayH}
                  onChange={(e) => {
                    setDelayH(Number(e.target.value));
                    setCompletedStep(-1);
                  }}
                  className="arctic-slider w-full"
                />
              </div>

              {/* Cargo Value Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-[#91A9BF]">{t.cargoValue}</span>
                  <span className="font-mono font-bold text-[#42E8B4]">
                    ${cargoValue.toLocaleString()}
                  </span>
                </div>
                <input
                  type="range"
                  min={50000}
                  max={500000}
                  step={10000}
                  value={cargoValue}
                  onChange={(e) => {
                    setCargoValue(Number(e.target.value));
                    setCompletedStep(-1);
                  }}
                  className="arctic-slider w-full"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={runSequence}
                  disabled={isRunning}
                  className="flex-1 rounded-xl bg-gradient-to-r from-[#45E6FF] to-[#568BFF] hover:opacity-95 disabled:opacity-60 py-3.5 px-5 text-sm font-bold text-[#030B14] shadow-[0_8px_28px_rgba(69,230,255,0.25)] transition cursor-pointer"
                >
                  {isRunning ? t.runningBtn : t.runBtn}
                </button>
                <button
                  onClick={() => {
                    setTempC(5.6);
                    setDelayH(32);
                    setCargoValue(240000);
                    setCompletedStep(-1);
                  }}
                  aria-label={t.resetBtn}
                  className="rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 p-3.5 text-[#91A9BF] hover:text-[#F2FAFF] transition cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* RIGHT 7 COLS: Live 3D Container + Outputs + 6-Step Sequence */}
            <div className="lg:col-span-7 space-y-5">
              <div className="relative rounded-2xl bg-[#030B14]/75 border border-white/10 overflow-hidden">
                <ThreeReeferContainer
                  state={sim.visualState}
                  interactive={true}
                  className="w-full h-[230px]"
                />
                <div className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-[#030B14]/85 border border-white/15 px-3 py-1 font-mono text-[10px]">
                  {sim.risk === "QUARANTINE" ? (
                    <ShieldAlert className="h-3.5 w-3.5 text-[#FF647C]" />
                  ) : (
                    <ShieldCheck className="h-3.5 w-3.5 text-[#42E8B4]" />
                  )}
                  <span
                    className={
                      sim.risk === "QUARANTINE"
                        ? "text-[#FF647C] font-bold"
                        : sim.risk === "ELEVATED"
                          ? "text-[#FFB454] font-bold"
                          : "text-[#42E8B4] font-bold"
                    }
                  >
                    {cargo.category === "pharma" ? "GDP PHARMA PROTOCOL" : "FOOD SAFETY PROTOCOL"} · {sim.risk}
                  </span>
                </div>
              </div>

              {/* 3 Live Output Readouts */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl bg-[#030B14]/70 border border-white/10 p-3.5">
                  <div className="font-mono text-[10px] text-[#91A9BF] uppercase">
                    {t.estQuality}
                  </div>
                  <div className="font-mono text-xl font-bold text-[#F2FAFF] mt-1">
                    {sim.estHours}h
                  </div>
                </div>

                <div className="rounded-xl bg-[#030B14]/70 border border-white/10 p-3.5">
                  <div className="font-mono text-[10px] text-[#91A9BF] uppercase">
                    {t.riskLevel}
                  </div>
                  <div
                    className={`font-mono text-xl font-bold mt-1 ${
                      sim.risk === "QUARANTINE"
                        ? "text-[#FF647C]"
                        : sim.risk === "ELEVATED"
                          ? "text-[#FFB454]"
                          : "text-[#42E8B4]"
                    }`}
                  >
                    {sim.risk}
                  </div>
                </div>

                <div className="rounded-xl bg-[#030B14]/70 border border-white/10 p-3.5">
                  <div className="font-mono text-[10px] text-[#91A9BF] uppercase">
                    {t.potentialRecovery}
                  </div>
                  <div className="font-mono text-xl font-bold text-[#42E8B4] mt-1">
                    ${sim.recoveryUsd.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Recommended Next Action */}
              <div
                className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                  sim.risk === "QUARANTINE"
                    ? "bg-[#FF647C]/10 border-[#FF647C]/35 text-[#FFD3DA]"
                    : "bg-[#45E6FF]/8 border-[#45E6FF]/25 text-[#DCEFFF]"
                }`}
              >
                <span className="font-mono text-[10px] uppercase tracking-wider opacity-75 block mb-0.5">
                  {t.recommendedAction}
                </span>
                <strong>{sim.action}</strong>
              </div>

              {/* 6-Step Cinematic Rescue Sequence */}
              {completedStep >= 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl bg-[#030B14]/85 border border-[#45E6FF]/25 p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                >
                  {t.sequence.map((label, idx) => {
                    const done = completedStep > idx;
                    const active = isRunning && completedStep === idx;
                    return (
                      <div
                        key={label}
                        className={`flex items-center gap-2 text-xs transition ${
                          done
                            ? "text-[#42E8B4]"
                            : active
                              ? "text-[#45E6FF] font-semibold"
                              : "text-[#91A9BF]/45"
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        ) : active ? (
                          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                        ) : (
                          <span className="h-3.5 w-3.5 rounded-full border border-white/20 shrink-0" />
                        )}
                        <span className="truncate">
                          0{idx + 1}. {label}
                        </span>
                      </div>
                    );
                  })}
                </motion.div>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 font-mono text-[10px] text-[#91A9BF]/70">
            {t.disclaimer}
          </div>
        </div>
      </div>
    </section>
  );
}
