"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Clock,
  Cpu,
  FileCheck2,
  FileText,
  FlaskConical,
  Leaf,
  Lock,
  MessageSquare,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Thermometer,
} from "lucide-react";
import { Lang } from "@/lib/i18n";
import { SharedTelemetry } from "./CryoSalvageLanding";

type PathwayId = "green" | "red" | "pharma";

interface VisualScenario {
  id: PathwayId;
  pill: string;
  pillAr: string;
  container: string;
  cargo: string;
  tempCurve: string;
  staticTemp: string;
  rul: string;
  value: string;
  recovery: string;
  co2: string;
  preliminaryBadge: string;
  clearedBadge: string;
  executedBadge: string;
  safetyActionLabel: string;
  safetyClearedLabel: string;
  insuranceTag: string;
  bids: { buyer: string; amount: string; pct: number; best?: boolean; ar?: boolean }[];
  customsTicks: string[];
}

const SCENARIOS: Record<PathwayId, VisualScenario> = {
  green: {
    id: "green",
    pill: "Food · Eligible Recovery",
    pillAr: "غذاء · مؤهل للإنقاذ",
    container: "CS-2048",
    cargo: "Hass Avocados · 20 MT",
    tempCurve: "M 8 56 C 45 54, 75 50, 108 38 C 135 28, 160 24, 192 22",
    staticTemp: "6.8°C",
    rul: "54h",
    value: "$240K",
    recovery: "$148,000",
    co2: "19.4 t CO₂e",
    preliminaryBadge: "PRELIMINARY ELIGIBLE · INSPECTION PENDING",
    clearedBadge: "SAFETY CLEARED · AWAITING DUAL-KEY",
    executedBadge: "RESCUE EXECUTED (SIMULATED)",
    safetyActionLabel: "Confirm Inspection",
    safetyClearedLabel: "Inspection Confirmed",
    insuranceTag: "Clause 16 · Sue & Labor Notice",
    bids: [
      { buyer: "سوق العوير", amount: "$136K", pct: 74, ar: true },
      { buyer: "Emirates Hosp.", amount: "$148K", pct: 92, best: true },
    ],
    customsTicks: ["HS 0804.40", "Transit → Local", "Gate 4 Ready"],
  },
  red: {
    id: "red",
    pill: "Food · Blocked Quarantine",
    pillAr: "غذاء · حجر صحي إلزامي",
    container: "HLXU-3091",
    cargo: "Atlantic Salmon · 14 MT",
    tempCurve: "M 8 60 C 40 58, 70 55, 95 26 C 125 8, 160 10, 192 14",
    staticTemp: "14.8°C",
    rul: "6h",
    value: "$210K",
    recovery: "$14,700",
    co2: "20.3 t CO₂e",
    preliminaryBadge: "HUMAN FOOD BLOCKED · QUARANTINE",
    clearedBadge: "QUARANTINE LOGGED · AWAITING DUAL-KEY",
    executedBadge: "BIO-DISPOSAL AUTHORIZED (SIMULATED)",
    safetyActionLabel: "Confirm Quarantine",
    safetyClearedLabel: "Quarantine Confirmed",
    insuranceTag: "Total-Loss & Disposal Notice",
    bids: [
      { buyer: "Food Buyers", amount: "BLOCKED", pct: 0 },
      { buyer: "UAE Bio-Fuel", amount: "$14.7K", pct: 68, best: true },
    ],
    customsTicks: ["HS 0302.14", "Quarantine Seal", "Bio-Diversion"],
  },
  pharma: {
    id: "pharma",
    pill: "Pharma · GDP Specialist",
    pillAr: "أدوية · تقييم GDP متخصص",
    container: "PHRM-4401",
    cargo: "Biologics · 2–8°C",
    tempCurve: "M 8 44 C 48 44, 80 42, 118 22 C 150 18, 172 20, 192 24",
    staticTemp: "9.6°C",
    rul: "QA HOLD",
    value: "$380K",
    recovery: "QP REVIEW",
    co2: "GDP LOGGED",
    preliminaryBadge: "PHARMA QUARANTINE · NO RESALE",
    clearedBadge: "QP REVIEW LOGGED · AWAITING DUAL-KEY",
    executedBadge: "GDP BONDED HOLD LOGGED (SIMULATED)",
    safetyActionLabel: "Log QP Assessment",
    safetyClearedLabel: "QP Review Logged",
    insuranceTag: "GDP Stability Evidence Pack",
    bids: [
      { buyer: "Resale Channel", amount: "PROHIBITED", pct: 0 },
      { buyer: "Manufacturer QA", amount: "HOLD", pct: 100, best: true },
    ],
    customsTicks: ["HS 3002.15", "Bonded Hold", "QP Filing"],
  },
};

const SEVEN_STAGES = [
  { id: 1, short: "01 Detect Risk", status: "Detecting temperature risk" },
  { id: 2, short: "02 Shelf Life", status: "Estimating remaining shelf life" },
  { id: 3, short: "03 Safety Gate", status: "Assessing cargo & safety rules" },
  { id: 4, short: "04 Strategy", status: "Selecting rescue strategy" },
  { id: 5, short: "05 3 Workflows", status: "Reviewing insurance · customs" },
  { id: 6, short: "06 Rank Bids", status: "Negotiating & ranking offers" },
  { id: 7, short: "07 Dual-Key", status: "Awaiting verification & approval" },
];

interface Props {
  lang: Lang;
  telemetry: SharedTelemetry;
}

export function AgentMissionControlSection({ lang, telemetry }: Props) {
  const [pathway, setPathway] = useState<PathwayId>("green");
  const [running, setRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [activeStage, setActiveStage] = useState(7);
  const [elapsedSec, setElapsedSec] = useState(4.2);
  const [ownerOk, setOwnerOk] = useState(false);
  const [insurerOk, setInsurerOk] = useState(false);
  const [safetyOk, setSafetyOk] = useState(false);

  const sc = SCENARIOS[pathway];
  const readyForApproval = activeStage >= 7 && !running;
  const approved = readyForApproval && ownerOk && insurerOk && safetyOk;

  const trigger = (p: PathwayId) => {
    setPathway(p);
    setOwnerOk(false);
    setInsurerOk(false);
    setSafetyOk(false);
    setRunning(true);
    setHasRun(true);
    setActiveStage(1);
    setElapsedSec(0);
  };

  useEffect(() => {
    if (!running) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let stage = 2; stage <= 7; stage++) {
      timers.push(
        setTimeout(() => {
          setActiveStage(stage);
          setElapsedSec(Number(((stage - 1) * 0.7).toFixed(1)));
          if (stage === 7) setRunning(false);
        }, (stage - 1) * 580)
      );
    }
    return () => timers.forEach(clearTimeout);
  }, [running, pathway]);

  const accent = approved
    ? "#10B981"
    : pathway === "red"
      ? "#EF4444"
      : pathway === "pharma"
        ? "#2563EB"
        : running && activeStage <= 3
          ? "#F59E0B"
          : "#06B6D4";

  // Synchronize live temp & intervene clock with Hero when CS-2048 is active
  const displayTemp = pathway === "green" ? `${telemetry.liveTemp.toFixed(1)}°C` : sc.staticTemp;
  const hh = String(Math.floor(telemetry.interveneSecs / 3600)).padStart(2, "0");
  const mm = String(Math.floor((telemetry.interveneSecs % 3600) / 60)).padStart(2, "0");
  const ss = String(telemetry.interveneSecs % 60).padStart(2, "0");

  const coreStatusText = approved
    ? "Rescue authorized"
    : running
      ? SEVEN_STAGES[Math.min(activeStage - 1, SEVEN_STAGES.length - 1)].status
      : "Awaiting approval";

  const safetyStatusBadge = approved
    ? sc.executedBadge
    : safetyOk
      ? sc.clearedBadge
      : sc.preliminaryBadge;

  const workflowsActive = activeStage >= 5;
  const offersRanked = activeStage >= 6;

  return (
    <section
      id="mission-control"
      className="scroll-mt-24 relative py-20 sm:py-24 bg-gradient-to-b from-[#06101E] via-[#09182D] to-[#06101E] overflow-hidden"
    >
      {/* Subtle top and bottom narrow transitions */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#06B6D4]/25 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[320px] rounded-full blur-[130px] transition-colors duration-700"
        style={{ backgroundColor: `${accent}14` }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 space-y-7">
        {/* Header + Scenario Selectors + Clear Run / Replay Rescue Control */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F1F6FF]">
              {lang === "ar" ? "رصد. قرار. تنسيق. إنقاذ." : "Detect. Decide. Coordinate. Rescue."}
            </h2>
            <p className="text-sm sm:text-base text-[#B0C5DF] max-w-xl">
              {lang === "ar"
                ? "شاهد النواة الذكية ترصد انحراف الحرارة، تشغّل ثلاثة مسارات متوازية، وتنتظر الاعتماد المزدوج."
                : "Watch the autonomous AI core detect a thermal spike, run three parallel workflows, and await dual human approval."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["green", "red", "pharma"] as PathwayId[]).map((pid) => {
              const dot = pid === "green" ? "#10B981" : pid === "red" ? "#EF4444" : "#2563EB";
              const active = pathway === pid;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => trigger(pid)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#153865]/80 border-[#06B6D4]/50 text-[#F1F6FF]"
                      : "bg-[#0C2042]/70 border-white/12 text-[#B0C5DF] hover:border-white/30"
                  }`}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: dot }} />
                  {lang === "ar" ? SCENARIOS[pid].pillAr : SCENARIOS[pid].pill}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => trigger(pathway)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#06B6D4]/45 bg-[#06B6D4]/15 hover:bg-[#06B6D4]/25 px-4 py-2 text-xs font-bold text-[#F1F6FF] transition cursor-pointer"
            >
              {running ? (
                <RotateCcw className="h-3.5 w-3.5 text-[#06B6D4] animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5 text-[#06B6D4] fill-[#06B6D4]" />
              )}
              <span>
                {running
                  ? lang === "ar"
                    ? "جاري التشغيل..."
                    : "Running..."
                  : hasRun
                    ? lang === "ar"
                      ? "إعادة الإنقاذ"
                      : "Replay Rescue"
                    : lang === "ar"
                      ? "تشغيل الإنقاذ"
                      : "Run Rescue"}
              </span>
            </button>
          </div>
        </div>

        {/* VISUAL MISSION CONTROL CANVAS */}
        <div className="bg-[#0C2042]/78 backdrop-blur-md border border-[#06B6D4]/22 shadow-[0_20px_60px_rgba(6,16,30,0.5)] rounded-3xl p-5 sm:p-7 space-y-6">
          {/* ROW 1: Live Telemetry ---> CENTRAL AI CORE ---> 7-Stage Pipeline */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* LEFT: Synchronized Thermal Curve & Clear Time Distinctions */}
            <div className="lg:col-span-4 rounded-2xl bg-[#06101E]/85 border border-white/10 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#F1F6FF] font-bold">{sc.container}</span>
                <span className="flex items-center gap-1 font-mono text-xs text-[#F59E0B] font-bold">
                  <Thermometer className="h-3.5 w-3.5" />
                  {displayTemp}
                </span>
              </div>

              <svg viewBox="0 0 200 68" className="w-full h-16" aria-label="Simulated temperature history">
                <line x1="8" y1="26" x2="192" y2="26" stroke={accent} strokeOpacity="0.35" strokeDasharray="3 3" />
                <motion.path
                  key={pathway + String(running)}
                  d={sc.tempCurve}
                  fill="none"
                  stroke={accent}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: activeStage >= 1 ? 1 : 0 }}
                  transition={{ duration: 0.85 }}
                />
              </svg>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg bg-white/5 px-2.5 py-2">
                  <div className="text-[11px] text-[#B0C5DF]">Shelf Life</div>
                  <div className="font-mono text-[#F1F6FF] font-bold text-xs">
                    {activeStage >= 2 ? sc.rul : "—"}
                  </div>
                </div>
                <div className="rounded-lg bg-white/5 px-2.5 py-2">
                  <div className="text-[11px] text-[#B0C5DF]">Intervene</div>
                  <div className="font-mono text-[#06B6D4] font-bold text-xs flex items-center gap-1">
                    <Clock className="h-3 w-3 shrink-0" />
                    {hh}:{mm}
                  </div>
                </div>
                <div className="rounded-lg bg-white/5 px-2.5 py-2">
                  <div className="text-[11px] text-[#B0C5DF]">Cargo Value</div>
                  <div className="font-mono text-[#F1F6FF] font-bold text-xs">{sc.value}</div>
                </div>
              </div>
            </div>

            {/* CENTER: PULSING DIGITAL AI CORE WITH LIVE CONTEXTUAL STATUS */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center py-2 text-center">
              <div className="relative h-44 w-44 flex items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: running ? 6 : 18, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border border-dashed"
                  style={{ borderColor: `${accent}55` }}
                />
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: running ? 4 : 12, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-3.5 rounded-full border"
                  style={{ borderColor: `${accent}65` }}
                >
                  <span
                    className="absolute -top-1 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                </motion.div>
                <div
                  className="relative z-10 h-28 w-28 rounded-full bg-[#06101E] border-2 flex flex-col items-center justify-center transition-colors duration-500 px-2"
                  style={{ borderColor: accent }}
                >
                  <Cpu className="h-5 w-5 mb-1" style={{ color: accent }} />
                  <span className="font-mono text-[11px] font-bold tracking-wider text-[#F1F6FF]">
                    AI CORE
                  </span>
                  <span className="font-mono text-[11px]" style={{ color: accent }}>
                    {running ? `${elapsedSec.toFixed(1)}s` : `${hh}:${mm}:${ss}`}
                  </span>
                </div>
              </div>

              {/* Short Contextual Status Message */}
              <div className="mt-2 text-xs font-semibold text-[#F1F6FF]">{coreStatusText}</div>

              {/* Distinct, Non-Conflicting Safety Status Pill */}
              <div
                className="mt-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-bold tracking-wide"
                style={{ borderColor: `${accent}55`, backgroundColor: `${accent}16`, color: accent }}
              >
                {safetyStatusBadge}
              </div>
            </div>

            {/* RIGHT: 7-Stage Sequential Autonomous Pipeline */}
            <div className="lg:col-span-4 rounded-2xl bg-[#06101E]/85 border border-white/10 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-[#B0C5DF]">
                <span className="font-semibold text-[#F1F6FF]">Autonomous Pipeline</span>
                <span className="font-mono text-[11px]" style={{ color: accent }}>
                  {sc.cargo}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {SEVEN_STAGES.map((st) => {
                  const done = activeStage >= st.id;
                  const current = running && activeStage === st.id;
                  return (
                    <div
                      key={st.id}
                      className={`rounded-lg border px-2.5 py-1.5 flex items-center gap-1.5 text-[11px] font-medium transition ${
                        current
                          ? "bg-[#06B6D4]/15 border-[#06B6D4]/50 text-[#F1F6FF]"
                          : done
                            ? "bg-white/6 border-white/15 text-[#F1F6FF]"
                            : "bg-transparent border-white/5 text-[#B0C5DF]/45"
                      }`}
                    >
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: done ? accent : "rgba(176,197,223,0.3)" }}
                      />
                      <span className="truncate">{st.short}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-xs">
                <span className="text-[#B0C5DF] flex items-center gap-1.5 font-medium">
                  {pathway === "pharma" ? (
                    <FlaskConical className="h-3.5 w-3.5 text-[#2563EB]" />
                  ) : pathway === "red" ? (
                    <ShieldAlert className="h-3.5 w-3.5 text-[#EF4444]" />
                  ) : (
                    <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
                  )}
                  Est. Recovery
                </span>
                <span className="font-mono font-bold text-[#10B981]">
                  {offersRanked ? sc.recovery : "Calculating..."}
                </span>
              </div>
            </div>
          </div>

          {/* ANIMATED CONDUITS TO 3 PARALLEL WORKFLOWS (Stage-Driven) */}
          <div className="hidden lg:block -my-3">
            <svg viewBox="0 0 1000 32" className="w-full h-8" aria-hidden="true">
              <motion.path
                d="M 500 0 L 500 14 L 166 14 L 166 32 M 500 0 L 500 32 M 500 14 L 834 14 L 834 32"
                fill="none"
                stroke={accent}
                strokeOpacity={workflowsActive ? 0.72 : 0.16}
                strokeWidth="1.8"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: workflowsActive ? 1 : 0.15 }}
                transition={{ duration: 0.55 }}
              />
            </svg>
          </div>

          {/* ROW 2: 3 PARALLEL MINI WORKFLOW INTERFACES (Synchronized to Stage 5–7) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* 1. INSURANCE SCANNER */}
            <div className="relative rounded-2xl bg-[#06101E]/88 border border-white/10 p-4 space-y-3 overflow-hidden">
              {workflowsActive && (
                <div className="animate-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-[#06B6D4]/16 to-transparent" />
              )}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-[#F1F6FF]">
                  <FileText className="h-4 w-4 text-[#06B6D4]" />
                  Insurance
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#10B981]">
                  {activeStage >= 6 ? "DRAFTED" : workflowsActive ? "SCANNING" : "STANDBY"}
                </span>
              </div>
              <div className="rounded-xl bg-[#06B6D4]/10 border border-[#06B6D4]/30 px-3 py-2 text-xs font-medium text-[#F1F6FF]">
                {workflowsActive ? sc.insuranceTag : "Awaiting risk assessment..."}
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  animate={{ width: activeStage >= 6 ? "100%" : workflowsActive ? "55%" : "10%" }}
                  transition={{ duration: 0.5 }}
                  className="h-full rounded-full bg-[#06B6D4]"
                />
              </div>
            </div>

            {/* 2. BUYER NEGOTIATION BARS */}
            <div className="rounded-2xl bg-[#06101E]/88 border border-white/10 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-[#F1F6FF]">
                  <MessageSquare className="h-4 w-4 text-[#10B981]" />
                  Buyer Negotiation
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#10B981]">
                  {offersRanked ? "RANKED · EN/AR" : workflowsActive ? "NEGOTIATING" : "STANDBY"}
                </span>
              </div>
              <div className="space-y-2.5">
                {sc.bids.map((b) => (
                  <div key={b.buyer} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span
                        dir={b.ar ? "rtl" : "ltr"}
                        className={b.best ? "text-[#10B981] font-semibold" : "text-[#B0C5DF]"}
                      >
                        {b.buyer}
                      </span>
                      <span className="font-mono font-bold text-[#F1F6FF]">
                        {offersRanked ? b.amount : workflowsActive ? "..." : "—"}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <motion.div
                        key={pathway + b.buyer + String(offersRanked)}
                        initial={{ width: 0 }}
                        animate={{ width: offersRanked ? `${b.pct}%` : workflowsActive ? "35%" : "0%" }}
                        transition={{ duration: 0.65 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: b.best ? accent : "#2563EB" }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. CUSTOMS MIRSAL-2 CHECKS */}
            <div className="rounded-2xl bg-[#06101E]/88 border border-white/10 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-[#F1F6FF]">
                  <FileCheck2 className="h-4 w-4 text-[#2563EB]" />
                  Customs · Mirsal-2
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#10B981]">
                  {activeStage >= 6 ? "READY" : workflowsActive ? "PREPARING" : "STANDBY"}
                </span>
              </div>
              <div className="space-y-1.5 font-mono text-xs">
                {sc.customsTicks.map((tk, idx) => {
                  const checked = activeStage >= 6 || (workflowsActive && idx === 0);
                  return (
                    <div
                      key={tk}
                      className="flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5 text-[#F1F6FF]"
                    >
                      <span>{tk}</span>
                      <Check
                        className={`h-3.5 w-3.5 transition-opacity ${
                          checked ? "text-[#10B981] opacity-100" : "text-[#B0C5DF] opacity-25"
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ROW 3: GATED DUAL-KEY HUMAN APPROVAL & SIMULATED OUTCOME */}
          <div
            className={`rounded-2xl border p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 transition-colors duration-500 ${
              approved
                ? "bg-[#10B981]/12 border-[#10B981]/55"
                : "bg-[#06101E]/75 border-white/10"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={!readyForApproval}
                onClick={() => setSafetyOk((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition disabled:opacity-45 cursor-pointer ${
                  safetyOk
                    ? "border-[#10B981] bg-[#10B981]/20 text-[#10B981]"
                    : "border-white/15 bg-[#0C2042]/80 text-[#F1F6FF] hover:border-white/35"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{safetyOk ? sc.safetyClearedLabel : sc.safetyActionLabel}</span>
              </button>

              <button
                type="button"
                disabled={!readyForApproval}
                onClick={() => setOwnerOk((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition disabled:opacity-45 cursor-pointer ${
                  ownerOk
                    ? "border-[#10B981] bg-[#10B981] text-[#06101E]"
                    : "border-[#06B6D4]/45 bg-[#06B6D4]/15 hover:bg-[#06B6D4]/25 text-[#F1F6FF]"
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                <span>{ownerOk ? "Owner Signed" : "1. Cargo Owner"}</span>
              </button>

              <button
                type="button"
                disabled={!readyForApproval}
                onClick={() => setInsurerOk((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition disabled:opacity-45 cursor-pointer ${
                  insurerOk
                    ? "border-[#10B981] bg-[#10B981] text-[#06101E]"
                    : "border-[#2563EB]/45 bg-[#2563EB]/18 hover:bg-[#2563EB]/28 text-[#F1F6FF]"
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                <span>{insurerOk ? "Insurer Signed" : "2. Insurer"}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
              <span className="flex items-center gap-1.5 text-[#10B981] font-bold">
                <Leaf className="h-3.5 w-3.5" />
                {sc.co2}
              </span>
              <span
                className={`rounded-full px-3.5 py-1 text-[11px] font-bold border ${
                  approved
                    ? "bg-[#10B981] text-[#06101E] border-[#10B981]"
                    : "bg-white/5 text-[#B0C5DF] border-white/15"
                }`}
              >
                {approved
                  ? `SIMULATED · ${sc.recovery}`
                  : readyForApproval
                    ? "SIMULATED · 3 CHECKS REQUIRED"
                    : "SIMULATION RUNNING..."}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
