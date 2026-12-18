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

const CURVE_ENDPOINTS: Record<PathwayId, { x: number; y: number }> = {
  green: { x: 192, y: 22 },
  red: { x: 192, y: 14 },
  pharma: { x: 192, y: 24 },
};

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
  const curveEnd = CURVE_ENDPOINTS[pathway];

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
        <div className="bg-[#102640]/80 backdrop-blur-md border border-[#08B4CB]/22 shadow-[0_24px_70px_rgba(8,21,37,0.58)] rounded-3xl p-5 sm:p-7 space-y-6">
          {/* ROW 1: Live Telemetry --(data packets)--> CENTRAL AI CORE ---> 9-Stage Pipeline */}
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
            {/* LEFT: Synchronized Thermal Curve & Clear Time Distinctions */}
            <div className="lg:col-span-4 rounded-2xl bg-[#081525]/92 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] p-4 sm:p-5 flex flex-col justify-between gap-3.5 relative">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: accent, boxShadow: `0 0 8px ${accent}99` }}
                  />
                  <span dir="ltr" className="font-mono text-xs text-[#F4F7FA] font-bold tracking-tight tabular-nums truncate">
                    {sc.container}
                  </span>
                </div>
                <span
                  dir="ltr"
                  className="inline-flex items-center gap-1 rounded-full bg-[#E5A32B]/12 border border-[#E5A32B]/30 px-2.5 py-0.5 font-mono text-xs text-[#E5A32B] font-bold tabular-nums shrink-0"
                >
                  <Thermometer className="h-3.5 w-3.5" />
                  {displayTemp}
                </span>
              </div>

              <div className="rounded-xl bg-[#0B1C33]/65 border border-white/[0.06] px-2 pt-2.5 pb-1.5">
                <svg viewBox="0 0 200 68" className="w-full h-[74px]" aria-label="Simulated temperature history">
                  <defs>
                    <linearGradient id={`curve-fill-${pathway}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
                      <stop offset="100%" stopColor={accent} stopOpacity="0" />
                    </linearGradient>
                    <filter id={`peak-glow-${pathway}`} x="-80%" y="-80%" width="260%" height="260%">
                      <feGaussianBlur stdDeviation="2.6" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Subtle baseline grid */}
                  <line x1="8" y1="12" x2="192" y2="12" stroke="#DFE9F1" strokeOpacity="0.06" strokeWidth="1" />
                  <line x1="8" y1="26" x2="192" y2="26" stroke={accent} strokeOpacity="0.38" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="8" y1="42" x2="192" y2="42" stroke="#DFE9F1" strokeOpacity="0.07" strokeWidth="1" />
                  <line x1="8" y1="58" x2="192" y2="58" stroke="#DFE9F1" strokeOpacity="0.1" strokeWidth="1" />
                  {[54, 100, 146].map((gx) => (
                    <line key={gx} x1={gx} y1="10" x2={gx} y2="60" stroke="#DFE9F1" strokeOpacity="0.045" strokeWidth="1" />
                  ))}

                  {/* Subtle gradient area under curve */}
                  <motion.path
                    key={`area-${pathway}-${runCount}`}
                    d={`${sc.tempCurve} L 192 62 L 8 62 Z`}
                    fill={`url(#curve-fill-${pathway})`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: activeStage >= 1 ? 1 : 0 }}
                    transition={{ duration: 0.7 }}
                  />

                  {/* Main temperature curve */}
                  <motion.path
                    key={`${pathway}-${runCount}`}
                    d={sc.tempCurve}
                    fill="none"
                    stroke={accent}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: activeStage >= 1 ? 1 : 0 }}
                    transition={{ duration: 0.8 }}
                  />

                  {/* Peak / current endpoint dot with subtle glow */}
                  {activeStage >= 1 && (
                    <motion.g
                      key={`dot-${pathway}-${runCount}`}
                      initial={{ opacity: 0, scale: 0.4 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.35, delay: 0.65 }}
                      style={{ transformOrigin: `${curveEnd.x}px ${curveEnd.y}px` }}
                    >
                      <circle
                        cx={curveEnd.x}
                        cy={curveEnd.y}
                        r="6.5"
                        fill={accent}
                        fillOpacity="0.22"
                      />
                      <circle
                        cx={curveEnd.x}
                        cy={curveEnd.y}
                        r="3.2"
                        fill="#F4F7FA"
                        stroke={accent}
                        strokeWidth="1.8"
                        filter={`url(#peak-glow-${pathway})`}
                      />
                    </motion.g>
                  )}
                </svg>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-white/[0.04] border border-white/[0.06] px-2.5 py-2 text-start">
                  <div className="text-[11px] text-[#B0C5DF]/85 leading-tight">Shelf Life</div>
                  <div dir="ltr" className="mt-0.5 font-mono text-[#F4F7FA] font-bold text-xs tabular-nums">
                    {activeStage >= 2 ? sc.rul : "…"}
                  </div>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/[0.06] px-2.5 py-2 text-start">
                  <div className="text-[11px] text-[#B0C5DF]/85 leading-tight">Intervene</div>
                  <div dir="ltr" className="mt-0.5 font-mono text-[#08B4CB] font-bold text-xs flex items-center gap-1 tabular-nums">
                    <Clock className="h-3 w-3 shrink-0" />
                    {hh}:{mm}
                  </div>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/[0.06] px-2.5 py-2 text-start">
                  <div className="text-[11px] text-[#B0C5DF]/85 leading-tight">Cargo Value</div>
                  <div dir="ltr" className="mt-0.5 font-mono text-[#F4F7FA] font-bold text-xs tabular-nums">
                    {sc.value}
                  </div>
                </div>
              </div>

              {/* Animated Data Packets: Container Telemetry -> AI Core (Stages 1–4) */}
              <div
                aria-hidden="true"
                className="hidden lg:block pointer-events-none absolute -end-7 top-1/2 -translate-y-1/2 w-8 h-3 rtl:rotate-180"
              >
                <div className="absolute inset-x-0 top-1/2 h-px bg-[#08B4CB]/30" />
                {packetsToCore &&
                  [0, 1].map((idx) => (
                    <motion.span
                      key={`in-pkt-${runCount}-${idx}`}
                      className="absolute top-1/2 -translate-y-1/2 h-2 w-2 rounded-full bg-[#08B4CB] shadow-[0_0_8px_#08B4CB]"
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
            <div className="lg:col-span-4 flex flex-col items-center justify-center py-3 text-center">
              <div className="relative h-48 w-48 flex items-center justify-center">
                {/* Ambient core halo */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-full blur-2xl opacity-25 transition-colors duration-500"
                  style={{ backgroundColor: accent }}
                />

                {/* Outer precision dashed ring */}
                <motion.div
                  animate={running ? { rotate: 360 } : { rotate: 0 }}
                  transition={running ? { duration: 9, repeat: Infinity, ease: "linear" } : { duration: 0.5 }}
                  className="absolute inset-0 rounded-full border border-dashed"
                  style={{ borderColor: `${accent}42` }}
                />

                {/* Middle hairline orbital ring */}
                <motion.div
                  animate={running ? { rotate: -360 } : { rotate: 0 }}
                  transition={running ? { duration: 5.5, repeat: Infinity, ease: "linear" } : { duration: 0.5 }}
                  className="absolute inset-3 rounded-full border"
                  style={{ borderColor: `${accent}60` }}
                >
                  <span
                    className="absolute -top-1 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full"
                    style={{ backgroundColor: accent, boxShadow: `0 0 10px ${accent}` }}
                  />
                </motion.div>

                {/* Inner stabilizer ring */}
                <div
                  className="absolute inset-6 rounded-full border"
                  style={{ borderColor: `${accent}24` }}
                />

                {/* Core medallion */}
                <div
                  className="relative z-10 h-[118px] w-[118px] rounded-full bg-gradient-to-b from-[#102640] via-[#0A1A2F] to-[#081525] border-[1.75px] shadow-[0_0_28px_rgba(8,21,37,0.85),inset_0_1px_1px_rgba(255,255,255,0.12)] flex flex-col items-center justify-center transition-colors duration-500 px-2"
                  style={{ borderColor: accent }}
                >
                  <div
                    className="h-8 w-8 rounded-full flex items-center justify-center mb-1 border"
                    style={{ backgroundColor: `${accent}18`, borderColor: `${accent}40` }}
                  >
                    <Cpu className="h-4 w-4" style={{ color: accent }} />
                  </div>
                  <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#F4F7FA]">
                    AI CORE
                  </span>
                  <span dir="ltr" className="mt-0.5 font-mono text-[11px] font-semibold tabular-nums" style={{ color: accent }}>
                    {running ? `${elapsedSec.toFixed(1)}s` : `${hh}:${mm}:${ss}`}
                  </span>
                </div>
              </div>

              {/* State-Driven Contextual Action Label */}
              <div
                aria-live="polite"
                className="mt-2.5 inline-flex items-center gap-2 text-xs font-semibold text-[#F4F7FA] max-w-[260px]"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full shrink-0 ${running ? "animate-pulse" : ""}`}
                  style={{ backgroundColor: accent }}
                />
                <span className="truncate">{coreStatusText}</span>
              </div>

              {/* Distinct, Non-Conflicting Safety Status Pill */}
              <div
                className="mt-2 inline-flex items-center justify-center rounded-full border px-3 py-1 font-mono text-[10px] sm:text-[11px] font-bold tracking-wider shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                style={{ borderColor: `${accent}50`, backgroundColor: `${accent}14`, color: accent }}
              >
                {safetyStatusBadge}
              </div>
            </div>

            {/* RIGHT: Progressive Autonomous Pipeline + Synchronized Recovery Estimate */}
            <div className="lg:col-span-4 rounded-2xl bg-[#081525]/92 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] p-4 sm:p-5 flex flex-col justify-between gap-3.5">
              <div className="flex items-center justify-between gap-2 text-xs text-[#B0C5DF]">
                <span className="font-semibold text-[#F4F7FA]">Autonomous Pipeline</span>
                <span
                  dir="ltr"
                  className="font-mono text-[11px] font-semibold truncate rounded-full bg-white/[0.04] border border-white/10 px-2 py-0.5 tabular-nums"
                  style={{ color: accent }}
                >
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
                      className={`rounded-lg border px-2.5 py-2 flex items-center gap-1.5 text-[11px] font-medium transition-colors ${
                        current
                          ? "bg-[#08B4CB]/18 border-[#08B4CB]/60 text-[#F4F7FA] shadow-[0_0_14px_rgba(8,180,203,0.16)]"
                          : done
                            ? "bg-[#102640]/65 border-white/14 text-[#DFE9F1]"
                            : "bg-white/[0.015] border-dashed border-white/[0.08] text-[#B0C5DF]/40"
                      }`}
                    >
                      {current ? (
                        <span className="h-3.5 w-3.5 rounded-full flex items-center justify-center shrink-0">
                          <span
                            className="h-2 w-2 rounded-full animate-pulse"
                            style={{ backgroundColor: accent, boxShadow: `0 0 8px ${accent}` }}
                          />
                        </span>
                      ) : (
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: done ? accent : "rgba(176,197,223,0.24)" }}
                        />
                      )}
                      <span dir="ltr" className="truncate tabular-nums">{st.short}</span>
                    </div>
                  );
                })}
              </div>

              {/* Stage 9 Dispatch Indicator + Recommended Recovery (Never $0 with stale offers!) */}
              <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] border border-white/[0.08] px-3 py-2.5 text-xs">
                <span className="text-[#B0C5DF] flex items-center gap-1.5 font-medium min-w-0 truncate">
                  {pathway === "pharma" ? (
                    <FlaskConical className="h-3.5 w-3.5 text-[#2563EB] shrink-0" />
                  ) : pathway === "red" ? (
                    <ShieldAlert className="h-3.5 w-3.5 text-[#EF4444] shrink-0" />
                  ) : (
                    <ShieldCheck className="h-3.5 w-3.5 text-[#119C76] shrink-0" />
                  )}
                  <span className="truncate">
                    {planRecommended ? "Recommended Recovery" : "Potential Recovery"}
                  </span>
                </span>
                <span dir="ltr" className="font-mono font-bold text-[#119C76] tabular-nums shrink-0">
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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
            {/* 1. INSURANCE SCANNER */}
            <button
              type="button"
              onClick={() =>
                setInspectedWorkflow((w) => (w === "insurance" ? null : "insurance"))
              }
              className={`group text-start relative rounded-2xl bg-[#081525]/92 border p-4 sm:p-5 flex flex-col justify-between gap-3.5 overflow-hidden transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#08B4CB]/70 hover:bg-[#0B1B30]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] ${
                inspectedWorkflow === "insurance"
                  ? "border-[#08B4CB] shadow-[0_0_24px_rgba(8,180,203,0.16)]"
                  : "border-white/10 hover:border-[#08B4CB]/55"
              }`}
            >
              {activeStage === 5 && (
                <div className="animate-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-[#08B4CB]/16 to-transparent" />
              )}
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-bold text-[#F4F7FA] min-w-0 truncate">
                  <FileText className="h-4 w-4 text-[#08B4CB] shrink-0" />
                  <span className="truncate">01 · Insurance</span>
                </span>
                <span
                  className={`shrink-0 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide ${
                    docsGenerated
                      ? "bg-[#119C76]/14 border-[#119C76]/35 text-[#119C76]"
                      : workflowsActive
                        ? "bg-[#08B4CB]/14 border-[#08B4CB]/35 text-[#08B4CB]"
                        : "bg-white/[0.04] border-white/10 text-[#B0C5DF]/65"
                  }`}
                >
                  {docsGenerated ? "DRAFT READY · SIM" : workflowsActive ? "EXTRACTING…" : "STANDBY"}
                </span>
              </div>
              <div className="rounded-xl bg-[#08B4CB]/[0.09] border border-[#08B4CB]/25 px-3 py-2.5 text-xs font-medium text-[#F4F7FA] leading-snug">
                {docsGenerated
                  ? sc.insuranceTag
                  : workflowsActive
                    ? "Extracting Sue & Labor clause…"
                    : "Pending strategy selection"}
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                <motion.div
                  animate={{ width: docsGenerated ? "100%" : workflowsActive ? "52%" : "0%" }}
                  transition={{ duration: 0.45 }}
                  className="h-full rounded-full bg-[#08B4CB]"
                />
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0 transition-transform duration-200 bg-[#102640]/96 backdrop-blur-sm border-t border-[#08B4CB]/30 px-4 py-2 text-[11px] text-[#F4F7FA]">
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
              className={`group text-start relative rounded-2xl bg-[#081525]/92 border p-4 sm:p-5 flex flex-col justify-between gap-3.5 overflow-hidden transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#119C76]/70 hover:bg-[#0B1B30]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] ${
                inspectedWorkflow === "negotiation"
                  ? "border-[#119C76] shadow-[0_0_24px_rgba(17,156,118,0.16)]"
                  : "border-white/10 hover:border-[#119C76]/55"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-bold text-[#F4F7FA] min-w-0 truncate">
                  <MessageSquare className="h-4 w-4 text-[#119C76] shrink-0" />
                  <span className="truncate">
                    02 · {pathway === "red" ? "Bio-Disposition" : pathway === "pharma" ? "GDP Routing" : "Buyer Negotiation"}
                  </span>
                </span>
                <span
                  className={`shrink-0 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide ${
                    approved || offersCompared
                      ? "bg-[#119C76]/14 border-[#119C76]/35 text-[#119C76]"
                      : workflowsActive
                        ? "bg-[#E5A32B]/14 border-[#E5A32B]/35 text-[#E5A32B]"
                        : "bg-white/[0.04] border-white/10 text-[#B0C5DF]/65"
                  }`}
                >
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
                  <div key={b.buyer} className="space-y-1.5">
                    <div dir="ltr" className="flex items-center justify-between gap-2 text-xs">
                      <span
                        dir={b.ar ? "rtl" : "ltr"}
                        className={`min-w-0 flex-1 truncate ${
                          offersCompared && b.best ? "text-[#119C76] font-semibold" : "text-[#B0C5DF]"
                        }`}
                      >
                        {offersCompared ? b.buyer : workflowsActive ? `Contacting channel ${idx + 1}…` : "—"}
                      </span>
                      <span dir="ltr" className="font-mono font-bold text-[#F4F7FA] shrink-0 tabular-nums">
                        {offersCompared ? b.amount : "—"}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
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
              <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0 transition-transform duration-200 bg-[#102640]/96 backdrop-blur-sm border-t border-[#119C76]/30 px-4 py-2 text-[11px] text-[#F4F7FA]">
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
              className={`group text-start relative rounded-2xl bg-[#081525]/92 border p-4 sm:p-5 flex flex-col justify-between gap-3.5 overflow-hidden transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/70 hover:bg-[#0B1B30]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] ${
                inspectedWorkflow === "customs"
                  ? "border-[#2563EB] shadow-[0_0_24px_rgba(37,99,235,0.18)]"
                  : "border-white/10 hover:border-[#2563EB]/55"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-bold text-[#F4F7FA] min-w-0 truncate">
                  <FileCheck2 className="h-4 w-4 text-[#2563EB] shrink-0" />
                  <span className="truncate">03 · Customs · Mirsal-2</span>
                </span>
                <span
                  className={`shrink-0 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide ${
                    planRecommended
                      ? "bg-[#119C76]/14 border-[#119C76]/35 text-[#119C76]"
                      : workflowsActive
                        ? "bg-[#2563EB]/16 border-[#2563EB]/40 text-[#DFE9F1]"
                        : "bg-white/[0.04] border-white/10 text-[#B0C5DF]/65"
                  }`}
                >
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
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 transition-colors ${
                        checked
                          ? "bg-white/[0.05] border-white/10 text-[#F4F7FA]"
                          : "bg-white/[0.02] border-white/[0.05] text-[#B0C5DF]/45"
                      }`}
                    >
                      <span dir="ltr" className="tabular-nums">{checked ? tk : "Pending…"}</span>
                      <Check
                        className={`h-3.5 w-3.5 shrink-0 transition-opacity ${
                          checked ? "text-[#119C76] opacity-100" : "text-[#B0C5DF] opacity-20"
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0 transition-transform duration-200 bg-[#102640]/96 backdrop-blur-sm border-t border-[#2563EB]/30 px-4 py-2 text-[11px] text-[#F4F7FA]">
                <span className="text-[#08B4CB] font-semibold">Now:</span>{" "}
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
                <div className="rounded-2xl bg-[#081525]/95 border border-[#08B4CB]/30 border-s-2 border-s-[#08B4CB] shadow-[0_12px_32px_rgba(8,21,37,0.45)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 text-xs text-start min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#08B4CB]">
                        {inspectedWorkflow === "insurance"
                          ? "01 · Insurance Clause & Mitigation Notice"
                          : inspectedWorkflow === "negotiation"
                            ? "02 · Live Buyer Offers & Safety Conditions"
                            : "03 · Mirsal-2 Customs Amendment Preview"}
                      </span>
                      <span className="rounded-full bg-white/[0.06] border border-white/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#B0C5DF]">
                        SIMULATED
                      </span>
                    </div>
                    {inspectedWorkflow === "insurance" && (
                      <p className="text-[#DFE9F1] leading-relaxed max-w-3xl">
                        {docsGenerated
                          ? sc.insuranceExcerpt
                          : "Agent is still scanning policy schedule — document will appear at Stage 06."}
                      </p>
                    )}
                    {inspectedWorkflow === "negotiation" && (
                      <div className="space-y-1.5 text-[#DFE9F1]">
                        {offersCompared ? (
                          sc.bids.map((b) => (
                            <div key={b.buyer} className="leading-relaxed">
                              <span dir={b.ar ? "rtl" : "ltr"} className="font-semibold text-[#F4F7FA]">
                                {b.buyer}
                              </span>{" "}
                              <span dir="ltr" className="font-mono text-[#08B4CB] font-semibold tabular-nums">
                                ({b.amount})
                              </span>
                              :{" "}
                              <span className="text-[#B0C5DF]">{b.note}</span>
                            </div>
                          ))
                        ) : (
                          <p>Negotiating with verified buyers — ranked offers appear at Stage 06.</p>
                        )}
                      </div>
                    )}
                    {inspectedWorkflow === "customs" && (
                      <p className="text-[#DFE9F1] leading-relaxed max-w-3xl">
                        {planRecommended
                          ? sc.customsDetail
                          : "Preparing Mirsal-2 fields — draft ready at Stage 07."}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href="/demo"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#08B4CB]/16 hover:bg-[#08B4CB]/26 border border-[#08B4CB]/45 px-3.5 py-2 text-xs font-bold text-[#F4F7FA] transition"
                    >
                      <span>Open Full Console</span>
                      <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setInspectedWorkflow(null)}
                      aria-label="Close workflow details"
                      className="rounded-xl border border-white/15 bg-white/[0.03] hover:bg-white/[0.08] p-2 text-[#B0C5DF] hover:text-[#F4F7FA] transition cursor-pointer"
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
            className={`rounded-2xl border p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 transition-all duration-500 ${
              approved
                ? "bg-[#119C76]/14 border-[#119C76]/55 shadow-[0_0_28px_rgba(17,156,118,0.14)]"
                : "bg-[#081525]/88 border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={!readyForApproval}
                onClick={() => setSafetyOk((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                  safetyOk
                    ? "border-[#119C76]/75 bg-[#119C76]/18 text-[#119C76]"
                    : "border-white/15 bg-[#102640]/85 text-[#F4F7FA] hover:border-white/35"
                }`}
              >
                {safetyOk ? <CheckCircle2 className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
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
                {ownerOk ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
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
                {insurerOk ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                <span>{insurerOk ? "Insurer Signed" : "2. Insurer"}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 font-mono text-xs pt-2 lg:pt-0 border-t border-white/[0.06] lg:border-t-0">
              <span
                dir="ltr"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#119C76]/10 border border-[#119C76]/25 px-3 py-1 text-[#119C76] font-bold tabular-nums"
              >
                <Leaf className="h-3.5 w-3.5" />
                {sc.co2}
              </span>
              <span
                dir="ltr"
                className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold border tabular-nums tracking-wide ${
                  approved
                    ? "bg-[#119C76] text-[#081525] border-[#119C76]"
                    : "bg-white/[0.04] text-[#DFE9F1] border-white/15"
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
