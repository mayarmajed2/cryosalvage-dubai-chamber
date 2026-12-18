"use client";

import React, { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowUp,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Cpu,
  Download,
  Eye,
  FileCheck2,
  FileText,
  Flame,
  GripVertical,
  KeyRound,
  Layers,
  Leaf,
  Loader2,
  Lock,
  MapPin,
  MessageSquare,
  Package,
  Paperclip,
  RotateCcw,
  Scan,
  Settings,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Thermometer,
  Truck,
  Wallet,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { AgentApiResponse, WhatsAppMessage } from "@/lib/agentTypes";
import { JEBEL_ALI_CONTAINERS } from "@/lib/mockContainers";
import { RescuePlan, runAutonomousRescueOrchestrator } from "@/lib/agentOrchestrator";
import { CryoSalvageLogo } from "./landing/CryoSalvageLogo";
import {
  ThreeReeferContainer,
  ContainerVisualState,
  TwinViewMode,
  TwinCargoKind,
} from "./landing/ThreeReeferContainer";
import { ThermalChart } from "./ThermalChart";
import { WhatsAppNegotiationPane } from "./WhatsAppNegotiationPane";

const DubaiPortMap = dynamic(() => import("./DubaiPortMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[250px] rounded-xl border border-white/12 bg-white/12 flex items-center justify-center font-mono text-xs text-[#2563EB]">
      Loading Jebel Ali — Al Aweer map...
    </div>
  ),
});

interface ChatTurn {
  id: string;
  role: "user" | "agent";
  text: string;
  activities?: { label: string; status: "done" | "blocked" }[];
  attachedFile?: string;
}

type DockTab = null | "whatsapp" | "map" | "docs" | "chat";

function toHumanActivity(toolName: string, detail: string): string {
  const n = toolName.toLowerCase();
  if (n.includes("spoilage") || n.includes("haccp")) return `Q10 shelf-life & HACCP check — ${detail}`;
  if (n.includes("policy") || n.includes("insurance")) return `Clause 16 policy review — ${detail}`;
  if (n.includes("counter")) return `Buyer counter-offer negotiated — ${detail}`;
  if (n.includes("whatsapp") || n.includes("rfq")) return `Local buyer outreach — ${detail}`;
  if (n.includes("mirsal") || n.includes("customs")) return `Mirsal-2 customs staged — ${detail}`;
  return detail;
}

function FormattedMessage({ text }: { text: string }) {
  const isArabic = /[\u0600-\u06FF]/.test(text);
  const lines = text.split("\n");

  const renderInline = (line: string) =>
    line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={idx} className="font-bold text-[#F4F7FA]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("*") && part.endsWith("*")) {
        return (
          <em key={idx} className="italic text-[#2563EB]">
            {part.slice(1, -1)}
          </em>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      className={`space-y-1.5 text-[12.5px] leading-relaxed text-[#DFE9F1] ${
        isArabic ? "text-right" : "text-left"
      }`}
    >
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith("•") || trimmed.startsWith("- ")) {
          return (
            <div key={i} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#08B4CB] shrink-0" />
              <span>{renderInline(trimmed.replace(/^[•-]\s*/, ""))}</span>
            </div>
          );
        }
        return <p key={i}>{renderInline(trimmed)}</p>;
      })}
    </div>
  );
}

function AnimatedNumber({ value, prefix = "", suffix = "" }: { value: number; prefix?: string; suffix?: string }) {
  const [disp, setDisp] = useState(value);
  useEffect(() => {
    const start = disp;
    const diff = value - start;
    if (diff === 0) return;
    const t0 = performance.now();
    const dur = 520;
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisp(Math.round(start + diff * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span>
      {prefix}
      {disp.toLocaleString()}
      {suffix}
    </span>
  );
}

function downloadFile(filename: string, content: string, mime = "text/plain") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AgentWorkspace() {
  const [selectedId, setSelectedId] = useState<string>(JEBEL_ALI_CONTAINERS[0].id);
  const [plan, setPlan] = useState<RescuePlan>(() =>
    runAutonomousRescueOrchestrator(JEBEL_ALI_CONTAINERS[0])
  );
  const [whatsappThread, setWhatsappThread] = useState<WhatsAppMessage[]>([]);

  const [viewMode, setViewMode] = useState<TwinViewMode>("cutaway");
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);

  const [replayStage, setReplayStage] = useState<number>(8);
  const [isReplaying, setIsReplaying] = useState<boolean>(false);
  const [replayRun, setReplayRun] = useState<number>(0);

  const [dockTab, setDockTab] = useState<DockTab>(null);
  const [dockWidth, setDockWidth] = useState<number>(375);
  const isResizingRef = useRef(false);
  const [activeSensor, setActiveSensor] = useState<number | null>(null);

  const [settingsOpen, setSettingsOpen] = useState(false);

  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [pendingCsv, setPendingCsv] = useState("");
  const [pendingCsvName, setPendingCsvName] = useState("");
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [copiedDoc, setCopiedDoc] = useState<string | null>(null);

  const [liveDelay, setLiveDelay] = useState<number>(JEBEL_ALI_CONTAINERS[0].delayHours);
  const [tempSpikeC, setTempSpikeC] = useState<number>(0);

  const [safetyOk, setSafetyOk] = useState(false);
  const [ownerApproved, setOwnerApproved] = useState(false);
  const [insurerApproved, setInsurerApproved] = useState(false);
  const [executedAt, setExecutedAt] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!isResizingRef.current) return;
      setDockWidth(Math.max(340, Math.min(620, window.innerWidth - e.clientX)));
    };
    const onUp = () => {
      isResizingRef.current = false;
      document.body.style.cursor = "";
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  // Agent execution stages (0 = reset, 1–8 timed, 9 = dispatch, derived from approvals only)
  // 1 anomaly · 2 shelf life · 3 safety eligibility · 4 strategy · 5 parallel workflows
  // 6 offers compared · 7 recommended plan · 8 awaiting clearance + dual approval
  function startReplaySequence() {
    setSafetyOk(false);
    setOwnerApproved(false);
    setInsurerApproved(false);
    setExecutedAt(null);
    setReplayStage(0);
    setReplayRun((r) => r + 1);
    setIsReplaying(true);
  }

  useEffect(() => {
    if (!isReplaying) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const stageDelays = [0, 450, 1150, 1850, 2550, 3250, 4650, 5450, 6150];
    for (let s = 1; s <= 8; s++) {
      timers.push(
        setTimeout(() => {
          setReplayStage(s);
          if (s === 8) setIsReplaying(false);
        }, stageDelays[s])
      );
    }
    return () => timers.forEach(clearTimeout);
  }, [isReplaying, replayRun]);

  async function loadScenario(containerId: string, animate = true) {
    const c = JEBEL_ALI_CONTAINERS.find((x) => x.id === containerId) ?? JEBEL_ALI_CONTAINERS[0];
    setSelectedId(c.id);
    setLiveDelay(c.delayHours);
    setTempSpikeC(0);
    // Synchronously compute deterministic baseline plan so switching is instant even before API completes
    setPlan(runAutonomousRescueOrchestrator(c));
    setIsBusy(true);
    if (animate) { startReplaySequence(); } else { setReplayStage(8); setIsReplaying(false); }

    try {
      const apiBase = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
      const res = await fetch(`${apiBase}/api/agent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Triage container ${c.containerNo} (${c.spec.commodity})`,
          containerId: c.id,
          geminiApiKey: geminiApiKey || undefined,
        }),
      });
      if (!res.ok) throw new Error("Static fallback");
      const data: AgentApiResponse = await res.json();
      setPlan(data.plan);
      setWhatsappThread(data.whatsappThread);
      setTurns([
        {
          id: `init-${Date.now()}`,
          role: "agent",
          text: data.reply,
          activities: data.toolCalls.map((tc) => ({
            label: toHumanActivity(tc.name, tc.detail),
            status: tc.status,
          })),
        },
      ]);
    } catch {
      const fallbackPlan = runAutonomousRescueOrchestrator(c);
      setPlan(fallbackPlan);
      setWhatsappThread([
        {
          id: `wa-sys-${c.id}`,
          sender: "agent",
          buyerName: "CryoSalvage AI",
          lang: "EN",
          time: "09:14",
          text: `Automated distress alert dispatched for ${c.containerNo} (${c.spec.weightTons} MT ${c.spec.commodity}). Safety grade: ${fallbackPlan.spoilage.safetyGrade}.`,
        },
        ...fallbackPlan.bids.map((b, i) => ({
          id: `wa-bid-${b.id}`,
          sender: "buyer" as const,
          buyerName: b.buyerName,
          lang: (b.channel.includes("(AR)") ? "AR" : "EN") as "AR" | "EN",
          time: `09:${16 + i * 2}`,
          text: `${b.messageSnippet} — Offer: $${b.bidUsd.toLocaleString()} (Pickup ETA: ${b.pickupEtaHours}h).`,
          bidAmountUsd: b.bidUsd,
        })),
      ]);
      setTurns([
        {
          id: `init-local-${Date.now()}`,
          role: "agent",
          text: `I triaged **${c.containerNo}** (${c.spec.commodity}) at **${c.terminal}**.\n\n- **Q10 & HACCP Verdict:** **${fallbackPlan.spoilage.remainingUsefulLifeHours}h** remaining shelf life (**${fallbackPlan.spoilage.safetyGrade}**).\n- **Top Eligible Offer:** **$${fallbackPlan.financials.salvageRecoveredUsd.toLocaleString()}** from **${fallbackPlan.winningBid.buyerName}**.\n- **Filings Prepared:** Drafted Clause 16 *Sue & Labor* notice and *Mirsal-2* amendment (Simulated).`,
          activities: [
            { label: `Q10 shelf-life & HACCP check — ${fallbackPlan.spoilage.safetyGrade}`, status: "done" },
            { label: `Clause 16 policy review — ${c.policyNumber}`, status: "done" },
            { label: `Local buyer outreach — Top bid $${fallbackPlan.financials.salvageRecoveredUsd.toLocaleString()}`, status: "done" },
            { label: `Mirsal-2 customs staged — Gate 4`, status: "done" },
          ],
        },
      ]);
    } finally {
      setIsBusy(false);
    }
  }

  useEffect(() => {
    loadScenario(JEBEL_ALI_CONTAINERS[0].id, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns, isBusy]);

  useEffect(() => {
    if (safetyOk && ownerApproved && insurerApproved && !executedAt) {
      setExecutedAt(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      );
    }
  }, [safetyOk, ownerApproved, insurerApproved, executedAt]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isBusy) return;

    setTurns((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        role: "user",
        text: trimmed,
        attachedFile: pendingCsvName || undefined,
      },
    ]);
    setInput("");
    setIsBusy(true);

    try {
      const apiBase = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
      const res = await fetch(`${apiBase}/api/agent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          containerId: plan.container.id,
          customCsv: pendingCsv || undefined,
          currentPlan: plan,
          currentWhatsapp: whatsappThread.length > 0 ? whatsappThread : undefined,
          geminiApiKey: geminiApiKey || undefined,
        }),
      });
      if (!res.ok) throw new Error("Static fallback");
      const data: AgentApiResponse = await res.json();
      setPlan(data.plan);
      setSelectedId(data.plan.container.id);
      setLiveDelay(data.plan.container.delayHours);
      setTempSpikeC(0);
      setWhatsappThread(data.whatsappThread);

      if (!data.counterOfferAccepted) {
        setSafetyOk(false);
        setOwnerApproved(false);
        setInsurerApproved(false);
        setExecutedAt(null);
      }

      setTurns((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "agent",
          text: data.reply,
          activities: data.toolCalls.map((tc) => ({
            label: toHumanActivity(tc.name, tc.detail),
            status: tc.status,
          })),
        },
      ]);
      setPendingCsv("");
      setPendingCsvName("");
    } catch {
      // Seamless client-side fallback on static hosts (GitHub Pages)
      const numMatch = trimmed.match(/(\d[\d,]*)/);
      const isCounter = /counter|offer|%|عرض|سعر/i.test(trimmed);
      if (isCounter) {
        const bump = Math.round(plan.winningBid.bidUsd * 1.07);
        const updatedPlan: RescuePlan = {
          ...plan,
          winningBid: { ...plan.winningBid, bidUsd: bump },
          financials: { ...plan.financials, salvageRecoveredUsd: bump },
          bids: plan.bids.map((b) => (b.isWinner ? { ...b, bidUsd: bump } : b)),
        };
        setPlan(updatedPlan);
        setWhatsappThread((prev) => [
          ...prev,
          {
            id: `wa-c-${Date.now()}`,
            sender: "agent",
            buyerName: plan.winningBid.buyerName,
            lang: "EN",
            time: "Now",
            text: `Counter-offer sent to ${plan.winningBid.buyerName}: $${bump.toLocaleString()} (Simulated).`,
          },
          {
            id: `wa-a-${Date.now() + 1}`,
            sender: "buyer",
            buyerName: plan.winningBid.buyerName,
            lang: "EN",
            time: "Now",
            text: `Accepted conditional counter-offer at $${bump.toLocaleString()} pending Dual-Key approval.`,
            bidAmountUsd: bump,
          },
        ]);
        setTurns((prev) => [
          ...prev,
          {
            id: `a-local-${Date.now()}`,
            role: "agent",
            text: `Counter-offer negotiated in browser simulation: **${plan.winningBid.buyerName}** raised their conditional offer to **$${bump.toLocaleString()}** (+7%).`,
          },
        ]);
      } else if (numMatch) {
        const hrs = Math.min(160, Math.max(12, parseInt(numMatch[1].replace(/,/g, ""), 10)));
        const updated = runAutonomousRescueOrchestrator(plan.container, hrs);
        setPlan(updated);
        setLiveDelay(hrs);
        setTurns((prev) => [
          ...prev,
          {
            id: `a-local-${Date.now()}`,
            role: "agent",
            text: `Re-simulated **${plan.container.containerNo}** with **${hrs}h** delay: Remaining shelf life is **${updated.spoilage.remainingUsefulLifeHours}h** (**${updated.spoilage.safetyGrade}**), projected recovery **$${updated.financials.salvageRecoveredUsd.toLocaleString()}**.`,
          },
        ]);
      } else {
        setTurns((prev) => [
          ...prev,
          {
            id: `a-local-${Date.now()}`,
            role: "agent",
            text: `Running in client-side simulation mode for **${plan.container.containerNo}**. Try *"Counter +7%"* or *"96h delay"* to see live Q10 recalculation.`,
          },
        ]);
      }
      setPendingCsv("");
      setPendingCsvName("");
    } finally {
      setIsBusy(false);
    }
  }

  function applyLiveWhatIf(newDelay: number, newSpike: number) {
    setLiveDelay(newDelay);
    setTempSpikeC(newSpike);
    const baseReadings = plan.container.readings.map((r, idx) =>
      idx >= plan.container.readings.length - 3
        ? { ...r, tempC: Number((r.tempC + (newSpike - tempSpikeC)).toFixed(1)) }
        : r
    );
    const updated = runAutonomousRescueOrchestrator(
      { ...plan.container, readings: baseReadings },
      newDelay
    );
    setPlan(updated);
    setSafetyOk(false);
    setOwnerApproved(false);
    setInsurerApproved(false);
    setExecutedAt(null);
  }

  function handleCsvPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingCsvName(file.name);
    const reader = new FileReader();
    reader.onload = () => setPendingCsv(String(reader.result ?? ""));
    reader.readAsText(file);
  }

  function copyDoc(label: string, content: string) {
    navigator.clipboard.writeText(content);
    setCopiedDoc(label);
    setTimeout(() => setCopiedDoc(null), 1600);
  }

  const allApproved = safetyOk && ownerApproved && insurerApproved;
  const grade = plan.spoilage.safetyGrade;

  const containerVisualState: ContainerVisualState = allApproved
    ? "mint"
    : grade === "GRADE_C"
      ? "coral"
      : grade === "GRADE_B" || (isReplaying && replayStage < 3)
        ? "amber"
        : "cyan";

  const accentHex =
    containerVisualState === "mint"
      ? "#119C76"
      : containerVisualState === "coral"
        ? "#EF4444"
        : containerVisualState === "amber"
          ? "#E5A32B"
          : "#08B4CB";

  const cargoKind: TwinCargoKind =
    selectedId === "jebel-ali-salmon"
      ? "seafood"
      : selectedId === "jebel-ali-citrus"
        ? "citrus"
        : "avocados";

  // Preliminary eligibility ≠ verified safety. Clearance only after the human safety check.
  const safetyStatusLabel =
    replayStage < 3
      ? "ASSESSING…"
      : grade === "GRADE_C"
        ? safetyOk
          ? "QUARANTINE SEALED · BIO-ONLY"
          : "BLOCKED · BIO-ONLY"
        : grade === "GRADE_B"
          ? safetyOk
            ? "PROCESS CHECK OK"
            : "PRELIM · PROCESS ONLY"
          : safetyOk
            ? "INSPECTION OK"
            : "PRELIM · INSPECT";

  const safetyConditionText =
    grade === "GRADE_C"
      ? safetyOk
        ? "Quarantine Sealed"
        : "Confirm Quarantine Seal"
      : grade === "GRADE_B"
        ? safetyOk
          ? "Processing Check Confirmed"
          : "Confirm Processing-Only Check"
        : safetyOk
          ? "Inspection Confirmed"
          : "Confirm Municipal Inspection";

  const approvalsUnlocked = replayStage >= 8 && !isReplaying;
  const displayedRul = replayStage >= 2 ? plan.spoilage.remainingUsefulLifeHours : 0;
  const recoveryReady = replayStage >= 7;
  const displayedRecovery = recoveryReady ? plan.financials.salvageRecoveredUsd : 0;
  const workflowsActive = replayStage >= 5;
  const offersReceived = replayStage >= 6;
  const docsGenerated = replayStage >= 6;
  const customsDrafted = replayStage >= 7;

  // Contextual action label — derived strictly from execution state
  const agentActionLabel = allApproved
    ? "Dispatch confirmed · SIM"
    : replayStage === 0
      ? "Initializing rescue"
      : replayStage === 1
        ? "Analyzing temperature history"
        : replayStage === 2
          ? "Estimating shelf life"
          : replayStage === 3
            ? "Checking safety eligibility"
            : replayStage === 4
              ? "Selecting recovery strategy"
              : replayStage === 5
                ? "Running 3 workflows"
                : replayStage === 6
                  ? "Comparing buyer offers"
                  : replayStage === 7
                    ? "Recovery plan ready"
                    : "Awaiting approvals";

  const packetsToCore = isReplaying && replayStage >= 1 && replayStage <= 4;
  const packetsToWorkflows = isReplaying && replayStage >= 5 && replayStage <= 7;

  const readings = plan.container.readings;
  const maxT = Math.max(plan.container.spec.criticalBreachTempC + 2, ...readings.map((r) => r.tempC + 1));
  const sparkPts = readings
    .map((r, i) => {
      const x = 6 + (i / Math.max(1, readings.length - 1)) * 248;
      const y = 36 - (r.tempC / Math.max(1, maxT)) * 30;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const critLineY = 36 - (plan.container.spec.criticalBreachTempC / Math.max(1, maxT)) * 30;

  return (
    <div className="relative min-h-screen lg:h-screen flex flex-col text-[#F4F7FA] lg:overflow-hidden" style={{ background: "radial-gradient(ellipse 65% 55% at 24% 48%, rgba(8,180,203,0.12) 0%, rgba(6,17,31,0) 68%), radial-gradient(ellipse 55% 48% at 84% 16%, rgba(37,99,235,0.12) 0%, rgba(6,17,31,0) 64%), linear-gradient(180deg, #06101D 0%, #081525 55%, #06101D 100%)" }}>
      {/* RICH OCEAN NAVY TOP NAVIGATION BAR */}
      <header className="sticky top-0 lg:relative z-30 h-14 shrink-0 bg-[#081525]/95 backdrop-blur-md text-white border-b border-white/10 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 shadow-md">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 hover:bg-white/15 px-2.5 py-1.5 text-xs text-[#DFE9F1] hover:text-white transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
          <CryoSalvageLogo size={28} animated={false} />

          <div className="hidden lg:flex items-center gap-1.5 ml-2 pl-3 border-l border-white/15">
            {JEBEL_ALI_CONTAINERS.map((c) => {
              const active = c.id === selectedId;
              const dot =
                c.id === "jebel-ali-salmon"
                  ? "#EF4444"
                  : c.id === "jebel-ali-citrus"
                    ? "#E5A32B"
                    : "#119C76";
              return (
                <button
                  key={c.id}
                  onClick={() => loadScenario(c.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#2563EB] border-[#60A5FA] text-white shadow-xs"
                      : "bg-white/5 border-white/10 text-[#DFE9F1]/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: dot }} />
                  {c.containerNo}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={startReplaySequence}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 hover:bg-white/15 px-2.5 py-1.5 font-sans text-xs font-semibold text-[#DFE9F1] hover:text-white transition cursor-pointer"
          >
            <RotateCcw className={`h-3 w-3 ${isReplaying ? "animate-spin text-[#08B4CB]" : ""}`} />
            <span className="hidden sm:inline">Replay Rescue</span>
          </button>

          <button
            onClick={() => setDockTab((t) => (t === "chat" ? null : "chat"))}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              dockTab === "chat"
                ? "border-[#08B4CB] bg-[#08B4CB] text-[#06111F]"
                : "border-white/15 bg-white/8 hover:bg-white/15 text-white"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>AI Agent</span>
          </button>

          <button
            onClick={() => setSettingsOpen(true)}
            aria-label="Settings"
            className="rounded-lg border border-white/15 bg-white/8 hover:bg-white/15 p-1.5 text-[#DFE9F1] hover:text-white transition cursor-pointer"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* MOBILE / TABLET CONTAINER SWITCHER BAR */}
      <div className="lg:hidden shrink-0 bg-[#081525]/90 border-b border-white/10 px-3 py-2 flex items-center gap-2 overflow-x-auto">
        {JEBEL_ALI_CONTAINERS.map((c) => {
          const active = c.id === selectedId;
          const dot =
            c.id === "jebel-ali-salmon"
              ? "#EF4444"
              : c.id === "jebel-ali-citrus"
                ? "#E5A32B"
                : "#119C76";
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => loadScenario(c.id)}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition cursor-pointer ${
                active
                  ? "bg-[#2563EB] border-[#60A5FA] text-white shadow-xs"
                  : "bg-white/5 border-white/10 text-[#DFE9F1]/80"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: dot }} />
              {c.containerNo}
            </button>
          );
        })}
      </div>

      {/* BODY: WORKSPACE + DOCKED/MOBILE SIDE PANEL */}
      <div className="relative z-10 flex-1 min-h-0 flex lg:overflow-hidden">
        <main className="flex-1 min-w-0 flex flex-col justify-between p-3 sm:p-4 gap-3 lg:overflow-hidden">
          {/* TOP KPI STRIP (Clean White Cards + Vivid Semantic Accents) */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 shrink-0">
            <div className="demo-card rounded-2xl px-4 py-2.5 flex items-center justify-between">
              <div>
                <div className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[#94B2D1]">
                  Est. Shelf Life (Q10)
                </div>
                <div className="font-display text-2xl sm:text-[26px] font-bold tracking-tight tabular-nums text-[#2563EB]">
                  {replayStage >= 2 ? (
                    <AnimatedNumber value={displayedRul} suffix="h" />
                  ) : (
                    <span className="text-base font-semibold text-[#7A96B4]">Estimating…</span>
                  )}
                </div>
              </div>
              <div className="h-9 w-9 rounded-xl bg-white/12 flex items-center justify-center">
                <Clock className="h-5 w-5 text-[#2563EB]" />
              </div>
            </div>

            <div className="demo-card rounded-2xl px-4 py-2.5 flex items-center justify-between">
              <div>
                <div className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[#94B2D1]">
                  {recoveryReady ? "Recommended Recovery" : "Potential Recovery"}
                </div>
                <div className="font-display text-2xl sm:text-[26px] font-bold tracking-tight tabular-nums text-[#119C76]">
                  {recoveryReady ? (
                    <AnimatedNumber value={displayedRecovery} prefix="$" />
                  ) : (
                    <span className="text-base font-semibold text-[#7A96B4]">
                      {workflowsActive ? "Awaiting offers…" : "Pending"}
                    </span>
                  )}
                </div>
              </div>
              <div className="h-9 w-9 rounded-xl bg-[#119C76]/16 flex items-center justify-center">
                <Wallet className="h-5 w-5 text-[#119C76]" />
              </div>
            </div>

            <div className="demo-card rounded-2xl px-4 py-2.5 flex items-center justify-between">
              <div>
                <div className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[#94B2D1]">
                  Cargo Quantity
                </div>
                <div className="font-display text-2xl sm:text-[26px] font-bold tracking-tight tabular-nums text-[#F4F7FA]">
                  {plan.container.spec.weightTons} MT
                </div>
              </div>
              <div className="h-9 w-9 rounded-xl bg-[#081525]/75 border border-white/10 flex items-center justify-center">
                <Package className="h-5 w-5 text-[#F4F7FA]" />
              </div>
            </div>

            <div className="demo-card rounded-2xl px-4 py-2.5 flex items-center justify-between">
              <div className="min-w-0">
                <div className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[#94B2D1]">
                  Safety Eligibility
                </div>
                <div className="font-sans text-xs font-bold tracking-wide truncate mt-1" style={{ color: accentHex }}>
                  {safetyStatusLabel}
                </div>
              </div>
              {grade === "GRADE_C" ? (
                <ShieldAlert className="h-5 w-5 text-[#EF4444] shrink-0" />
              ) : (
                <ShieldCheck className="h-5 w-5 shrink-0" style={{ color: accentHex }} />
              )}
            </div>
          </div>

          {/* CENTER WORKSPACE: BRIGHT DAYLIGHT 3D CONTAINER + AI CORE + 3 WORKFLOW CARDS */}
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch relative">
            {/* LEFT 7 COLS: LUMINOUS ICY-BLUE STUDIO BACKDROP FOR HIGH CONTRAST AGAINST WHITE CONTAINER */}
            <div
              className="lg:col-span-7 rounded-3xl border border-white/12 shadow-[0_10px_30px_rgba(8,21,37,0.07)] flex flex-col justify-between overflow-hidden relative p-3.5"
              style={{
                background:
                  "radial-gradient(ellipse 82% 70% at 50% 44%, #183B60 0%, #0D223B 58%, #071324 100%)",
              }}
            >
              {/* Toolbar */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl bg-[#081525]/82 border border-white/15 p-0.5 shadow-2xs">
                  {(
                    [
                      { id: "exterior", label: "Exterior", icon: Eye },
                      { id: "cutaway", label: "Cutaway", icon: Layers },
                      { id: "xray", label: "X-Ray", icon: Scan },
                    ] as const
                  ).map((m) => {
                    const Icon = m.icon;
                    const active = viewMode === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => setViewMode(m.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-sans text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "bg-[#2563EB] text-white shadow-2xs"
                            : "text-[#B0C5DF] hover:text-[#F4F7FA]"
                        }`}
                      >
                        <Icon className="h-3 w-3" />
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  {/* Thermal Sensor Inspection Controls */}
                  <div className="inline-flex items-center rounded-lg border border-white/15 bg-[#0C1E35] p-0.5">
                    {[
                      { id: 0, label: "S1", zone: "Evap Supply", offset: -0.6 },
                      { id: 1, label: "S2", zone: "Core Pallet", offset: 0.0 },
                      { id: 2, label: "S3", zone: "Door Return", offset: 0.5 },
                    ].map((sn) => {
                      const on = activeSensor === sn.id;
                      return (
                        <button
                          key={sn.id}
                          type="button"
                          onClick={() => setActiveSensor(on ? null : sn.id)}
                          aria-label={`Inspect thermal sensor ${sn.label} (${sn.zone})`}
                          className={`rounded-md px-1.5 py-0.5 font-sans text-xs font-semibold transition cursor-pointer ${
                            on
                              ? "bg-[#081525] text-white"
                              : "text-[#B0C5DF] hover:text-[#F4F7FA]"
                          }`}
                        >
                          {sn.label}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowHeatmap((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-sans text-xs font-semibold transition cursor-pointer ${
                      showHeatmap
                        ? "border-[#E5A32B] bg-[#E5A32B]/18 text-[#FCD385]"
                        : "border-white/15 bg-[#0C1E35] text-[#B0C5DF]"
                    }`}
                  >
                    <Flame className="h-3 w-3" />
                    Heatmap
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.min(1.28, Number((z + 0.1).toFixed(2))))}
                    aria-label="Zoom in"
                    className="rounded-lg border border-white/15 bg-[#0C1E35] hover:bg-white/12 p-1 text-[#F4F7FA] cursor-pointer"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.max(0.78, Number((z - 0.1).toFixed(2))))}
                    aria-label="Zoom out"
                    className="rounded-lg border border-white/15 bg-[#0C1E35] hover:bg-white/12 p-1 text-[#F4F7FA] cursor-pointer"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* 3D Daylight Refrigerated Container (Zero Overlap with Thermal Log) */}
              <div className="flex-1 min-h-[210px] relative">
                {activeSensor !== null && (
                  <div className="absolute top-2 right-2 z-20 rounded-xl bg-[#081525]/92 text-white border border-white/15 px-3 py-2 shadow-md font-sans text-xs tabular-nums space-y-0.5">
                    <div className="text-[#8FD8E4] font-bold">
                      {activeSensor === 0
                        ? "SENSOR S1 · EVAP SUPPLY"
                        : activeSensor === 1
                          ? "SENSOR S2 · CORE PALLET"
                          : "SENSOR S3 · DOOR RETURN"}
                    </div>
                    <div className="text-xs font-bold">
                      {(
                        plan.spoilage.maxRecordedTempC +
                        (activeSensor === 0 ? -0.6 : activeSensor === 1 ? 0 : 0.4)
                      ).toFixed(1)}
                      °C{" "}
                      <span className="text-white/65 font-normal">
                        (setpoint {plan.container.spec.optimalTempC}°C)
                      </span>
                    </div>
                  </div>
                )}
                <ThreeReeferContainer
                  state={containerVisualState}
                  viewMode={viewMode}
                  showHeatmap={showHeatmap}
                  cargoKind={cargoKind}
                  zoomLevel={zoomLevel * 0.94}
                  interactive={true}
                  className="w-full h-full min-h-[210px]"
                />
              </div>

              {/* Compact Live Thermal Strip + Direct Interactive Delay & Temp Sliders */}
              <div className="relative z-10 rounded-xl bg-[#071324]/92 backdrop-blur-md border border-[#08B4CB]/25 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
                <div className="shrink-0 space-y-0.5">
                  <div className="font-sans text-[11px] font-semibold text-[#94B2D1] flex items-center gap-1.5">
                    <Thermometer className="h-3.5 w-3.5 text-[#E5A32B]" />
                    Live Thermal Twin
                  </div>
                  <div className="font-display text-sm font-bold text-[#F4F7FA] tabular-nums">
                    Peak <span style={{ color: accentHex }}>{plan.spoilage.maxRecordedTempC}°C</span>{" "}
                    <span className="text-[#94B2D1] font-normal">· +{liveDelay}h</span>
                  </div>
                </div>

                {/* Live Interactive What-If Sliders right on main stage */}
                <div className="flex-1 min-w-[200px] grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 px-0.5">
                  <label className="space-y-1 block">
                    <div className="flex items-center justify-between text-[11px] font-sans">
                      <span className="text-[#94B2D1]">Port Delay</span>
                      <span className="font-semibold text-[#67E2F1] tabular-nums">{liveDelay}h</span>
                    </div>
                    <input
                      type="range"
                      min={12}
                      max={160}
                      step={4}
                      value={liveDelay}
                      onChange={(e) => applyLiveWhatIf(Number(e.target.value), tempSpikeC)}
                      aria-label="Simulate port delay hours"
                      className="arctic-slider w-full"
                    />
                  </label>
                  <label className="space-y-1 block">
                    <div className="flex items-center justify-between text-[11px] font-sans">
                      <span className="text-[#94B2D1]">Temp Spike</span>
                      <span className="font-semibold text-[#FCD385] tabular-nums">+{tempSpikeC}°C</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={12}
                      step={1}
                      value={tempSpikeC}
                      onChange={(e) => applyLiveWhatIf(liveDelay, Number(e.target.value))}
                      aria-label="Simulate temperature spike"
                      className="arctic-slider w-full"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => setDockTab((t) => (t === "map" ? null : "map"))}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-sans text-xs font-semibold transition cursor-pointer ${
                    dockTab === "map"
                      ? "bg-[#2563EB] text-white border-[#2563EB]"
                      : "bg-[#08B4CB]/14 hover:bg-[#08B4CB]/24 border-[#08B4CB]/35 text-[#67E2F1]"
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Map &amp; Lab
                </button>
              </div>
            </div>

            {/* RIGHT 5 COLS: ALIVE AI CORE HUB + FLOWING DATA PACKETS + 3 WORKFLOW CARDS */}
            <div className="lg:col-span-5 flex flex-col gap-2.5 justify-between relative lg:pl-20">
              {/* Central "CryoSalvage AI" Core Hub — continuously alive */}
              <div className="hidden lg:flex pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 z-20 flex-col items-center gap-1.5 w-[72px]">
                {/* Continuous telemetry packet lane: container → AI Core */}
                <div className="absolute -left-6 top-7 h-px w-8 bg-[#08B4CB]/40">
                  {[0, 1].map((i) => (
                    <motion.span
                      key={`pk-${replayRun}-${i}`}
                      className="absolute -top-[3px] h-1.5 w-1.5 rounded-full bg-[#08B4CB] shadow-[0_0_8px_#08B4CB]"
                      initial={{ x: -4, opacity: 0 }}
                      animate={{ x: [-4, 28], opacity: [0, 1, 0] }}
                      transition={{
                        duration: packetsToCore ? 0.85 : 1.9,
                        delay: i * (packetsToCore ? 0.42 : 0.95),
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                  ))}
                </div>
                <div className="relative h-14 w-14 flex items-center justify-center">
                  <motion.div
                    animate={{ scale: [1, 1.18, 1], opacity: [0.18, 0.42, 0.18] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0 rounded-full blur-md"
                    style={{ backgroundColor: accentHex }}
                  />
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: isReplaying ? 5 : 16, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 rounded-full border-2 border-dashed"
                    style={{ borderColor: `${accentHex}BB` }}
                  />
                  <div
                    className="relative h-11 w-11 rounded-full bg-[#081525] border-2 flex flex-col items-center justify-center shadow-[0_6px_18px_rgba(8,21,37,0.45)] transition-colors duration-500"
                    style={{ borderColor: accentHex }}
                  >
                    <Cpu className="h-3.5 w-3.5" style={{ color: accentHex }} />
                    <span className="font-sans text-[7px] font-bold tracking-wide text-white mt-0.5">AI CORE</span>
                  </div>
                </div>
                <div className="rounded-full bg-[#081525] border border-white/12 px-2 py-0.5 font-sans text-[9.5px] font-bold text-white whitespace-nowrap shadow">
                  CryoSalvage AI
                </div>
                <motion.div
                  key={agentActionLabel}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  aria-live="polite"
                  className="rounded-lg bg-[#081525]/92 border border-[#08B4CB]/45 px-1.5 py-1 font-sans text-[9.5px] font-semibold text-[#F4F7FA] text-center leading-tight shadow-sm w-[78px]"
                >
                  {agentActionLabel}
                </motion.div>
              </div>

              {/* Continuously Flowing Data Connections AI Core → 3 Workflows */}
              <svg
                aria-hidden="true"
                viewBox="0 0 40 300"
                preserveAspectRatio="none"
                className="hidden lg:block pointer-events-none absolute left-10 top-6 bottom-6 w-10 h-[calc(100%-3rem)]"
              >
                <motion.path
                  d="M 0 150 L 18 150 L 18 46 L 40 46 M 18 150 L 40 150 M 18 150 L 18 254 L 40 254"
                  fill="none"
                  stroke="#08B4CB"
                  strokeOpacity={workflowsActive ? 0.65 : 0.28}
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  animate={{ strokeDashoffset: [0, -24] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
                />
                {[46, 150, 254].map((ty, idx) => (
                  <motion.circle
                    key={`${replayRun}-${ty}`}
                    r="3.2"
                    fill={accentHex}
                    initial={{ cx: 18, cy: 150, opacity: 0 }}
                    animate={{
                      cx: [18, 18, 38],
                      cy: [150, ty, ty],
                      opacity: [0, 1, 0],
                    }}
                    transition={{
                      duration: packetsToWorkflows ? 1.0 : 2.1,
                      delay: idx * 0.45,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </svg>

              {/* CARD 01: INSURANCE */}
              <button
                type="button"
                onClick={() => setDockTab((t) => (t === "docs" ? null : "docs"))}
                aria-label="Open insurance document details"
                className={`group flex-1 text-left demo-card rounded-2xl p-3.5 flex flex-col justify-between gap-2 relative overflow-hidden transition cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] ${
                  dockTab === "docs" ? "border-[#2563EB] ring-2 ring-[#2563EB]/15" : "hover:border-[#2563EB]/50"
                }`}
              >
                {replayStage === 5 && (
                  <div className="animate-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-transparent via-[#08B4CB]/15 to-transparent" />
                )}
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-bold text-[#F4F7FA]">
                    <FileText className="h-3.5 w-3.5 text-[#2563EB]" />
                    01 · Insurance
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-sans text-[10px] font-bold tracking-wide border ${
                      docsGenerated
                        ? "bg-[#2563EB]/20 border-[#2563EB]/45 text-[#8AB8FF]"
                        : "bg-[#0C1E35] border-white/12 text-[#94B2D1]"
                    }`}
                  >
                    {docsGenerated ? "DRAFT READY · SIM" : workflowsActive ? "EXTRACTING…" : "STANDBY"}
                  </span>
                </div>
                <div className="rounded-lg bg-[#081525]/75 border border-white/10 p-2 space-y-1 font-sans text-xs tabular-nums">
                  {docsGenerated ? (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-[#F4F7FA] font-bold">Clause 16 · Sue &amp; Labor</span>
                        <span className="text-[#119C76] font-bold">
                          -${plan.financials.insurerSavingsUsd.toLocaleString()}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#94B2D1]">Mitigation notice drafted · review required</div>
                    </>
                  ) : (
                    <div className="space-y-1.5 py-0.5">
                      <div className="h-1.5 w-4/5 rounded bg-white/12" />
                      <div className="h-1.5 w-3/5 rounded bg-white/12" />
                    </div>
                  )}
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/12 overflow-hidden">
                  <motion.div
                    animate={{ width: docsGenerated ? "100%" : workflowsActive ? "55%" : "0%" }}
                    transition={{ duration: 0.45 }}
                    className="h-full bg-[#2563EB]"
                  />
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0 transition-transform duration-200 bg-[#081525] px-3.5 py-1.5 text-[10px] text-white">
                  <span className="text-[#8FD8E4]">Now:</span>{" "}
                  {docsGenerated ? "Draft ready · open to inspect" : workflowsActive ? "Extracting insurance clause" : "Waiting for strategy"}
                </div>
              </button>

              {/* CARD 02: BUYER NEGOTIATION */}
              <button
                type="button"
                onClick={() => setDockTab((t) => (t === "whatsapp" ? null : "whatsapp"))}
                aria-label="Open buyer negotiation details"
                className={`group flex-1 text-left demo-card rounded-2xl p-3.5 flex flex-col justify-between gap-2 relative overflow-hidden transition cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] ${
                  dockTab === "whatsapp" ? "border-[#119C76] ring-2 ring-[#119C76]/15" : "hover:border-[#119C76]/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-bold text-[#F4F7FA]">
                    <MessageSquare className="h-3.5 w-3.5 text-[#119C76]" />
                    02 · {grade === "GRADE_C" ? "Authorized Disposition" : "Buyer Negotiation"}
                  </span>
                  <span
                    className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 font-sans text-[10px] font-bold tracking-wide border ${
                      allApproved
                        ? "bg-[#119C76]/20 border-[#119C76]/45 text-[#62D5B0]"
                        : offersReceived
                          ? "bg-[#E5A32B]/20 border-[#E5A32B]/45 text-[#FCD385]"
                          : "bg-[#0C1E35] border-white/12 text-[#94B2D1]"
                    }`}
                  >
                    {allApproved ? "CONFIRMED · SIM" : offersReceived ? "CONDITIONAL" : workflowsActive ? "NEGOTIATING…" : "STANDBY"}
                  </span>
                </div>

                {grade === "GRADE_C" && (
                  <div className="rounded-md bg-[#FDF0F0] border border-[#F3CACA] px-2 py-1 text-[9px] font-semibold text-[#A33A3A]">
                    Human-consumption sale blocked · bio-recovery only
                  </div>
                )}

                <div className="space-y-1.5">
                  {plan.bids.slice(0, 2).map((b, idx) => {
                    const revealed = offersReceived;
                    const pct = revealed
                      ? Math.min(100, Math.round((b.bidUsd / plan.container.spec.cargoValueUsd) * 140))
                      : 0;
                    const isAr = b.channel.includes("(AR)");
                    const highlight = b.isWinner && recoveryReady;
                    return (
                      <div key={b.id} className="rounded-lg bg-[#081525]/75 border border-white/10 px-2.5 py-1.5 space-y-1">
                        <div dir="ltr" className="flex items-center justify-between font-sans text-xs gap-3 tabular-nums">
                          {revealed ? (
                            <span
                              dir={isAr ? "rtl" : "ltr"}
                              className={`min-w-0 flex-1 truncate text-left ${
                                highlight ? "text-[#62D5B0] font-bold" : "text-[#B0C5DF]"
                              }`}
                            >
                              {b.buyerName}
                            </span>
                          ) : (
                            <span className="min-w-0 flex-1 text-[#7A96B4] truncate">
                              {workflowsActive ? `Awaiting offer ${idx + 1}…` : "—"}
                            </span>
                          )}
                          <span
                            dir="ltr"
                            className={`shrink-0 pl-1 ${
                              highlight ? "text-[#F4F7FA] font-bold" : "text-[#B0C5DF]"
                            }`}
                          >
                            {revealed ? `$${b.bidUsd.toLocaleString()}` : "—"}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-white/12 overflow-hidden">
                          <motion.div
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.5 }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: highlight ? "#119C76" : "#2563EB" }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0 transition-transform duration-200 bg-[#081525] px-3.5 py-1.5 text-[10px] text-white">
                  <span className="text-[#8FD8E4]">Now:</span>{" "}
                  {recoveryReady
                    ? `Best eligible: ${plan.winningBid.buyerName.split(" ").slice(0, 3).join(" ")}`
                    : offersReceived
                      ? "Comparing buyer offers"
                      : workflowsActive
                        ? "Negotiating with buyers (EN/AR)"
                        : "Waiting for strategy"}
                </div>
              </button>

              {/* CARD 03: CUSTOMS */}
              <button
                type="button"
                onClick={() => setDockTab((t) => (t === "docs" ? null : "docs"))}
                aria-label="Open customs document details"
                className="group flex-1 text-left demo-card hover:border-[#08B4CB]/60 rounded-2xl p-3.5 flex flex-col justify-between gap-2 relative overflow-hidden transition cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-xs font-bold text-[#F4F7FA] whitespace-nowrap">
                    <FileCheck2 className="h-3.5 w-3.5 text-[#08B4CB] shrink-0" />
                    03 · Customs · Mirsal-2
                  </span>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#EAF7F9] border border-[#B9E3EA] px-2 py-0.5 font-sans text-[10px] font-bold tracking-wide text-[#0A7F90]">
                    {allApproved ? "SUBMIT-READY · SIM" : customsDrafted ? "DRAFT READY · SIM" : workflowsActive ? "PREPARING…" : "STANDBY"}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 font-sans text-xs tabular-nums">
                  {[
                    { k: "HS", v: plan.container.hsCode.slice(0, 7), ready: workflowsActive },
                    { k: "Mode", v: grade === "GRADE_C" ? "Bio" : grade === "GRADE_B" ? "Process" : "Local", ready: offersReceived },
                    { k: "Buyer", v: plan.winningBid.buyerName.split(" ").slice(0, 2).join(" "), ready: customsDrafted },
                    { k: "Slot", v: "Gate 4", ready: customsDrafted },
                  ].map((item) => (
                    <div
                      key={item.k}
                      className={`rounded-lg border px-2 py-1 flex items-center justify-between gap-1 transition ${
                        item.ready
                          ? "bg-[#081525]/72 border-white/12 text-[#F4F7FA]"
                          : "bg-[#0C1E35] border-white/10 text-[#7A96B4]"
                      }`}
                    >
                      <span className="truncate">
                        <span className="text-[#94B2D1]">{item.k}:</span> {item.ready ? item.v : "…"}
                      </span>
                      <Check
                        className={`h-3 w-3 shrink-0 ${
                          item.ready ? "text-[#119C76]" : "text-[#CBD5E1]"
                        }`}
                      />
                    </div>
                  ))}
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/12 overflow-hidden">
                  <motion.div
                    animate={{ width: customsDrafted ? "100%" : offersReceived ? "60%" : workflowsActive ? "30%" : "0%" }}
                    transition={{ duration: 0.45 }}
                    className="h-full bg-[#08B4CB]"
                  />
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0 transition-transform duration-200 bg-[#081525] px-3.5 py-1.5 text-[10px] text-white">
                  <span className="text-[#8FD8E4]">Now:</span>{" "}
                  {customsDrafted ? "Amendment drafted · open to inspect" : workflowsActive ? "Preparing customs amendment" : "Waiting for strategy"}
                </div>
              </button>
            </div>
          </div>

          {/* STRATEGIC DEEP OCEAN NAVY DUAL-KEY APPROVAL BAR (High-Contrast Anchor!) */}
          <div
            className={`shrink-0 rounded-2xl border pl-10 sm:pl-4 pr-4 py-2.5 flex flex-wrap items-center justify-between gap-3 transition-all duration-500 shadow-lg ${
              allApproved
                ? "bg-[#0B4A3A] border-[#119C76] text-white"
                : "bg-[#081525] border-[#1C3550] text-white"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!approvalsUnlocked}
                onClick={() => setSafetyOk((v) => !v)}
                className={`disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  safetyOk
                    ? "border-[#119C76] bg-[#119C76]/20 text-[#B5E0CF]"
                    : "border-white/20 bg-white/8 text-[#DFE9F1] hover:bg-white/15"
                }`}
              >
                {safetyOk ? <Check className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5 text-[#08B4CB]" />}
                <span>{safetyConditionText}</span>
              </button>

              <button
                type="button"
                disabled={!approvalsUnlocked}
                onClick={() => setOwnerApproved((v) => !v)}
                className={`disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  ownerApproved
                    ? "bg-[#119C76] text-white"
                    : "bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm"
                }`}
              >
                {ownerApproved ? <Check className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                <span>{ownerApproved ? "Owner Signed" : "1. Cargo Owner"}</span>
              </button>

              <button
                type="button"
                disabled={!approvalsUnlocked}
                onClick={() => setInsurerApproved((v) => !v)}
                className={`disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  insurerApproved
                    ? "bg-[#119C76] text-white"
                    : "bg-[#08B4CB] hover:bg-[#0891B2] text-[#06111F] shadow-sm"
                }`}
              >
                {insurerApproved ? <Check className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                <span>{insurerApproved ? "Insurer Signed" : "2. Insurer"}</span>
              </button>
            </div>

            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="hidden sm:flex items-center gap-1.5 text-[#5CC9A4] font-bold">
                <Leaf className="h-3.5 w-3.5" />
                {plan.financials.co2eSavedTons}t CO₂e
              </span>
              {allApproved ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#119C76] px-3 py-1 text-[10px] font-bold text-white">
                  <Truck className="h-3.5 w-3.5" />
                  CONFIRMED &amp; DISPATCHED (SIM) · {executedAt}
                </span>
              ) : (
                <span className="rounded-full border border-white/20 bg-white/8 px-3 py-1 text-[10px] text-[#DFE9F1]">
                  {approvalsUnlocked ? "AWAITING CLEARANCE + DUAL-KEY · SIM" : "AGENT RUNNING · APPROVALS LOCKED"}
                </span>
              )}
            </div>
          </div>
        </main>

        {/* DOCKED SIDE PANEL ON DESKTOP + FULL-HEIGHT MOBILE DRAWER ON PHONES/TABLETS */}
        <AnimatePresence>
          {dockTab && (
            <motion.aside
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.22 }}
              style={{ "--dock-w": `${dockWidth}px` } as React.CSSProperties}
              className="fixed inset-0 z-50 flex flex-col w-full lg:static lg:inset-auto lg:z-auto lg:w-[var(--dock-w)] shrink-0 h-full bg-[#09182C]/98 lg:bg-[#09182C]/96 backdrop-blur-xl lg:border-l border-[#08B4CB]/22 shadow-[-12px_0_40px_rgba(0,0,0,0.48)]"
            >
              {/* Drag-to-Resize Handle */}
              <div
                onMouseDown={() => {
                  isResizingRef.current = true;
                  document.body.style.cursor = "col-resize";
                }}
                title="Drag to resize panel"
                className="absolute left-0 top-0 bottom-0 w-2 -translate-x-1 cursor-col-resize z-20 flex items-center justify-center group"
              >
                <div className="h-10 w-1 rounded-full bg-white/20 group-hover:bg-[#2563EB] transition flex items-center justify-center">
                  <GripVertical className="h-3 w-3 text-[#2563EB] opacity-0 group-hover:opacity-100" />
                </div>
              </div>

              {/* Panel Header */}
              <div className="px-4 py-3 border-b border-white/12 flex items-center justify-between gap-2 bg-[#081525]/72">
                <div className="inline-flex rounded-xl bg-[#0C1E35] border border-white/12 p-0.5">
                  {(
                    [
                      { id: "whatsapp", label: "Negotiate" },
                      { id: "map", label: "Map & Lab" },
                      { id: "docs", label: "Docs" },
                      { id: "chat", label: "AI Agent" },
                    ] as const
                  ).map((tb) => (
                    <button
                      key={tb.id}
                      onClick={() => setDockTab(tb.id)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                        dockTab === tb.id
                          ? "bg-[#2563EB] text-white"
                          : "text-[#B0C5DF] hover:text-[#F4F7FA]"
                      }`}
                    >
                      {tb.label}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setDockTab(null)}
                  className="rounded-lg p-1 text-[#94B2D1] hover:text-[#F4F7FA] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Panel Body */}
              <div className="flex-1 min-h-0 overflow-y-auto p-4 flex flex-col">
                {dockTab === "whatsapp" && !offersReceived && (
                  <div className="rounded-2xl bg-[#081525]/75 border border-white/10 p-5 space-y-3">
                    <div className="text-xs font-bold text-[#F4F7FA]">
                      {workflowsActive ? "Agent is contacting buyers (EN/AR)…" : "Negotiation starts after strategy selection"}
                    </div>
                    <div className="space-y-2">
                      <div className="h-8 w-3/4 rounded-xl bg-white/12 animate-pulse" />
                      <div className="h-8 w-2/3 ml-auto rounded-xl bg-white/12 animate-pulse" />
                    </div>
                  </div>
                )}

                {dockTab === "whatsapp" && offersReceived && (
                  <WhatsAppNegotiationPane
                    messages={whatsappThread}
                    safetyGrade={grade}
                    topBidUsd={plan.winningBid.bidUsd}
                    winningBuyerName={plan.winningBid.buyerName}
                    rulHours={plan.spoilage.remainingUsefulLifeHours}
                    isConfirmedOffer={allApproved}
                    onSendWhatsAppNegotiation={(txt) => sendMessage(txt)}
                    isBusy={isBusy}
                  />
                )}

                {dockTab === "map" && (
                  <div className="space-y-4">
                    <DubaiPortMap
                      container={plan.container}
                      activeGrade={grade}
                      rescueExecuted={allApproved}
                      buyerName={plan.winningBid.buyerName}
                    />
                    <div className="rounded-2xl bg-[#081525]/75 border border-white/10 p-4 space-y-4">
                      <ThermalChart spec={plan.container.spec} readings={plan.container.readings} />
                      <div className="pt-3 border-t border-white/12 space-y-3">
                        <div>
                          <div className="flex justify-between text-xs mb-1.5">
                            <span className="text-[#B0C5DF] font-medium flex items-center gap-1.5">
                              <SlidersHorizontal className="h-3.5 w-3.5 text-[#2563EB]" />
                              Port Delay
                            </span>
                            <span className="font-mono font-bold text-[#2563EB]">{liveDelay}h</span>
                          </div>
                          <input
                            type="range"
                            min={12}
                            max={160}
                            step={4}
                            value={liveDelay}
                            onChange={(e) => applyLiveWhatIf(Number(e.target.value), tempSpikeC)}
                            className="arctic-slider w-full"
                          />
                        </div>
                        <div>
                          <div className="flex justify-between text-xs mb-1.5">
                            <span className="text-[#B0C5DF] font-medium flex items-center gap-1.5">
                              <Flame className="h-3.5 w-3.5 text-[#E5A32B]" />
                              Temp Spike
                            </span>
                            <span className="font-mono font-bold text-[#FCD385]">+{tempSpikeC}°C</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={12}
                            step={1}
                            value={tempSpikeC}
                            onChange={(e) => applyLiveWhatIf(liveDelay, Number(e.target.value))}
                            className="arctic-slider w-full"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {dockTab === "docs" && !docsGenerated && (
                  <div className="rounded-2xl bg-[#081525]/75 border border-white/10 p-5 space-y-3">
                    <div className="text-xs font-bold text-[#F4F7FA]">
                      {workflowsActive ? "Agent is extracting documents…" : "Documents not generated yet"}
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 w-4/5 rounded bg-white/12 animate-pulse" />
                      <div className="h-2 w-3/5 rounded bg-white/12 animate-pulse" />
                      <div className="h-2 w-2/3 rounded bg-white/12 animate-pulse" />
                    </div>
                  </div>
                )}

                {dockTab === "docs" && docsGenerated && (
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-[#081525]/75 border border-white/10 p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#F4F7FA]">Sue &amp; Labor Notice · Draft (Simulated)</span>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => copyDoc("sue", plan.sueAndLaborNotice)}
                            className="rounded-lg border border-white/15 bg-[#0C1E35] px-2 py-1 text-[10px] font-semibold text-[#F4F7FA] flex items-center gap-1 cursor-pointer"
                          >
                            <Copy className="h-3 w-3" />
                            {copiedDoc === "sue" ? "Copied" : "Copy"}
                          </button>
                          <button
                            onClick={() => downloadFile(`${plan.runId}_Sue_and_Labor.txt`, plan.sueAndLaborNotice)}
                            className="rounded-lg bg-[#2563EB] px-2.5 py-1 text-[10px] font-bold text-white flex items-center gap-1 cursor-pointer"
                          >
                            <Download className="h-3 w-3" />
                            .txt
                          </button>
                        </div>
                      </div>
                      <pre className="whitespace-pre-wrap font-mono text-[10.5px] bg-[#0C1E35] border border-white/12 rounded-xl p-3 text-[#DFE9F1] leading-relaxed">
                        {plan.sueAndLaborNotice}
                      </pre>
                    </div>

                    <div className="rounded-2xl bg-[#081525]/75 border border-white/10 p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#F4F7FA]">{customsDrafted ? "Mirsal-2 Amendment · Draft (Simulated)" : "Mirsal-2 Amendment · Preparing…"}</span>
                        <button
                          onClick={() =>
                            downloadFile(
                              `${plan.runId}_Mirsal2.json`,
                              JSON.stringify(plan.mirsal2AmendmentPacket, null, 2),
                              "application/json"
                            )
                          }
                          className="rounded-lg bg-[#081525] px-2.5 py-1 text-[10px] font-bold text-white flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="h-3 w-3" />
                          .json
                        </button>
                      </div>
                      <pre className="font-mono text-[10.5px] bg-[#0C1E35] border border-white/12 rounded-xl p-3 text-[#DFE9F1] overflow-x-auto">
                        {JSON.stringify(plan.mirsal2AmendmentPacket, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}

                {dockTab === "chat" && (
                  <div className="flex flex-col flex-1 min-h-0">
                    <div className="flex-1 overflow-y-auto space-y-3.5 pr-1">
                      {turns.map((turn) => (
                        <div key={turn.id} className="space-y-2">
                          {turn.role === "user" ? (
                            <div className="flex justify-end">
                              <div
                                dir={/[\u0600-\u06FF]/.test(turn.text) ? "rtl" : "ltr"}
                                className="max-w-[88%] rounded-xl rounded-tr-sm bg-[#2563EB] px-3 py-2 text-xs text-white shadow-2xs"
                              >
                                {turn.attachedFile && (
                                  <div className="mb-1 font-sans text-xs tabular-nums text-[#DFE9F1]">
                                    CSV: {turn.attachedFile}
                                  </div>
                                )}
                                {turn.text}
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {turn.activities && turn.activities.length > 0 && (
                                <div className="space-y-1">
                                  {turn.activities.map((act, i) => (
                                    <div
                                      key={i}
                                      className={`flex items-start gap-2 rounded-lg border px-2.5 py-1.5 text-[10.5px] ${
                                        act.status === "blocked"
                                          ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
                                          : "border-white/12 bg-[#081525]/72 text-[#B0C5DF]"
                                      }`}
                                    >
                                      {act.status === "blocked" ? (
                                        <ShieldAlert className="h-3.5 w-3.5 text-[#EF4444] shrink-0 mt-0.5" />
                                      ) : (
                                        <CheckCircle2 className="h-3.5 w-3.5 text-[#119C76] shrink-0 mt-0.5" />
                                      )}
                                      <span>{act.label}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                              <FormattedMessage text={turn.text} />
                            </div>
                          )}
                        </div>
                      ))}
                      {isBusy && (
                        <div className="flex items-center gap-2 font-mono text-[11px] text-[#2563EB]">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Coordinating rescue...</span>
                        </div>
                      )}
                      <div ref={chatEndRef} />
                    </div>

                    <div className="pt-3 mt-3 border-t border-white/12 space-y-2">
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                        {grade !== "GRADE_C" && (
                          <button
                            onClick={() => sendMessage("Counter-offer the top buyer for 7% higher")}
                            className="shrink-0 rounded-lg border border-[#B5E0CF] bg-[#119C76]/16 px-2.5 py-1 font-sans text-xs tabular-nums font-bold text-[#62D5B0] cursor-pointer"
                          >
                            Counter +7%
                          </button>
                        )}
                        <button
                          onClick={() => sendMessage("احسب الصلاحية لو التأخير وصل 96 ساعة")}
                          className="shrink-0 rounded-lg border border-[#BFDBFE] bg-[#2563EB]/16 px-2.5 py-1 text-[10px] font-bold text-[#2563EB] cursor-pointer"
                        >
                          تأخير 96 ساعة
                        </button>
                      </div>

                      <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#081525]/72 px-3 py-2 focus-within:border-[#2563EB] focus-within:bg-[#0D223B] transition">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".csv,.txt"
                          onChange={handleCsvPick}
                          className="hidden"
                        />
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          title="Attach reefer CSV"
                          className="text-[#2563EB] cursor-pointer"
                        >
                          <Paperclip className="h-4 w-4" />
                        </button>
                        <input
                          type="text"
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              sendMessage(input);
                            }
                          }}
                          placeholder={pendingCsvName ? `CSV: ${pendingCsvName}` : "Message agent (EN / AR)..."}
                          className="flex-1 bg-transparent text-xs text-[#F4F7FA] placeholder:text-[#64748B] focus:outline-none"
                        />
                        <button
                          onClick={() => sendMessage(input)}
                          disabled={!input.trim() || isBusy}
                          className="h-7 w-7 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-35 flex items-center justify-center text-white cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* SETTINGS MODAL */}
      <AnimatePresence>
        {settingsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#081525]/45 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setSettingsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-[#0C1E35] border border-white/12 p-6 space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-[#F4F7FA]">
                  <KeyRound className="h-4 w-4 text-[#2563EB]" />
                  <span>Agent Settings &amp; Integrations</span>
                </div>
                <button
                  onClick={() => setSettingsOpen(false)}
                  className="text-[#94B2D1] hover:text-[#F4F7FA] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                <label className="block font-sans text-xs tabular-nums font-bold uppercase tracking-wider text-[#94B2D1]">
                  Optional Gemini API Key (Live LLM Reasoning)
                </label>
                <input
                  type="password"
                  value={geminiApiKey}
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                  placeholder="AIza..."
                  className="w-full rounded-xl bg-[#081525]/75 border border-white/10 px-3.5 py-2.5 text-xs text-[#F4F7FA] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="rounded-xl bg-[#081525]/75 border border-white/10 p-3.5 space-y-1.5 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#B0C5DF]">Q10 Decay &amp; HACCP Math</span>
                  <span className="text-[#119C76] font-bold">REAL ENGINE</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#B0C5DF]">Gemini Reasoning</span>
                  <span className={geminiApiKey ? "text-[#119C76] font-bold" : "text-[#E5A32B] font-bold"}>
                    {geminiApiKey ? "LIVE CONNECTED" : "SIMULATED FALLBACK"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#B0C5DF]">WhatsApp / Mirsal-2 / Insurer</span>
                  <span className="text-[#E5A32B] font-bold">SIMULATED DEMO</span>
                </div>
              </div>

              <button
                onClick={() => setSettingsOpen(false)}
                className="w-full rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] py-2.5 text-xs font-bold text-white shadow-sm cursor-pointer"
              >
                Save &amp; Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
