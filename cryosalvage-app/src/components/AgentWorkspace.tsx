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
import { AgentApiResponse, WhatsAppMessage } from "@/app/api/agent/route";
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
    <div className="w-full h-[250px] rounded-xl border border-[#D5E6FB] bg-[#DCEEFE] flex items-center justify-center font-mono text-xs text-[#2563EB]">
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
          <strong key={idx} className="font-bold text-[#081D3F]">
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
      className={`space-y-1.5 text-[12.5px] leading-relaxed text-[#1E3A5F] ${
        isArabic ? "text-right" : "text-left"
      }`}
    >
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith("•") || trimmed.startsWith("- ")) {
          return (
            <div key={i} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#06B6D4] shrink-0" />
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

  const [replayStage, setReplayStage] = useState<number>(4);
  const [isReplaying, setIsReplaying] = useState<boolean>(false);

  const [dockTab, setDockTab] = useState<DockTab>(null);
  const [dockWidth, setDockWidth] = useState<number>(430);
  const isResizingRef = useRef(false);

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

  function startReplaySequence() {
    setSafetyOk(false);
    setOwnerApproved(false);
    setInsurerApproved(false);
    setExecutedAt(null);
    setIsReplaying(true);
    setReplayStage(0);
  }

  useEffect(() => {
    if (!isReplaying) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let s = 1; s <= 4; s++) {
      timers.push(
        setTimeout(() => {
          setReplayStage(s);
          if (s === 4) setIsReplaying(false);
        }, s * 620)
      );
    }
    return () => timers.forEach(clearTimeout);
  }, [isReplaying]);

  async function loadScenario(containerId: string) {
    const c = JEBEL_ALI_CONTAINERS.find((x) => x.id === containerId) ?? JEBEL_ALI_CONTAINERS[0];
    setSelectedId(c.id);
    setLiveDelay(c.delayHours);
    setTempSpikeC(0);
    setIsBusy(true);
    startReplaySequence();

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Triage container ${c.containerNo} (${c.spec.commodity})`,
          containerId: c.id,
          geminiApiKey: geminiApiKey || undefined,
        }),
      });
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
      setPlan(runAutonomousRescueOrchestrator(c));
    } finally {
      setIsBusy(false);
    }
  }

  useEffect(() => {
    loadScenario(JEBEL_ALI_CONTAINERS[0].id);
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
      const res = await fetch("/api/agent", {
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
    } catch (e) {
      console.error(e);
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
      : grade === "GRADE_B" || (isReplaying && replayStage < 2)
        ? "amber"
        : "cyan";

  const accentHex =
    containerVisualState === "mint"
      ? "#10B981"
      : containerVisualState === "coral"
        ? "#EF4444"
        : containerVisualState === "amber"
          ? "#F59E0B"
          : "#06B6D4";

  const cargoKind: TwinCargoKind =
    selectedId === "jebel-ali-salmon"
      ? "seafood"
      : selectedId === "jebel-ali-citrus"
        ? "citrus"
        : "avocados";

  const safetyStatusLabel =
    grade === "GRADE_C"
      ? "BLOCKED · BIO-ONLY"
      : grade === "GRADE_B"
        ? "PROCESSING ONLY"
        : "GRADE A · INSPECT";

  const safetyConditionText =
    grade === "GRADE_C"
      ? "Quarantine Seal & Bio-Diversion"
      : grade === "GRADE_B"
        ? "Processing-Only (DM Check)"
        : "Municipal Inspection Verified";

  const displayedRul = replayStage >= 1 ? plan.spoilage.remainingUsefulLifeHours : 0;
  const displayedRecovery = replayStage >= 3 ? plan.financials.salvageRecoveredUsd : 0;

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
    <div className="relative h-screen flex flex-col bg-gradient-to-br from-[#F2F7FF] via-[#F7FAFF] to-[#DCEEFE]/65 text-[#081D3F] overflow-hidden">
      {/* RICH OCEAN NAVY TOP NAVIGATION BAR */}
      <header className="relative z-20 h-14 shrink-0 bg-[#081D3F] text-white border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 hover:bg-white/15 px-2.5 py-1.5 text-xs text-[#DCEEFE] hover:text-white transition"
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
                    ? "#F59E0B"
                    : "#10B981";
              return (
                <button
                  key={c.id}
                  onClick={() => loadScenario(c.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[#2563EB] border-[#60A5FA] text-white shadow-xs"
                      : "bg-white/5 border-white/10 text-[#DCEEFE]/80 hover:bg-white/10 hover:text-white"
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 hover:bg-white/15 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#DCEEFE] hover:text-white transition cursor-pointer"
          >
            <RotateCcw className={`h-3 w-3 ${isReplaying ? "animate-spin text-[#06B6D4]" : ""}`} />
            <span className="hidden sm:inline">Replay Rescue</span>
          </button>

          <button
            onClick={() => setDockTab((t) => (t === "chat" ? null : "chat"))}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              dockTab === "chat"
                ? "border-[#06B6D4] bg-[#06B6D4] text-[#081D3F]"
                : "border-white/15 bg-white/8 hover:bg-white/15 text-white"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>AI Agent</span>
          </button>

          <button
            onClick={() => setSettingsOpen(true)}
            aria-label="Settings"
            className="rounded-lg border border-white/15 bg-white/8 hover:bg-white/15 p-1.5 text-[#DCEEFE] hover:text-white transition cursor-pointer"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* BODY: LUMINOUS ICE-WHITE WORKSPACE + DOCKED RESIZABLE SIDE PANEL */}
      <div className="relative z-10 flex-1 min-h-0 flex overflow-hidden">
        <main className="flex-1 min-w-0 flex flex-col justify-between p-4 gap-3 overflow-y-auto lg:overflow-hidden">
          {/* TOP KPI STRIP (Clean White Cards + Vivid Semantic Accents) */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 shrink-0">
            <div className="glass-panel rounded-2xl px-4 py-2.5 flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5A718C]">
                  Remaining Shelf Life
                </div>
                <div className="font-mono text-2xl font-extrabold text-[#2563EB]">
                  <AnimatedNumber value={displayedRul} suffix="h" />
                </div>
              </div>
              <div className="h-9 w-9 rounded-xl bg-[#DCEEFE] flex items-center justify-center">
                <Clock className="h-5 w-5 text-[#2563EB]" />
              </div>
            </div>

            <div className="glass-panel rounded-2xl px-4 py-2.5 flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5A718C]">
                  Potential Recovery
                </div>
                <div className="font-mono text-2xl font-extrabold text-[#10B981]">
                  <AnimatedNumber value={displayedRecovery} prefix="$" />
                </div>
              </div>
              <div className="h-9 w-9 rounded-xl bg-[#ECFDF5] flex items-center justify-center">
                <Wallet className="h-5 w-5 text-[#10B981]" />
              </div>
            </div>

            <div className="glass-panel rounded-2xl px-4 py-2.5 flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5A718C]">
                  Cargo Quantity
                </div>
                <div className="font-mono text-2xl font-extrabold text-[#081D3F]">
                  {plan.container.spec.weightTons} MT
                </div>
              </div>
              <div className="h-9 w-9 rounded-xl bg-[#F2F7FF] border border-[#D5E6FB] flex items-center justify-center">
                <Package className="h-5 w-5 text-[#081D3F]" />
              </div>
            </div>

            <div className="glass-panel rounded-2xl px-4 py-2.5 flex items-center justify-between">
              <div className="min-w-0">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#5A718C]">
                  Safety Eligibility
                </div>
                <div className="font-mono text-xs font-extrabold truncate mt-1" style={{ color: accentHex }}>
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
              className="lg:col-span-7 rounded-3xl border border-[#B8D7FA] shadow-[0_16px_44px_rgba(8,29,63,0.1)] flex flex-col justify-between overflow-hidden relative p-3.5"
              style={{
                background:
                  "radial-gradient(ellipse 85% 70% at 50% 45%, #DCEEFE 0%, #BFE0FD 52%, #9EC9FA 100%)",
              }}
            >
              {/* Toolbar */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl bg-white/95 border border-[#D5E6FB] p-0.5 shadow-2xs">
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
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[10px] font-bold transition cursor-pointer ${
                          active
                            ? "bg-[#2563EB] text-white shadow-2xs"
                            : "text-[#47607E] hover:text-[#081D3F]"
                        }`}
                      >
                        <Icon className="h-3 w-3" />
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setShowHeatmap((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[10px] font-bold transition cursor-pointer ${
                      showHeatmap
                        ? "border-[#F59E0B] bg-[#FFFBEB] text-[#B45309]"
                        : "border-[#D5E6FB] bg-white text-[#47607E]"
                    }`}
                  >
                    <Flame className="h-3 w-3" />
                    Heatmap
                  </button>
                  <button
                    onClick={() => setZoomLevel((z) => Math.min(1.35, Number((z + 0.12).toFixed(2))))}
                    aria-label="Zoom in"
                    className="rounded-lg border border-[#D5E6FB] bg-white hover:bg-[#DCEEFE] p-1 text-[#081D3F] cursor-pointer"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setZoomLevel((z) => Math.max(0.75, Number((z - 0.12).toFixed(2))))}
                    aria-label="Zoom out"
                    className="rounded-lg border border-[#D5E6FB] bg-white hover:bg-[#DCEEFE] p-1 text-[#081D3F] cursor-pointer"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* 3D Daylight Refrigerated Container */}
              <div className="flex-1 min-h-[210px] -my-2 relative">
                <ThreeReeferContainer
                  state={containerVisualState}
                  viewMode={viewMode}
                  showHeatmap={showHeatmap}
                  cargoKind={cargoKind}
                  zoomLevel={zoomLevel}
                  interactive={true}
                  className="w-full h-full min-h-[220px]"
                />
              </div>

              {/* Compact Live Thermal Strip */}
              <div className="relative z-10 rounded-xl bg-white/95 border border-[#D5E6FB] px-3.5 py-2 flex items-center justify-between gap-4 shadow-2xs">
                <div className="shrink-0 space-y-0.5">
                  <div className="font-mono text-[10px] font-bold text-[#5A718C] flex items-center gap-1">
                    <Thermometer className="h-3 w-3 text-[#F59E0B]" />
                    THERMAL LOG
                  </div>
                  <div className="font-mono text-xs font-bold text-[#081D3F]">
                    Peak <span style={{ color: accentHex }}>{plan.spoilage.maxRecordedTempC}°C</span> · +{liveDelay}h
                  </div>
                </div>

                <svg viewBox="0 0 260 40" className="flex-1 h-10 max-w-xs">
                  <line
                    x1="6"
                    y1={critLineY}
                    x2="254"
                    y2={critLineY}
                    stroke="#EF4444"
                    strokeOpacity="0.55"
                    strokeDasharray="3 3"
                  />
                  <polyline
                    fill="none"
                    stroke={accentHex}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={sparkPts}
                  />
                </svg>

                <button
                  onClick={() => setDockTab((t) => (t === "map" ? null : "map"))}
                  className={`shrink-0 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[10px] font-bold transition cursor-pointer ${
                    dockTab === "map"
                      ? "bg-[#2563EB] text-white border-[#2563EB]"
                      : "bg-[#F2F7FF] hover:bg-[#DCEEFE] border-[#C9E0FA] text-[#2563EB]"
                  }`}
                >
                  <MapPin className="h-3 w-3" />
                  Map &amp; Lab
                </button>
              </div>
            </div>

            {/* RIGHT 5 COLS: OCEAN NAVY AI CORE HUB + TURQUOISE CONDUITS + 3 CLEAN WHITE WORKFLOW CARDS */}
            <div className="lg:col-span-5 flex flex-col gap-2.5 justify-between relative lg:pl-20">
              {/* Deep Ocean Navy Central "CryoSalvage AI" Core Hub (Zero Overlap with Cards) */}
              <div className="hidden lg:flex pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 z-20 flex-col items-center gap-1.5 w-16">
                <div className="relative h-14 w-14 flex items-center justify-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 rounded-full border-2 border-dashed border-[#06B6D4]/70"
                  />
                  <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.45, 0.2] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute inset-1 rounded-full blur-md bg-[#06B6D4]"
                  />
                  <div className="relative h-11 w-11 rounded-full bg-[#081D3F] border-2 border-[#06B6D4] flex flex-col items-center justify-center shadow-[0_8px_24px_rgba(8,29,63,0.3)]">
                    <Cpu className="h-3.5 w-3.5 text-[#06B6D4]" />
                    <span className="font-mono text-[6.5px] font-bold text-white mt-0.5">AI CORE</span>
                  </div>
                </div>
                <div className="rounded-full bg-[#081D3F] px-2 py-0.5 font-mono text-[8px] font-bold text-white whitespace-nowrap shadow">
                  CryoSalvage AI
                </div>
                {(isReplaying || allApproved) && (
                  <motion.div
                    key={allApproved ? "done" : replayStage}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-lg bg-[#081D3F] border border-[#06B6D4]/50 px-1.5 py-0.5 font-mono text-[8px] font-semibold text-[#DCEEFE] text-center leading-tight shadow"
                  >
                    {allApproved
                      ? "Dispatched Gate 4"
                      : replayStage === 0
                        ? "Temp spike found"
                        : replayStage === 1
                          ? "Q10 shelf life"
                          : replayStage === 2
                            ? "Clause 16 ready"
                            : replayStage === 3
                              ? "Ranking offers"
                              : "Dual approval"}
                  </motion.div>
                )}
              </div>

              {/* Vivid Crystal-Cyan Animated Data Connections */}
              <svg
                aria-hidden="true"
                viewBox="0 0 40 300"
                preserveAspectRatio="none"
                className="hidden lg:block pointer-events-none absolute left-10 top-6 bottom-6 w-10 h-[calc(100%-3rem)]"
              >
                <motion.path
                  d="M 0 150 L 18 150 L 18 46 L 40 46 M 18 150 L 40 150 M 18 150 L 18 254 L 40 254"
                  fill="none"
                  stroke="#06B6D4"
                  strokeOpacity={replayStage >= 2 ? 0.7 : 0.25}
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  animate={{ strokeDashoffset: [0, -24] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                />
                {[46, 150, 254].map((ty, idx) => (
                  <motion.circle
                    key={ty}
                    r="3"
                    fill="#2563EB"
                    initial={{ cx: 18, cy: 150, opacity: 0 }}
                    animate={{
                      cx: [18, 18, 38],
                      cy: [150, ty, ty],
                      opacity: [0, 1, 0],
                    }}
                    transition={{
                      duration: 1.8,
                      delay: idx * 0.35,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </svg>

              {/* CARD 01: INSURANCE */}
              <button
                onClick={() => setDockTab((t) => (t === "docs" ? null : "docs"))}
                className={`flex-1 text-left glass-panel rounded-2xl p-3.5 flex flex-col justify-between gap-2 relative overflow-hidden transition cursor-pointer ${
                  dockTab === "docs" ? "border-[#2563EB] ring-2 ring-[#2563EB]/15" : "hover:border-[#2563EB]/50"
                }`}
              >
                <div className="animate-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-transparent via-[#06B6D4]/15 to-transparent" />
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-bold text-[#081D3F]">
                    <FileText className="h-3.5 w-3.5 text-[#2563EB]" />
                    01 · Insurance
                  </span>
                  <span className="rounded-full bg-[#DCEEFE] px-2 py-0.5 font-mono text-[9px] font-bold text-[#2563EB]">
                    {replayStage >= 2 ? "EXTRACTED · SIM" : "SCANNING..."}
                  </span>
                </div>
                <div className="rounded-lg bg-[#F2F7FF] border border-[#D5E6FB] p-2 space-y-1 font-mono text-[10px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#081D3F] font-bold">Clause 16 · Sue &amp; Labor</span>
                    <span className="text-[#10B981] font-bold">
                      -${plan.financials.insurerSavingsUsd.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-1 flex-1 rounded bg-[#DCEEFE]" />
                    <span className="text-[9px] text-[#5A718C]">Draft Ready</span>
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#DCEEFE] overflow-hidden">
                  <motion.div
                    animate={{ width: replayStage >= 2 ? "100%" : "30%" }}
                    transition={{ duration: 0.45 }}
                    className="h-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4]"
                  />
                </div>
              </button>

              {/* CARD 02: BUYER NEGOTIATION */}
              <button
                onClick={() => setDockTab((t) => (t === "whatsapp" ? null : "whatsapp"))}
                className={`flex-1 text-left glass-panel rounded-2xl p-3.5 flex flex-col justify-between gap-2 transition cursor-pointer ${
                  dockTab === "whatsapp" ? "border-[#10B981] ring-2 ring-[#10B981]/15" : "hover:border-[#10B981]/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-bold text-[#081D3F]">
                    <MessageSquare className="h-3.5 w-3.5 text-[#10B981]" />
                    02 · Buyer Negotiation
                  </span>
                  <span
                    className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[9px] font-bold border ${
                      allApproved
                        ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]"
                        : "bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]"
                    }`}
                  >
                    {allApproved ? "CONFIRMED" : "CONDITIONAL"}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {plan.bids.slice(0, 2).map((b) => {
                    const pct =
                      replayStage >= 3
                        ? Math.min(100, Math.round((b.bidUsd / plan.container.spec.cargoValueUsd) * 140))
                        : 18;
                    const isAr = b.channel.includes("(AR)");
                    return (
                      <div key={b.id} className="rounded-lg bg-[#F2F7FF] border border-[#D5E6FB] px-2.5 py-1.5 space-y-1">
                        <div className="flex justify-between font-mono text-[10px] gap-2">
                          <span
                            dir={isAr ? "rtl" : "ltr"}
                            className={b.isWinner ? "text-[#059669] font-bold truncate" : "text-[#47607E] truncate"}
                          >
                            {b.buyerName}
                          </span>
                          <span className={b.isWinner ? "text-[#081D3F] font-bold shrink-0" : "text-[#47607E] shrink-0"}>
                            ${b.bidUsd.toLocaleString()}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#DCEEFE] overflow-hidden">
                          <motion.div
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.5 }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: b.isWinner ? "#10B981" : "#2563EB" }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </button>

              {/* CARD 03: CUSTOMS */}
              <button
                onClick={() => setDockTab((t) => (t === "docs" ? null : "docs"))}
                className="flex-1 text-left glass-panel hover:border-[#06B6D4]/60 rounded-2xl p-3.5 flex flex-col justify-between gap-2 transition cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-bold text-[#081D3F]">
                    <FileCheck2 className="h-3.5 w-3.5 text-[#06B6D4]" />
                    03 · Customs · Mirsal-2
                  </span>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#ECFEFF] border border-[#A5F3FC] px-2 py-0.5 font-mono text-[9px] font-bold text-[#0891B2]">
                    {replayStage >= 4 ? "VALIDATED" : "STAGING..."}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
                  {[
                    { k: "HS", v: plan.container.hsCode.slice(0, 7), ready: replayStage >= 2 },
                    { k: "Mode", v: grade === "GRADE_C" ? "Bio" : grade === "GRADE_B" ? "Process" : "Local", ready: replayStage >= 3 },
                    { k: "Buyer", v: plan.winningBid.buyerName.split(" ").slice(0, 2).join(" "), ready: replayStage >= 3 },
                    { k: "Slot", v: "Gate 4", ready: replayStage >= 4 },
                  ].map((item) => (
                    <div
                      key={item.k}
                      className={`rounded-lg border px-2 py-1 flex items-center justify-between gap-1 transition ${
                        item.ready
                          ? "bg-[#F2F7FF] border-[#D5E6FB] text-[#081D3F]"
                          : "bg-white border-[#E2EEFC] text-[#94A3B8]"
                      }`}
                    >
                      <span className="truncate">
                        <span className="text-[#5A718C]">{item.k}:</span> {item.v}
                      </span>
                      <Check
                        className={`h-3 w-3 shrink-0 ${
                          item.ready ? "text-[#10B981]" : "text-[#CBD5E1]"
                        }`}
                      />
                    </div>
                  ))}
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#DCEEFE] overflow-hidden">
                  <motion.div
                    animate={{ width: replayStage >= 4 ? "100%" : `${replayStage * 22}%` }}
                    transition={{ duration: 0.45 }}
                    className="h-full bg-[#06B6D4]"
                  />
                </div>
              </button>
            </div>
          </div>

          {/* STRATEGIC DEEP OCEAN NAVY DUAL-KEY APPROVAL BAR (High-Contrast Anchor!) */}
          <div
            className={`shrink-0 rounded-2xl border px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 transition-all duration-500 shadow-lg ${
              allApproved
                ? "bg-[#064E3B] border-[#10B981] text-white"
                : "bg-[#081D3F] border-[#1E3A6D] text-white"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setSafetyOk((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  safetyOk
                    ? "border-[#10B981] bg-[#10B981]/20 text-[#A7F3D0]"
                    : "border-white/20 bg-white/8 text-[#DCEEFE] hover:bg-white/15"
                }`}
              >
                {safetyOk ? <Check className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5 text-[#06B6D4]" />}
                <span>{safetyConditionText}</span>
              </button>

              <button
                onClick={() => setOwnerApproved((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  ownerApproved
                    ? "bg-[#10B981] text-white"
                    : "bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-sm"
                }`}
              >
                {ownerApproved ? <Check className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                <span>{ownerApproved ? "Owner Signed" : "1. Cargo Owner"}</span>
              </button>

              <button
                onClick={() => setInsurerApproved((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  insurerApproved
                    ? "bg-[#10B981] text-white"
                    : "bg-[#06B6D4] hover:bg-[#0891B2] text-[#081D3F] shadow-sm"
                }`}
              >
                {insurerApproved ? <Check className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                <span>{insurerApproved ? "Insurer Signed" : "2. Insurer"}</span>
              </button>
            </div>

            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="hidden sm:flex items-center gap-1.5 text-[#34D399] font-bold">
                <Leaf className="h-3.5 w-3.5" />
                {plan.financials.co2eSavedTons}t CO₂e
              </span>
              {allApproved ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981] px-3 py-1 text-[10px] font-bold text-white">
                  <Truck className="h-3.5 w-3.5" />
                  CONFIRMED &amp; DISPATCHED (SIM) · {executedAt}
                </span>
              ) : (
                <span className="rounded-full border border-white/20 bg-white/8 px-3 py-1 text-[10px] text-[#DCEEFE]">
                  DUAL-KEY · SIMULATED
                </span>
              )}
            </div>
          </div>
        </main>

        {/* DOCKED, RESIZABLE WHITE/ICE SIDE PANEL ON DESKTOP */}
        <AnimatePresence>
          {dockTab && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: dockWidth, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              style={{ width: dockWidth }}
              className="hidden lg:flex shrink-0 h-full bg-white border-l border-[#D5E6FB] flex-col relative shadow-[-8px_0_30px_rgba(8,29,63,0.06)]"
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
                <div className="h-10 w-1 rounded-full bg-[#C9E0FA] group-hover:bg-[#2563EB] transition flex items-center justify-center">
                  <GripVertical className="h-3 w-3 text-[#2563EB] opacity-0 group-hover:opacity-100" />
                </div>
              </div>

              {/* Panel Header */}
              <div className="px-4 py-3 border-b border-[#D5E6FB] flex items-center justify-between gap-2 bg-[#F2F7FF]">
                <div className="inline-flex rounded-xl bg-white border border-[#D5E6FB] p-0.5">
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
                          : "text-[#47607E] hover:text-[#081D3F]"
                      }`}
                    >
                      {tb.label}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setDockTab(null)}
                  className="rounded-lg p-1 text-[#5A718C] hover:text-[#081D3F] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Panel Body */}
              <div className="flex-1 min-h-0 overflow-y-auto p-4 flex flex-col">
                {dockTab === "whatsapp" && (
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
                    <div className="rounded-2xl bg-[#F2F7FF] border border-[#D5E6FB] p-4 space-y-4">
                      <ThermalChart spec={plan.container.spec} readings={plan.container.readings} />
                      <div className="pt-3 border-t border-[#D5E6FB] space-y-3">
                        <div>
                          <div className="flex justify-between text-xs mb-1.5">
                            <span className="text-[#47607E] font-medium flex items-center gap-1.5">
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
                            <span className="text-[#47607E] font-medium flex items-center gap-1.5">
                              <Flame className="h-3.5 w-3.5 text-[#F59E0B]" />
                              Temp Spike
                            </span>
                            <span className="font-mono font-bold text-[#B45309]">+{tempSpikeC}°C</span>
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

                {dockTab === "docs" && (
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-[#F2F7FF] border border-[#D5E6FB] p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#081D3F]">Sue &amp; Labor (Simulated)</span>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => copyDoc("sue", plan.sueAndLaborNotice)}
                            className="rounded-lg border border-[#D5E6FB] bg-white px-2 py-1 text-[10px] font-semibold text-[#081D3F] flex items-center gap-1 cursor-pointer"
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
                      <pre className="whitespace-pre-wrap font-mono text-[10.5px] bg-white border border-[#D5E6FB] rounded-xl p-3 text-[#1E3A5F] leading-relaxed">
                        {plan.sueAndLaborNotice}
                      </pre>
                    </div>

                    <div className="rounded-2xl bg-[#F2F7FF] border border-[#D5E6FB] p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#081D3F]">Mirsal-2 JSON (Simulated)</span>
                        <button
                          onClick={() =>
                            downloadFile(
                              `${plan.runId}_Mirsal2.json`,
                              JSON.stringify(plan.mirsal2AmendmentPacket, null, 2),
                              "application/json"
                            )
                          }
                          className="rounded-lg bg-[#081D3F] px-2.5 py-1 text-[10px] font-bold text-white flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="h-3 w-3" />
                          .json
                        </button>
                      </div>
                      <pre className="font-mono text-[10.5px] bg-white border border-[#D5E6FB] rounded-xl p-3 text-[#1E3A5F] overflow-x-auto">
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
                                  <div className="mb-1 font-mono text-[10px] text-[#DCEEFE]">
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
                                          : "border-[#D5E6FB] bg-[#F2F7FF] text-[#47607E]"
                                      }`}
                                    >
                                      {act.status === "blocked" ? (
                                        <ShieldAlert className="h-3.5 w-3.5 text-[#EF4444] shrink-0 mt-0.5" />
                                      ) : (
                                        <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981] shrink-0 mt-0.5" />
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

                    <div className="pt-3 mt-3 border-t border-[#D5E6FB] space-y-2">
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                        {grade !== "GRADE_C" && (
                          <button
                            onClick={() => sendMessage("Counter-offer the top buyer for 7% higher")}
                            className="shrink-0 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 font-mono text-[10px] font-bold text-[#059669] cursor-pointer"
                          >
                            Counter +7%
                          </button>
                        )}
                        <button
                          onClick={() => sendMessage("احسب الصلاحية لو التأخير وصل 96 ساعة")}
                          className="shrink-0 rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1 text-[10px] font-bold text-[#2563EB] cursor-pointer"
                        >
                          تأخير 96 ساعة
                        </button>
                      </div>

                      <div className="flex items-center gap-2 rounded-xl border border-[#C9E0FA] bg-[#F2F7FF] px-3 py-2 focus-within:border-[#2563EB] focus-within:bg-white transition">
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
                          className="flex-1 bg-transparent text-xs text-[#081D3F] placeholder:text-[#64748B] focus:outline-none"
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
            className="fixed inset-0 z-50 bg-[#081D3F]/45 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setSettingsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-white border border-[#D5E6FB] p-6 space-y-5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-[#081D3F]">
                  <KeyRound className="h-4 w-4 text-[#2563EB]" />
                  <span>Agent Settings &amp; Integrations</span>
                </div>
                <button
                  onClick={() => setSettingsOpen(false)}
                  className="text-[#5A718C] hover:text-[#081D3F] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#5A718C]">
                  Optional Gemini API Key (Live LLM Reasoning)
                </label>
                <input
                  type="password"
                  value={geminiApiKey}
                  onChange={(e) => setGeminiApiKey(e.target.value)}
                  placeholder="AIza..."
                  className="w-full rounded-xl bg-[#F2F7FF] border border-[#D5E6FB] px-3.5 py-2.5 text-xs text-[#081D3F] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="rounded-xl bg-[#F2F7FF] border border-[#D5E6FB] p-3.5 space-y-1.5 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#47607E]">Q10 Decay &amp; HACCP Math</span>
                  <span className="text-[#10B981] font-bold">REAL ENGINE</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#47607E]">Gemini Reasoning</span>
                  <span className={geminiApiKey ? "text-[#10B981] font-bold" : "text-[#F59E0B] font-bold"}>
                    {geminiApiKey ? "LIVE CONNECTED" : "SIMULATED FALLBACK"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#47607E]">WhatsApp / Mirsal-2 / Insurer</span>
                  <span className="text-[#F59E0B] font-bold">SIMULATED DEMO</span>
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
