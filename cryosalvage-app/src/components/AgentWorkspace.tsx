"use client";

import React, { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import {
  Anchor,
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Flame,
  KeyRound,
  Loader2,
  Lock,
  MapPin,
  MessageSquare,
  Paperclip,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Truck,
  X,
} from "lucide-react";
import { AgentApiResponse, WhatsAppMessage } from "@/app/api/agent/route";
import { RescuePlan, runAutonomousRescueOrchestrator } from "@/lib/agentOrchestrator";
import { ThermalChart } from "./ThermalChart";
import { WhatsAppNegotiationPane } from "./WhatsAppNegotiationPane";

const DubaiPortMap = dynamic(() => import("./DubaiPortMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[270px] rounded-xl border border-[#CBD5E1] bg-[#E0F2FE]/40 flex items-center justify-center text-xs text-[#0369A1]">
      Loading live Jebel Ali — Al Aweer map...
    </div>
  ),
});

interface ChatTurn {
  id: string;
  role: "user" | "agent";
  text: string;
  toolCalls?: { name: string; status: "done" | "blocked"; detail: string }[];
  attachedFile?: string;
}

const QUICK_MISSIONS = [
  {
    label: "Avocados 48h Hold",
    badge: "Grade A · Rescue",
    accent: "border-l-4 border-l-[#059669] hover:border-[#059669] bg-gradient-to-r from-[#ECFDF5]/60 to-white",
    badgeCls: "bg-[#D1FAE5] text-[#065F46]",
    prompt:
      "Container MSKU-948271-0 (20 tons of avocados & berries) just hit a 48h customs hold at Jebel Ali Terminal 2. Run Q10 triage, negotiate with Al Aweer buyers, and prepare the insurer notice.",
  },
  {
    label: "Egypt Citrus Drift",
    badge: "Grade B · Processing",
    accent: "border-l-4 border-l-[#D97706] hover:border-[#D97706] bg-gradient-to-r from-[#FFFBEB]/70 to-white",
    badgeCls: "bg-[#FEF3C7] text-[#92400E]",
    prompt:
      "Triage container CMAU-771042-3 (Valencia oranges & mangoes from Alexandria) with a compressor fan glitch at Jebel Ali Terminal 1.",
  },
  {
    label: "Salmon Power Failure",
    badge: "Grade C · Hard Block",
    accent: "border-l-4 border-l-[#DC2626] hover:border-[#DC2626] bg-gradient-to-r from-[#FEF2F2]/70 to-white",
    badgeCls: "bg-[#FEE2E2] text-[#991B1B]",
    prompt:
      "Emergency: container HLXU-309184-9 (chilled Atlantic salmon) had a 9h power failure! Check Dubai Municipality HACCP safety and stop any unsafe sale.",
  },
  {
    label: "جرّب بالعربي (سوق العوير)",
    badge: "عربي · مباشر",
    accent: "border-l-4 border-l-[#0284C7] hover:border-[#0284C7] bg-gradient-to-r from-[#E0F2FE]/60 to-white",
    badgeCls: "bg-[#DBEAFE] text-[#1E40AF]",
    prompt:
      "الحاوية MSKU-948271-0 فيها 20 طن أفوكادو وفراولة اتأخرت 48 ساعة في ميناء جبل علي. احسب الصلاحية وتفاوض مع تجار سوق العوير وجهّز إخطار التأمين.",
  },
];

const LIVE_STEPS = [
  "Running deterministic Q10 biological decay & DM HACCP rules...",
  "Parsing Marine Cargo Policy Clause 16 (Sue & Labor)...",
  "Broadcasting multi-lingual WhatsApp RFQs within 50km of Jebel Ali...",
  "Staging Dubai Customs Mirsal-2 consignee amendment...",
];

function downloadFile(filename: string, content: string, mime = "text/plain") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function getToolPillStyle(name: string, status: "done" | "blocked"): string {
  if (status === "blocked") {
    return "border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]";
  }
  const n = name.toLowerCase();
  if (n.includes("whatsapp") || n.includes("counter")) {
    return "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]";
  }
  if (n.includes("policy") || n.includes("insurance")) {
    return "border-[#C7D2FE] bg-[#EEF2FF] text-[#3730A3]";
  }
  if (n.includes("mirsal") || n.includes("customs")) {
    return "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]";
  }
  return "border-[#BAE6FD] bg-[#F0F9FF] text-[#075985]";
}

export function AgentWorkspace() {
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [busyStepIdx, setBusyStepIdx] = useState(0);

  const [plan, setPlan] = useState<RescuePlan | null>(null);
  const [whatsappThread, setWhatsappThread] = useState<WhatsAppMessage[]>([]);
  const [activeTab, setActiveTab] = useState<"whatsapp" | "map" | "docs" | "settlement">("whatsapp");

  // Live Interactive What-If Sliders (instant client-side recompute!)
  const [liveDelay, setLiveDelay] = useState<number>(48);
  const [tempSpikeC, setTempSpikeC] = useState<number>(0);

  const [pendingCsv, setPendingCsv] = useState<string>("");
  const [pendingCsvName, setPendingCsvName] = useState<string>("");

  // Dual-Key HITL approval + live dispatch progress
  const [ownerApproved, setOwnerApproved] = useState(false);
  const [insurerApproved, setInsurerApproved] = useState(false);
  const [executedAt, setExecutedAt] = useState<string | null>(null);
  const [dispatchStage, setDispatchStage] = useState<number>(0);

  const [copiedDoc, setCopiedDoc] = useState<string | null>(null);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns, isBusy, dispatchStage]);

  // Animate step-by-step status while busy
  useEffect(() => {
    if (!isBusy) {
      setBusyStepIdx(0);
      return;
    }
    const interval = setInterval(() => {
      setBusyStepIdx((i) => (i < LIVE_STEPS.length - 1 ? i + 1 : i));
    }, 320);
    return () => clearInterval(interval);
  }, [isBusy]);

  // Animate live dispatch stages once BOTH Dual-Key approvals are signed!
  useEffect(() => {
    if (ownerApproved && insurerApproved && !executedAt) {
      setExecutedAt(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      );
      setDispatchStage(1);
      const t1 = setTimeout(() => setDispatchStage(2), 700);
      const t2 = setTimeout(() => setDispatchStage(3), 1400);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [ownerApproved, insurerApproved, executedAt]);

  // Real-time instant slider recomputation for Map & Thermal Lab
  function applyLiveWhatIf(newDelay: number, newSpike: number) {
    setLiveDelay(newDelay);
    setTempSpikeC(newSpike);
    if (!plan) return;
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
    setOwnerApproved(false);
    setInsurerApproved(false);
    setExecutedAt(null);
    setDispatchStage(0);
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isBusy) return;

    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
      attachedFile: pendingCsvName || undefined,
    };

    setTurns((prev) => [...prev, userTurn]);
    setInput("");
    setIsBusy(true);

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          containerId: plan?.container.id,
          customCsv: pendingCsv || undefined,
          currentPlan: plan ?? undefined,
          currentWhatsapp: whatsappThread.length > 0 ? whatsappThread : undefined,
          geminiApiKey: geminiApiKey || undefined,
        }),
      });
      const data: AgentApiResponse = await res.json();

      // Let the user watch the live step animation briefly
      await new Promise((r) => setTimeout(r, 950));

      setPlan(data.plan);
      setLiveDelay(data.plan.container.delayHours);
      setTempSpikeC(0);
      setWhatsappThread(data.whatsappThread);
      setActiveTab(data.activeTab);
      if (!data.counterOfferAccepted) {
        setOwnerApproved(false);
        setInsurerApproved(false);
        setExecutedAt(null);
        setDispatchStage(0);
      }

      setTurns((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "agent",
          text: data.reply,
          toolCalls: data.toolCalls,
        },
      ]);

      setPendingCsv("");
      setPendingCsvName("");
    } catch (err) {
      console.error(err);
    } finally {
      setIsBusy(false);
    }
  }

  function handleCsvPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingCsvName(file.name);
    const reader = new FileReader();
    reader.onload = () => setPendingCsv(String(reader.result ?? ""));
    reader.readAsText(file);
  }

  function copyToClipboard(label: string, content: string) {
    navigator.clipboard.writeText(content);
    setCopiedDoc(label);
    setTimeout(() => setCopiedDoc(null), 1800);
  }

  const dualApproved = ownerApproved && insurerApproved;
  const hasSession = turns.length > 0 && plan !== null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC] text-[#0F172A]">
      {/* Rich Maritime Topbar */}
      <header className="h-14 shrink-0 bg-white/95 backdrop-blur border-b border-[#DCE5F0] px-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#0F4C81] to-[#0D9488] flex items-center justify-center shadow-xs">
            <Anchor className="h-4 w-4 text-white" />
          </div>
          <span className="text-[15px] font-extrabold tracking-tight text-[#0F172A]">
            Cryo<span className="text-[#0D9488]">Salvage</span>
          </span>
          <span className="hidden sm:inline text-xs font-medium text-[#0369A1] bg-[#E0F2FE] px-2.5 py-0.5 rounded-full">
            Jebel Ali Cold-Chain Agent
          </span>
        </div>

        <div className="flex items-center gap-2">
          {hasSession && (
            <button
              onClick={() => {
                setTurns([]);
                setPlan(null);
                setWhatsappThread([]);
                setOwnerApproved(false);
                setInsurerApproved(false);
                setExecutedAt(null);
                setDispatchStage(0);
              }}
              className="rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] px-3 py-1.5 text-xs font-semibold text-[#334155] transition cursor-pointer"
            >
              New Mission
            </button>
          )}
          <button
            onClick={() => setShowKeyModal((v) => !v)}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              geminiApiKey
                ? "border-[#6EE7B7] bg-[#ECFDF5] text-[#047857]"
                : "border-[#BFDBFE] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8]"
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            {geminiApiKey ? "Gemini Live Connected" : "Connect Gemini Key"}
          </button>
        </div>
      </header>

      {/* Optional Gemini Key Bar */}
      {showKeyModal && (
        <div className="bg-[#EFF6FF] border-b border-[#BFDBFE] px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[260px]">
            <input
              type="password"
              value={geminiApiKey}
              onChange={(e) => setGeminiApiKey(e.target.value)}
              placeholder="Optional: Paste Gemini API Key (AIza...) for live LLM responses on top of deterministic tools"
              className="w-full max-w-lg rounded-lg border border-[#93C5FD] bg-white px-3 py-1.5 text-xs focus:outline-none focus:border-[#0F4C81]"
            />
            <button
              onClick={() => setShowKeyModal(false)}
              className="rounded-lg bg-[#0F4C81] hover:bg-[#0B3A63] text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
            >
              Save
            </button>
          </div>
          <button
            onClick={() => setShowKeyModal(false)}
            className="text-[#1D4ED8] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* LANDING VIEW */}
      {!hasSession ? (
        <main className="flex-1 flex flex-col items-center justify-center px-4 py-12 bg-gradient-to-br from-[#EAF4FF] via-[#F8FAFC] to-[#E6FBF3]">
          <div className="w-full max-w-2xl space-y-8">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#BAE6FD] bg-white/90 px-3.5 py-1 text-xs font-semibold text-[#0369A1] shadow-xs">
                <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
                Jebel Ali Port ↔ Al Aweer Market · Live Rescue Agent
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A]">
                Which delayed reefer are we{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0F4C81] to-[#0D9488]">
                  rescuing today?
                </span>
              </h1>
              <p className="text-sm text-[#475569] max-w-lg mx-auto">
                Drop a reefer temperature CSV or describe a port hold. CryoSalvage runs Q10 spoilage math,
                enforces Dubai Municipality HACCP rules, negotiates live on WhatsApp, and prepares your insurer &amp; Mirsal-2 packets.
              </p>
            </div>

            <div className="rounded-2xl bg-white border-2 border-[#CBD5E1] focus-within:border-[#0F4C81] shadow-[0_12px_36px_rgba(15,76,129,0.08)] p-3.5 transition">
              {pendingCsvName && (
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-md bg-[#E0F2FE] px-2.5 py-1 text-xs font-semibold text-[#0369A1]">
                  <Paperclip className="h-3 w-3" />
                  {pendingCsvName}
                  <button
                    onClick={() => {
                      setPendingCsv("");
                      setPendingCsvName("");
                    }}
                    className="ml-1 hover:text-[#0F172A] cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}

              <textarea
                rows={3}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(input);
                  }
                }}
                placeholder="Describe a delayed container in English or Arabic (e.g. 'MSKU-948271-0 with 20t avocados delayed 48h at Jebel Ali')..."
                className="w-full resize-none bg-transparent px-2 py-1 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
              />

              <div className="flex items-center justify-between pt-2.5 border-t border-[#F1F5F9]">
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.txt"
                    onChange={handleCsvPick}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] px-3 py-1.5 text-xs font-semibold text-[#334155] transition cursor-pointer"
                  >
                    <Paperclip className="h-3.5 w-3.5 text-[#0F4C81]" />
                    Attach Reefer CSV
                  </button>
                </div>

                <button
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || isBusy}
                  className="h-9 px-4 rounded-xl bg-gradient-to-r from-[#0F4C81] to-[#0D9488] hover:opacity-95 disabled:opacity-35 flex items-center gap-1.5 text-xs font-bold text-white shadow-sm transition cursor-pointer"
                >
                  <span>Run Agent</span>
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {QUICK_MISSIONS.map((m) => (
                <button
                  key={m.label}
                  onClick={() => sendMessage(m.prompt)}
                  className={`text-left rounded-xl border border-[#E2E8F0] p-3.5 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition cursor-pointer ${m.accent}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0F172A]">{m.label}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${m.badgeCls}`}>
                      {m.badge}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#475569] mt-1.5 line-clamp-2">{m.prompt}</div>
                </button>
              ))}
            </div>
          </div>
        </main>
      ) : (
        /* SPLIT-SCREEN LIVE AGENT WORKSPACE */
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
          {/* LEFT PANE (5 cols): Live Agent Conversation */}
          <section className="lg:col-span-5 flex flex-col border-r border-[#DCE5F0] bg-white h-[calc(100vh-3.5rem)]">
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {turns.map((turn) => (
                <div key={turn.id} className="space-y-2">
                  {turn.role === "user" ? (
                    <div className="flex justify-end">
                      <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-gradient-to-r from-[#0F4C81] to-[#155E95] text-white px-4 py-2.5 text-[13px] leading-relaxed shadow-xs">
                        {turn.attachedFile && (
                          <div className="mb-1.5 inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 text-[10px]">
                            <Paperclip className="h-3 w-3" /> {turn.attachedFile}
                          </div>
                        )}
                        <div>{turn.text}</div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {turn.toolCalls && turn.toolCalls.length > 0 && (
                        <div className="space-y-1.5">
                          {turn.toolCalls.map((tc, i) => (
                            <div
                              key={i}
                              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-[11px] ${getToolPillStyle(
                                tc.name,
                                tc.status
                              )}`}
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                {tc.status === "blocked" ? (
                                  <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                                ) : (
                                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                )}
                                <span className="font-mono font-bold shrink-0">{tc.name}</span>
                                <span className="truncate opacity-85">{tc.detail}</span>
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="text-[13.5px] text-[#1E293B] leading-relaxed whitespace-pre-line">
                        {turn.text}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* Animated Step-by-Step Tool Execution Indicator */}
              {isBusy && (
                <div className="rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] p-3 space-y-2">
                  {LIVE_STEPS.slice(0, busyStepIdx + 1).map((st, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-[#0369A1]">
                      {idx < busyStepIdx ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981] shrink-0" />
                      ) : (
                        <Loader2 className="h-3.5 w-3.5 text-[#0F4C81] animate-spin shrink-0" />
                      )}
                      <span className={idx === busyStepIdx ? "font-semibold" : "opacity-75"}>
                        {st}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Vibrant Inline Dual-Key Approval + Live Dispatch Tracker */}
              {plan && !isBusy && (
                <div
                  className={`rounded-xl border-2 p-4 space-y-3 transition ${
                    dualApproved
                      ? "border-[#10B981] bg-[#ECFDF5]"
                      : "border-[#BFDBFE] bg-gradient-to-br from-[#F0F9FF] to-[#ECFDF5]/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0F4C81] flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-[#0D9488]" />
                      Dual-Key Settlement Approval
                    </span>
                    <span className="rounded-full bg-[#D1FAE5] px-2.5 py-0.5 font-mono text-xs font-extrabold text-[#047857]">
                      +${plan.financials.salvageRecoveredUsd.toLocaleString()}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setOwnerApproved(true)}
                      disabled={ownerApproved}
                      className={`rounded-lg py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        ownerApproved
                          ? "bg-[#059669] text-white"
                          : "bg-[#0F4C81] hover:bg-[#0B3A63] text-white shadow-xs"
                      }`}
                    >
                      {ownerApproved && <Check className="h-3.5 w-3.5" />}
                      {ownerApproved ? "Owner Signed" : "1. Owner Approve"}
                    </button>
                    <button
                      onClick={() => setInsurerApproved(true)}
                      disabled={insurerApproved}
                      className={`rounded-lg py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        insurerApproved
                          ? "bg-[#059669] text-white"
                          : "bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-xs"
                      }`}
                    >
                      {insurerApproved && <Check className="h-3.5 w-3.5" />}
                      {insurerApproved ? "Insurer Signed" : "2. Insurer Approve"}
                    </button>
                  </div>

                  {/* Animated Live Post-Approval Execution Tracker */}
                  {dualApproved && (
                    <div className="pt-2 border-t border-[#A7F3D0] space-y-1.5 text-[11px] font-semibold text-[#065F46]">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#059669]" />
                        <span>Binding title transferred to {plan.winningBid.buyerName} ({executedAt})</span>
                      </div>
                      {dispatchStage >= 2 && (
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#059669]" />
                          <span>Mirsal-2 amendment &amp; Sue &amp; Labor notice transmitted</span>
                        </div>
                      )}
                      {dispatchStage >= 3 && (
                        <div className="flex items-center gap-2 text-[#047857]">
                          <Truck className="h-3.5 w-3.5" />
                          <span>Reefer truck dispatched to Jebel Ali Gate 4 · {plan.financials.co2eSavedTons}t CO₂e saved!</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Bottom Chat Composer + Colored Follow-up Chips */}
            <div className="p-3.5 border-t border-[#DCE5F0] bg-[#F8FAFC] space-y-2.5">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {plan.spoilage.safetyGrade !== "GRADE_C" && (
                  <button
                    onClick={() => sendMessage("Counter-offer the top buyer for 7% higher")}
                    disabled={isBusy}
                    className="shrink-0 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] hover:bg-[#D1FAE5] px-3 py-1 text-[11px] font-semibold text-[#065F46] cursor-pointer"
                  >
                    Counter-offer +7%
                  </button>
                )}
                <button
                  onClick={() => sendMessage("What if the port delay extends to 96 hours?")}
                  disabled={isBusy}
                  className="shrink-0 rounded-full border border-[#FDE68A] bg-[#FFFBEB] hover:bg-[#FEF3C7] px-3 py-1 text-[11px] font-semibold text-[#92400E] cursor-pointer"
                >
                  Simulate 96h delay
                </button>
                <button
                  onClick={() => sendMessage("Test Grade C salmon power failure")}
                  disabled={isBusy}
                  className="shrink-0 rounded-full border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] px-3 py-1 text-[11px] font-semibold text-[#991B1B] cursor-pointer"
                >
                  Test Grade C block
                </button>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 focus-within:border-[#0F4C81] transition">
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
                  className="text-[#0F4C81] hover:text-[#0D9488] cursor-pointer"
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
                  placeholder={
                    pendingCsvName
                      ? `Attached ${pendingCsvName} — press Enter to run...`
                      : "Tell CryoSalvage what to do next (EN / AR)..."
                  }
                  className="flex-1 bg-transparent text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
                />
                <button
                  onClick={() => sendMessage(input)}
                  disabled={!input.trim() || isBusy}
                  className="h-7 w-7 rounded-lg bg-gradient-to-r from-[#0F4C81] to-[#0D9488] disabled:opacity-30 flex items-center justify-center text-white cursor-pointer"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </section>

          {/* RIGHT PANE (7 cols): Interactive Live Agent Screen */}
          <section className="lg:col-span-7 flex flex-col bg-gradient-to-br from-[#EFF6FF]/60 via-[#F8FAFC] to-[#ECFDF5]/50 h-[calc(100vh-3.5rem)] overflow-y-auto p-5 space-y-4">
            {/* Color-Coded Workspace Tab Bar */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="inline-flex rounded-xl bg-white border border-[#DCE5F0] p-1 shadow-xs">
                {(
                  [
                    { id: "whatsapp", label: "WhatsApp Live", icon: MessageSquare, activeCls: "bg-[#075E54] text-white" },
                    { id: "map", label: "Map & What-If Lab", icon: MapPin, activeCls: "bg-[#0F4C81] text-white" },
                    { id: "docs", label: "Legal & Mirsal-2", icon: FileText, activeCls: "bg-[#4338CA] text-white" },
                    { id: "settlement", label: "P&L Settlement", icon: ShieldCheck, activeCls: "bg-[#059669] text-white" },
                  ] as const
                ).map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveTab(t.id)}
                      className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        active ? t.activeCls : "text-[#475569] hover:text-[#0F172A]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <span
                className={`rounded-full px-3 py-1 font-mono text-xs font-bold transition ${
                  plan.spoilage.safetyGrade === "GRADE_C"
                    ? "bg-[#FEE2E2] text-[#991B1B]"
                    : plan.spoilage.safetyGrade === "GRADE_B"
                      ? "bg-[#FEF3C7] text-[#92400E]"
                      : "bg-[#D1FAE5] text-[#065F46]"
                }`}
              >
                {plan.spoilage.safetyGrade} · {plan.spoilage.remainingUsefulLifeHours}h RUL
              </span>
            </div>

            {activeTab === "whatsapp" && (
              <WhatsAppNegotiationPane
                messages={whatsappThread}
                safetyGrade={plan.spoilage.safetyGrade}
                topBidUsd={plan.winningBid.bidUsd}
                onSendWhatsAppNegotiation={(txt) => sendMessage(txt)}
                isBusy={isBusy}
              />
            )}

            {activeTab === "map" && (
              <div className="space-y-4">
                <DubaiPortMap
                  container={plan.container}
                  activeGrade={plan.spoilage.safetyGrade}
                  rescueExecuted={dualApproved}
                  buyerName={plan.winningBid.buyerName}
                />

                {/* Real-Time Interactive "What-If" Spoilage & HACCP Stress-Test Lab */}
                <div className="rounded-xl bg-white border border-[#DCE5F0] p-5 shadow-xs space-y-4">
                  <ThermalChart
                    spec={plan.container.spec}
                    readings={plan.container.readings}
                  />

                  <div className="pt-3 border-t border-[#F1F5F9] grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-lg bg-[#F0F9FF] border border-[#BAE6FD] p-3">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-[#075985] flex items-center gap-1.5">
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                          Live Port Delay
                        </span>
                        <span className="font-mono font-bold text-[#0F4C81]">{liveDelay}h</span>
                      </div>
                      <input
                        type="range"
                        min={12}
                        max={160}
                        step={4}
                        value={liveDelay}
                        onChange={(e) => applyLiveWhatIf(Number(e.target.value), tempSpikeC)}
                        className="w-full"
                      />
                    </div>

                    <div className="rounded-lg bg-[#FFFBEB] border border-[#FDE68A] p-3">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-[#92400E] flex items-center gap-1.5">
                          <Flame className="h-3.5 w-3.5 text-[#D97706]" />
                          Inject Temp Spike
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
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "docs" && (
              <div className="space-y-4">
                <div className="rounded-xl bg-white border border-[#C7D2FE] p-5 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#312E81]">
                      Institute Cargo Clauses (A) — Sue &amp; Labor Notice
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => copyToClipboard("sue", plan.sueAndLaborNotice)}
                        className="flex items-center gap-1 rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#3730A3] px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        {copiedDoc === "sue" ? "Copied!" : "Copy"}
                      </button>
                      <button
                        onClick={() =>
                          downloadFile(
                            `${plan.runId}_Sue_and_Labor_Notice.txt`,
                            plan.sueAndLaborNotice
                          )
                        }
                        className="flex items-center gap-1.5 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download .txt
                      </button>
                    </div>
                  </div>
                  <pre className="whitespace-pre-wrap font-mono text-[11px] bg-[#EEF2FF]/50 border border-[#E0E7FF] rounded-lg p-4 text-[#1E1B4B] leading-relaxed">
                    {plan.sueAndLaborNotice}
                  </pre>
                </div>

                <div className="rounded-xl bg-white border border-[#FDE68A] p-5 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#78350F]">
                      Dubai Customs Mirsal-2 Consignee Amendment
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          copyToClipboard("mirsal", JSON.stringify(plan.mirsal2AmendmentPacket, null, 2))
                        }
                        className="flex items-center gap-1 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#92400E] px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        {copiedDoc === "mirsal" ? "Copied!" : "Copy"}
                      </button>
                      <button
                        onClick={() =>
                          downloadFile(
                            `${plan.runId}_Mirsal2_Amendment.json`,
                            JSON.stringify(plan.mirsal2AmendmentPacket, null, 2),
                            "application/json"
                          )
                        }
                        className="flex items-center gap-1.5 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download .json
                      </button>
                    </div>
                  </div>
                  <pre className="font-mono text-[11px] bg-[#FFFBEB]/60 border border-[#FEF3C7] rounded-lg p-4 text-[#451A03] overflow-x-auto">
                    {JSON.stringify(plan.mirsal2AmendmentPacket, null, 2)}
                  </pre>
                </div>
              </div>
            )}

            {activeTab === "settlement" && (
              <div className="rounded-2xl bg-gradient-to-br from-[#0B2545] via-[#0F355E] to-[#0D4F4B] text-white p-6 space-y-5 shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-sky-300">Financial Impact Summary</div>
                    <h3 className="text-lg font-bold mt-0.5">
                      {plan.container.containerNo} · {plan.winningBid.buyerName}
                    </h3>
                  </div>
                  <span className="rounded-full bg-emerald-400/20 border border-emerald-300/40 px-3 py-1 text-xs font-bold text-emerald-200">
                    {plan.financials.co2eSavedTons} t CO₂e Avoided
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 p-4">
                    <div className="text-xs text-rose-200">If Left to Spoil</div>
                    <div className="font-mono text-2xl font-bold text-rose-300 mt-1">
                      -${plan.financials.letSpoilTotalLossUsd.toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 p-4">
                    <div className="text-xs text-emerald-200">Rescued via CryoSalvage</div>
                    <div className="font-mono text-2xl font-bold text-emerald-300 mt-1">
                      +${plan.financials.salvageRecoveredUsd.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs border-t border-white/15 pt-4">
                  <div className="flex justify-between">
                    <span className="text-sky-100/80">Insurer Instant Claim Savings</span>
                    <span className="font-mono font-bold text-emerald-300">
                      ${plan.financials.insurerSavingsUsd.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sky-100/80">CryoSalvage 4.5% Success Fee</span>
                    <span className="font-mono text-white">
                      ${plan.financials.cryoSalvageFeeUsd.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sky-100/80">Cryptographic Audit Hash</span>
                    <span className="font-mono text-sky-200/70">{plan.auditHash.slice(0, 28)}...</span>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
