"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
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
  X,
} from "lucide-react";
import { Lang } from "@/lib/i18n";
import { SharedTelemetry } from "./CryoSalvageLanding";

type PathwayId = "green" | "red" | "pharma";
type WorkflowKey = "insurance" | "negotiation" | "customs";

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
  insuranceExcerpt: string;
  bids: { buyer: string; amount: string; pct: number; best?: boolean; ar?: boolean; note: string }[];
  customsTicks: string[];
  customsDetail: string;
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
    executedBadge: "DISPATCH CONFIRMED (SIMULATED)",
    safetyActionLabel: "Confirm Inspection",
    safetyClearedLabel: "Inspection Confirmed",
    insuranceTag: "Clause 16 · Sue & Labor Notice",
    insuranceExcerpt:
      "Draft ICC(A) Clause 16 mitigation notice prepared for Sukoon Marine Underwriting — documents 48h berth delay & $148,000 salvage offset (Simulated).",
    bids: [
      {
        buyer: "سوق العوير",
        amount: "$136K",
        pct: 74,
        ar: true,
        note: "«مستعدون لاستلام الشحنة اليوم في سوق العوير» · Cash pickup in 3h",
      },
      {
        buyer: "Emirates Hosp.",
        amount: "$148K",
        pct: 92,
        best: true,
        note: "Conditional offer · Immediate cold-kitchen intake subject to DM inspection",
      },
    ],
    customsTicks: ["HS 0804.40", "Transit → Local", "Gate 4 Slot"],
    customsDetail:
      "Draft Mirsal-2 customs amendment: converts transit manifest to local UAE home-consumption under HS 0804.40.00 with Gate 4 cold-chain release.",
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
    clearedBadge: "QUARANTINE SEALED · AWAITING DUAL-KEY",
    executedBadge: "BIO-DISPOSAL DISPATCHED (SIMULATED)",
    safetyActionLabel: "Confirm Quarantine",
    safetyClearedLabel: "Quarantine Confirmed",
    insuranceTag: "Total-Loss & Bio-Mitigation Notice",
    insuranceExcerpt:
      "Critical 14.8°C genset breach logged. Human-food sale hard-blocked; surveyor evidence packet & landfill-fee avoidance notice drafted (Simulated).",
    bids: [
      {
        buyer: "Food Buyers",
        amount: "BLOCKED",
        pct: 0,
        note: "Automatically blocked under HACCP critical temperature threshold",
      },
      {
        buyer: "UAE Bio-Fuel",
        amount: "$14.7K",
        pct: 68,
        best: true,
        note: "Certified non-food anaerobic digestion & biofuel feedstock intake",
      },
    ],
    customsTicks: ["HS 0302.14", "Quarantine Seal", "Bio-Diversion"],
    customsDetail:
      "Draft non-food bio-diversion manifest prepared with Dubai Municipality quarantine seal & industrial feedstock routing.",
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
    executedBadge: "GDP BONDED HOLD CONFIRMED (SIMULATED)",
    safetyActionLabel: "Log QP Assessment",
    safetyClearedLabel: "QP Review Logged",
    insuranceTag: "GDP Stability Evidence Pack",
    insuranceExcerpt:
      "2–8°C excursion packet compiled for Qualified Person (QP) & manufacturer stability dossier verification. Commercial resale strictly prohibited (Simulated).",
    bids: [
      {
        buyer: "Secondary Resale",
        amount: "PROHIBITED",
        pct: 0,
        note: "Pharmaceutical secondary market diversion is strictly prohibited",
      },
      {
        buyer: "Manufacturer QA",
        amount: "BONDED HOLD",
        pct: 100,
        best: true,
        note: "Routed to bonded GDP cold vault pending Qualified Person release",
      },
    ],
    customsTicks: ["HS 3002.15", "Bonded Vault", "QP Filing"],
    customsDetail:
      "Bonded cold-storage transfer request prepared under UAE MOHAP / GDP quarantine protocol awaiting Qualified Person sign-off.",
  },
};

const NINE_STAGES = [
  { id: 1, short: "01 Anomaly", status: "Analyzing temperature history" },
  { id: 2, short: "02 Shelf Life", status: "Estimating shelf life" },
  { id: 3, short: "03 Safety Check", status: "Checking safety eligibility" },
  { id: 4, short: "04 Strategy", status: "Selecting recovery strategy" },
  { id: 5, short: "05 3 Workflows", status: "Extracting clause · Negotiating · Customs" },
  { id: 6, short: "06 Compare Bids", status: "Comparing eligible buyer offers" },
  { id: 7, short: "07 Plan Ready", status: "Presenting recommended recovery plan" },
  { id: 8, short: "08 Approvals", status: "Awaiting approvals" },
];

interface Props {
  lang: Lang;
  telemetry: SharedTelemetry;
}

export function AgentMissionControlSection({ lang, telemetry }: Props) {
  const [pathway, setPathway] = useState<PathwayId>("green");
  const [running, setRunning] = useState(false);
  const [runCount, setRunCount] = useState(0);
  const [activeStage, setActiveStage] = useState(8);
  const [elapsedSec, setElapsedSec] = useState(4.9);
  const [ownerOk, setOwnerOk] = useState(false);
  const [insurerOk, setInsurerOk] = useState(false);
  const [safetyOk, setSafetyOk] = useState(false);
  const [inspectedWorkflow, setInspectedWorkflow] = useState<WorkflowKey | null>(null);

  const sc = SCENARIOS[pathway];
  const readyForApproval = activeStage >= 8 && !running;
  // Stage 9 (Simulated dispatch confirmed) is reached ONLY after all 3 required checks
  const approved = readyForApproval && ownerOk && insurerOk && safetyOk;

  const trigger = (p: PathwayId) => {
    setPathway(p);
    setOwnerOk(false);
    setInsurerOk(false);
    setSafetyOk(false);
    setInspectedWorkflow(null);
    setRunning(true);
    setRunCount((c) => c + 1);
    setActiveStage(1);
    setElapsedSec(0);
  };

  useEffect(() => {
    if (!running) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let stage = 2; stage <= 8; stage++) {
      timers.push(
        setTimeout(() => {
          setActiveStage(stage);
          setElapsedSec(Number(((stage - 1) * 0.7).toFixed(1)));
          if (stage === 8) setRunning(false);
        }, (stage - 1) * 560)
      );
    }
    return () => timers.forEach(clearTimeout);
  }, [running, runCount]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspectedWorkflow(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const accent = approved
    ? "#119C76"
    : pathway === "red"
      ? "#EF4444"
      : pathway === "pharma"
        ? "#2563EB"
        : running && activeStage <= 3
          ? "#E5A32B"
          : "#08B4CB";

  // Synchronize live temp & intervene clock with Hero when CS-2048 is active
  const displayTemp = pathway === "green" ? `${telemetry.liveTemp.toFixed(1)}°C` : sc.staticTemp;
  const hh = String(Math.floor(telemetry.interveneSecs / 3600)).padStart(2, "0");
  const mm = String(Math.floor((telemetry.interveneSecs % 3600) / 60)).padStart(2, "0");
  const ss = String(telemetry.interveneSecs % 60).padStart(2, "0");

  const coreStatusText = approved
    ? "09 · Simulated dispatch confirmed"
    : NINE_STAGES[Math.min(activeStage - 1, NINE_STAGES.length - 1)].status;

  const safetyStatusBadge =
    activeStage < 3
      ? "ASSESSING SAFETY ELIGIBILITY…"
      : approved
        ? sc.executedBadge
        : safetyOk
          ? sc.clearedBadge
          : sc.preliminaryBadge;

  const workflowsActive = activeStage >= 5;
  const docsGenerated = activeStage >= 6;
  const offersCompared = activeStage >= 6;
  const planRecommended = activeStage >= 7;

  const packetsToCore = running && activeStage >= 1 && activeStage <= 4;
  const packetsToWorkflows = running && activeStage >= 5 && activeStage <= 7;

  return (
    <section
      id="mission-control"
      className="scroll-mt-24 relative py-20 sm:py-24 bg-gradient-to-b from-[#081525] via-[#0B1C33] to-[#081525] overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#08B4CB]/25 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[300px] rounded-full blur-[130px] transition-colors duration-700"
        style={{ backgroundColor: `${accent}12` }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 space-y-7">
        {/* Header + Scenario Selectors + Clear Run / Replay Rescue Control */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F4F7FA]">
              {lang === "ar" ? "رصد. قرار. تنسيق. إنقاذ." : "Detect. Decide. Coordinate. Rescue."}
            </h2>
            <p className="text-sm sm:text-base text-[#B0C5DF] max-w-xl">
              {lang === "ar"
                ? "شاهد النواة الذكية ترصد انحراف الحرارة، تشغّل ثلاثة مسارات متوازية، وتنتظر الاعتماد المزدوج."
                : "Watch the autonomous AI core detect a thermal spike, execute three parallel workflows, and await dual human approval."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["green", "red", "pharma"] as PathwayId[]).map((pid) => {
              const dot = pid === "green" ? "#119C76" : pid === "red" ? "#EF4444" : "#2563EB";
              const active = pathway === pid;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => trigger(pid)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#153865]/85 border-[#08B4CB]/55 text-[#F4F7FA]"
                      : "bg-[#102640]/70 border-white/12 text-[#B0C5DF] hover:border-white/30"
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
              className="inline-flex items-center gap-1.5 rounded-full border border-[#08B4CB]/50 bg-[#08B4CB]/15 hover:bg-[#08B4CB]/25 px-4 py-2 text-xs font-bold text-[#F4F7FA] transition cursor-pointer"
            >
              {running ? (
                <RotateCcw className="h-3.5 w-3.5 text-[#08B4CB] animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5 text-[#08B4CB] fill-[#08B4CB]" />
              )}
              <span>
                {running
                  ? lang === "ar"
                    ? "جاري التشغيل..."
                    : "Running..."
                  : runCount > 0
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
        <div className="bg-[#102640]/80 backdrop-blur-md border border-[#08B4CB]/22 shadow-[0_20px_60px_rgba(8,21,37,0.5)] rounded-3xl p-5 sm:p-7 space-y-6">
          {/* ROW 1: Live Telemetry --(data packets)--> CENTRAL AI CORE ---> 9-Stage Pipeline */}
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* LEFT: Synchronized Thermal Curve & Clear Time Distinctions */}
            <div className="lg:col-span-4 rounded-2xl bg-[#081525]/88 border border-white/10 p-4 space-y-3 relative">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#F4F7FA] font-bold">{sc.container}</span>
                <span className="flex items-center gap-1 font-mono text-xs text-[#E5A32B] font-bold">
                  <Thermometer className="h-3.5 w-3.5" />
                  {displayTemp}
                </span>
              </div>

              <svg viewBox="0 0 200 68" className="w-full h-16" aria-label="Simulated temperature history">
                <line x1="8" y1="26" x2="192" y2="26" stroke={accent} strokeOpacity="0.35" strokeDasharray="3 3" />
                <motion.path
                  key={`${pathway}-${runCount}`}
                  d={sc.tempCurve}
                  fill="none"
                  stroke={accent}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: activeStage >= 1 ? 1 : 0 }}
                  transition={{ duration: 0.8 }}
                />
              </svg>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg bg-white/5 px-2.5 py-2">
                  <div className="text-[11px] text-[#B0C5DF]">Shelf Life</div>
                  <div className="font-mono text-[#F4F7FA] font-bold text-xs">
                    {activeStage >= 2 ? sc.rul : "…"}
                  </div>
                </div>
                <div className="rounded-lg bg-white/5 px-2.5 py-2">
                  <div className="text-[11px] text-[#B0C5DF]">Intervene</div>
                  <div className="font-mono text-[#08B4CB] font-bold text-xs flex items-center gap-1">
                    <Clock className="h-3 w-3 shrink-0" />
                    {hh}:{mm}
                  </div>
                </div>
                <div className="rounded-lg bg-white/5 px-2.5 py-2">
                  <div className="text-[11px] text-[#B0C5DF]">Cargo Value</div>
                  <div className="font-mono text-[#F4F7FA] font-bold text-xs">{sc.value}</div>
                </div>
              </div>

              {/* Animated Data Packets: Container Telemetry -> AI Core (Stages 1–4) */}
              <div
                aria-hidden="true"
                className="hidden lg:block pointer-events-none absolute -right-7 top-1/2 -translate-y-1/2 w-8 h-3"
              >
                <div className="absolute inset-x-0 top-1/2 h-px bg-[#08B4CB]/30" />
                {packetsToCore &&
                  [0, 1].map((idx) => (
                    <motion.span
                      key={`in-pkt-${runCount}-${idx}`}
                      className="absolute top-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-[#08B4CB]"
                      initial={{ left: 0, opacity: 0 }}
                      animate={{ left: ["0%", "100%"], opacity: [0, 1, 0] }}
                      transition={{
                        duration: 0.85,
                        delay: idx * 0.4,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                  ))}
              </div>
            </div>

            {/* CENTER: PULSING DIGITAL AI CORE WITH STATE-DRIVEN ACTION LABEL */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center py-2 text-center">
              <div className="relative h-44 w-44 flex items-center justify-center">
                <motion.div
                  animate={running ? { rotate: 360 } : { rotate: 0 }}
                  transition={running ? { duration: 7, repeat: Infinity, ease: "linear" } : { duration: 0.5 }}
                  className="absolute inset-0 rounded-full border border-dashed"
                  style={{ borderColor: `${accent}55` }}
                />
                <motion.div
                  animate={running ? { rotate: -360 } : { rotate: 0 }}
                  transition={running ? { duration: 5, repeat: Infinity, ease: "linear" } : { duration: 0.5 }}
                  className="absolute inset-3.5 rounded-full border"
                  style={{ borderColor: `${accent}65` }}
                >
                  <span
                    className="absolute -top-1 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full"
                    style={{ backgroundColor: accent }}
                  />
                </motion.div>
                <div
                  className="relative z-10 h-28 w-28 rounded-full bg-[#081525] border-2 flex flex-col items-center justify-center transition-colors duration-500 px-2"
                  style={{ borderColor: accent }}
                >
                  <Cpu className="h-5 w-5 mb-1" style={{ color: accent }} />
                  <span className="font-mono text-[11px] font-bold tracking-wider text-[#F4F7FA]">
                    AI CORE
                  </span>
                  <span className="font-mono text-[11px]" style={{ color: accent }}>
                    {running ? `${elapsedSec.toFixed(1)}s` : `${hh}:${mm}:${ss}`}
                  </span>
                </div>
              </div>

              {/* State-Driven Contextual Action Label */}
              <div aria-live="polite" className="mt-2 text-xs font-semibold text-[#F4F7FA]">
                {coreStatusText}
              </div>

              {/* Distinct, Non-Conflicting Safety Status Pill */}
              <div
                className="mt-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-bold tracking-wide"
                style={{ borderColor: `${accent}55`, backgroundColor: `${accent}16`, color: accent }}
              >
                {safetyStatusBadge}
              </div>
            </div>

            {/* RIGHT: Progressive Autonomous Pipeline + Synchronized Recovery Estimate */}
            <div className="lg:col-span-4 rounded-2xl bg-[#081525]/88 border border-white/10 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs text-[#B0C5DF]">
                <span className="font-semibold text-[#F4F7FA]">Autonomous Pipeline</span>
                <span className="font-mono text-[11px]" style={{ color: accent }}>
                  {sc.cargo}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {NINE_STAGES.map((st) => {
                  const done = activeStage >= st.id;
                  const current = running && activeStage === st.id;
                  return (
                    <div
                      key={st.id}
                      className={`rounded-lg border px-2.5 py-1.5 flex items-center gap-1.5 text-[11px] font-medium transition ${
                        current
                          ? "bg-[#08B4CB]/18 border-[#08B4CB]/55 text-[#F4F7FA]"
                          : done
                            ? "bg-white/6 border-white/15 text-[#F4F7FA]"
                            : "bg-transparent border-white/5 text-[#B0C5DF]/40"
                      }`}
                    >
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: done ? accent : "rgba(176,197,223,0.28)" }}
                      />
                      <span className="truncate">{st.short}</span>
                    </div>
                  );
                })}
              </div>

              {/* Stage 9 Dispatch Indicator + Recommended Recovery (Never $0 with stale offers!) */}
              <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-xs">
                <span className="text-[#B0C5DF] flex items-center gap-1.5 font-medium">
                  {pathway === "pharma" ? (
                    <FlaskConical className="h-3.5 w-3.5 text-[#2563EB]" />
                  ) : pathway === "red" ? (
                    <ShieldAlert className="h-3.5 w-3.5 text-[#EF4444]" />
                  ) : (
                    <ShieldCheck className="h-3.5 w-3.5 text-[#119C76]" />
                  )}
                  {planRecommended ? "Recommended Recovery" : "Potential Recovery"}
                </span>
                <span className="font-mono font-bold text-[#119C76]">
                  {planRecommended
                    ? sc.recovery
                    : workflowsActive
                      ? "Awaiting offers…"
                      : "Pending"}
                </span>
              </div>
            </div>
          </div>

          {/* ANIMATED CONDUITS + DATA PACKETS FROM AI CORE TO 3 PARALLEL WORKFLOWS */}
          <div className="hidden lg:block -my-3">
            <svg viewBox="0 0 1000 36" className="w-full h-9" aria-hidden="true">
              <path
                d="M 500 0 L 500 16 L 166 16 L 166 36 M 500 0 L 500 36 M 500 16 L 834 16 L 834 36"
                fill="none"
                stroke={accent}
                strokeOpacity={workflowsActive ? 0.65 : 0.16}
                strokeWidth="1.8"
                strokeDasharray={workflowsActive ? "0" : "4 4"}
              />
              {packetsToWorkflows &&
                [166, 500, 834].map((tx, idx) => (
                  <motion.circle
                    key={`wf-pkt-${runCount}-${tx}`}
                    r="4"
                    fill="#08B4CB"
                    initial={{ cx: 500, cy: 2, opacity: 0 }}
                    animate={{
                      cx: [500, 500, tx, tx],
                      cy: [2, 16, 16, 34],
                      opacity: [0, 1, 1, 0],
                    }}
                    transition={{
                      duration: 1.05,
                      delay: idx * 0.14,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                ))}
            </svg>
          </div>

          {/* ROW 2: 3 PARALLEL WORKFLOW INTERFACES (Hover = live action, Click = inspect detail) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* 1. INSURANCE SCANNER */}
            <button
              type="button"
              onClick={() =>
                setInspectedWorkflow((w) => (w === "insurance" ? null : "insurance"))
              }
              className={`group text-left relative rounded-2xl bg-[#081525]/88 border p-4 space-y-3 overflow-hidden transition cursor-pointer focus-visible:outline-2 focus-visible:outline-[#08B4CB] ${
                inspectedWorkflow === "insurance"
                  ? "border-[#08B4CB]"
                  : "border-white/10 hover:border-[#08B4CB]/50"
              }`}
            >
              {activeStage === 5 && (
                <div className="animate-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-[#08B4CB]/16 to-transparent" />
              )}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-[#F4F7FA]">
                  <FileText className="h-4 w-4 text-[#08B4CB]" />
                  01 · Insurance
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#119C76]">
                  {docsGenerated ? "DRAFT READY · SIM" : workflowsActive ? "EXTRACTING…" : "STANDBY"}
                </span>
              </div>
              <div className="rounded-xl bg-[#08B4CB]/10 border border-[#08B4CB]/25 px-3 py-2 text-xs font-medium text-[#F4F7FA]">
                {docsGenerated
                  ? sc.insuranceTag
                  : workflowsActive
                    ? "Extracting Sue & Labor clause…"
                    : "Pending strategy selection"}
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  animate={{ width: docsGenerated ? "100%" : workflowsActive ? "52%" : "0%" }}
                  transition={{ duration: 0.45 }}
                  className="h-full rounded-full bg-[#08B4CB]"
                />
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0 transition-transform duration-200 bg-[#102640]/95 border-t border-[#08B4CB]/30 px-4 py-1.5 text-[11px] text-[#F4F7FA]">
                <span className="text-[#08B4CB] font-semibold">Now:</span>{" "}
                {docsGenerated
                  ? "Draft notice ready · click to inspect"
                  : workflowsActive
                    ? "Extracting insurance clause"
                    : "Waiting for risk assessment"}
              </div>
            </button>

            {/* 2. BUYER NEGOTIATION BARS */}
            <button
              type="button"
              onClick={() =>
                setInspectedWorkflow((w) => (w === "negotiation" ? null : "negotiation"))
              }
              className={`group text-left relative rounded-2xl bg-[#081525]/88 border p-4 space-y-3 overflow-hidden transition cursor-pointer focus-visible:outline-2 focus-visible:outline-[#08B4CB] ${
                inspectedWorkflow === "negotiation"
                  ? "border-[#119C76]"
                  : "border-white/10 hover:border-[#119C76]/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-[#F4F7FA]">
                  <MessageSquare className="h-4 w-4 text-[#119C76]" />
                  02 · {pathway === "red" ? "Bio-Disposition" : pathway === "pharma" ? "GDP Routing" : "Buyer Negotiation"}
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#119C76]">
                  {approved
                    ? "CONFIRMED · SIM"
                    : offersCompared
                      ? "CONDITIONAL · EN/AR"
                      : workflowsActive
                        ? "NEGOTIATING…"
                        : "STANDBY"}
                </span>
              </div>
              <div className="space-y-2.5">
                {sc.bids.map((b, idx) => (
                  <div key={b.buyer} className="space-y-1">
                    <div dir="ltr" className="flex items-center justify-between gap-2 text-xs">
                      <span
                        dir={b.ar ? "rtl" : "ltr"}
                        className={`min-w-0 flex-1 truncate ${
                          offersCompared && b.best ? "text-[#119C76] font-semibold" : "text-[#B0C5DF]"
                        }`}
                      >
                        {offersCompared ? b.buyer : workflowsActive ? `Contacting channel ${idx + 1}…` : "—"}
                      </span>
                      <span dir="ltr" className="font-mono font-bold text-[#F4F7FA] shrink-0">
                        {offersCompared ? b.amount : "—"}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <motion.div
                        animate={{
                          width: offersCompared ? `${b.pct}%` : workflowsActive ? "24%" : "0%",
                        }}
                        transition={{ duration: 0.55 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: b.best && offersCompared ? accent : "#2563EB" }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0 transition-transform duration-200 bg-[#102640]/95 border-t border-[#119C76]/30 px-4 py-1.5 text-[11px] text-[#F4F7FA]">
                <span className="text-[#119C76] font-semibold">Now:</span>{" "}
                {planRecommended
                  ? `Selected: ${sc.recovery} · click to inspect`
                  : workflowsActive
                    ? "Negotiating with buyers"
                    : "Waiting for strategy"}
              </div>
            </button>

            {/* 3. CUSTOMS MIRSAL-2 CHECKS */}
            <button
              type="button"
              onClick={() =>
                setInspectedWorkflow((w) => (w === "customs" ? null : "customs"))
              }
              className={`group text-left relative rounded-2xl bg-[#081525]/88 border p-4 space-y-3 overflow-hidden transition cursor-pointer focus-visible:outline-2 focus-visible:outline-[#08B4CB] ${
                inspectedWorkflow === "customs"
                  ? "border-[#2563EB]"
                  : "border-white/10 hover:border-[#2563EB]/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold text-[#F4F7FA]">
                  <FileCheck2 className="h-4 w-4 text-[#2563EB]" />
                  03 · Customs · Mirsal-2
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#119C76]">
                  {planRecommended ? "DRAFT READY" : workflowsActive ? "PREPARING…" : "STANDBY"}
                </span>
              </div>
              <div className="space-y-1.5 font-mono text-xs">
                {sc.customsTicks.map((tk, idx) => {
                  const checked =
                    planRecommended || (offersCompared && idx <= 1) || (workflowsActive && idx === 0);
                  return (
                    <div
                      key={tk}
                      className="flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5 text-[#F4F7FA]"
                    >
                      <span>{checked ? tk : "Pending…"}</span>
                      <Check
                        className={`h-3.5 w-3.5 transition-opacity ${
                          checked ? "text-[#119C76] opacity-100" : "text-[#B0C5DF] opacity-20"
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0 transition-transform duration-200 bg-[#102640]/95 border-t border-[#2563EB]/30 px-4 py-1.5 text-[11px] text-[#F4F7FA]">
                <span className="text-[#60A5FA] font-semibold">Now:</span>{" "}
                {planRecommended
                  ? "Amendment ready · click to inspect"
                  : workflowsActive
                    ? "Preparing customs amendment"
                    : "Waiting for strategy"}
              </div>
            </button>
          </div>

          {/* PROGRESSIVE DISCLOSURE DETAIL DRAWER WHEN A WORKFLOW IS CLICKED */}
          <AnimatePresence>
            {inspectedWorkflow && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden"
              >
                <div className="rounded-2xl bg-[#081525]/92 border border-[#08B4CB]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1 text-xs">
                    <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#08B4CB]">
                      {inspectedWorkflow === "insurance"
                        ? "01 · Insurance Clause & Mitigation Notice (Simulated)"
                        : inspectedWorkflow === "negotiation"
                          ? "02 · Live Buyer Offers & Safety Conditions (Simulated)"
                          : "03 · Mirsal-2 Customs Amendment Preview (Simulated)"}
                    </div>
                    {inspectedWorkflow === "insurance" && (
                      <p className="text-[#DFE9F1] leading-relaxed">
                        {docsGenerated
                          ? sc.insuranceExcerpt
                          : "Agent is still scanning policy schedule — document will appear at Stage 06."}
                      </p>
                    )}
                    {inspectedWorkflow === "negotiation" && (
                      <div className="space-y-1 text-[#DFE9F1]">
                        {offersCompared ? (
                          sc.bids.map((b) => (
                            <div key={b.buyer}>
                              <span className="font-semibold text-white">{b.buyer}</span> ({b.amount}):{" "}
                              <span className="text-[#B0C5DF]">{b.note}</span>
                            </div>
                          ))
                        ) : (
                          <p>Negotiating with verified buyers — ranked offers appear at Stage 06.</p>
                        )}
                      </div>
                    )}
                    {inspectedWorkflow === "customs" && (
                      <p className="text-[#DFE9F1] leading-relaxed">
                        {planRecommended
                          ? sc.customsDetail
                          : "Preparing Mirsal-2 fields — draft ready at Stage 07."}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href="/demo"
                      className="inline-flex items-center gap-1 rounded-xl bg-[#08B4CB]/18 hover:bg-[#08B4CB]/28 border border-[#08B4CB]/45 px-3 py-2 text-xs font-bold text-[#F4F7FA] transition"
                    >
                      <span>Open Full Console</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setInspectedWorkflow(null)}
                      aria-label="Close workflow details"
                      className="rounded-lg border border-white/15 p-1.5 text-[#B0C5DF] hover:text-white cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ROW 3: GATED DUAL-KEY HUMAN APPROVAL & STAGE 09 DISPATCH */}
          <div
            className={`rounded-2xl border p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 transition-colors duration-500 ${
              approved
                ? "bg-[#119C76]/15 border-[#119C76]/55"
                : "bg-[#081525]/78 border-white/10"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={!readyForApproval}
                onClick={() => setSafetyOk((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                  safetyOk
                    ? "border-[#119C76] bg-[#119C76]/20 text-[#5CC9A4]"
                    : "border-white/15 bg-[#102640]/85 text-[#F4F7FA] hover:border-white/35"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{safetyOk ? sc.safetyClearedLabel : sc.safetyActionLabel}</span>
              </button>

              <button
                type="button"
                disabled={!readyForApproval}
                onClick={() => setOwnerOk((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                  ownerOk
                    ? "border-[#119C76] bg-[#119C76] text-[#081525]"
                    : "border-[#08B4CB]/45 bg-[#08B4CB]/15 hover:bg-[#08B4CB]/25 text-[#F4F7FA]"
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                <span>{ownerOk ? "Owner Signed" : "1. Cargo Owner"}</span>
              </button>

              <button
                type="button"
                disabled={!readyForApproval}
                onClick={() => setInsurerOk((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                  insurerOk
                    ? "border-[#119C76] bg-[#119C76] text-[#081525]"
                    : "border-[#2563EB]/45 bg-[#2563EB]/20 hover:bg-[#2563EB]/30 text-[#F4F7FA]"
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                <span>{insurerOk ? "Insurer Signed" : "2. Insurer"}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
              <span className="flex items-center gap-1.5 text-[#119C76] font-bold">
                <Leaf className="h-3.5 w-3.5" />
                {sc.co2}
              </span>
              <span
                className={`rounded-full px-3.5 py-1 text-[11px] font-bold border ${
                  approved
                    ? "bg-[#119C76] text-[#081525] border-[#119C76]"
                    : "bg-white/5 text-[#B0C5DF] border-white/15"
                }`}
              >
                {approved
                  ? `09 · DISPATCHED (SIM) · ${sc.recovery}`
                  : readyForApproval
                    ? "08 · AWAITING 3 APPROVALS (SIM)"
                    : "AGENT EXECUTING · LOCKED"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
