"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import {
  Anchor,
  ArrowUpRight,
  Check,
  Clock,
  Download,
  FileText,
  Gavel,
  History,
  LayoutGrid,
  Leaf,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { JEBEL_ALI_CONTAINERS, ContainerScenario } from "@/lib/mockContainers";
import { RescuePlan } from "@/lib/agentOrchestrator";
import { ThermalChart } from "./ThermalChart";

const DubaiPortMap = dynamic(() => import("./DubaiPortMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[270px] rounded-xl border border-[#E2E8F0] bg-[#E8EEF4] flex items-center justify-center text-xs text-[#64748B]">
      Loading Jebel Ali — Al Aweer satellite map...
    </div>
  ),
});

type NavSection = "overview" | "bids" | "documents" | "audit";

function downloadFile(filename: string, content: string, mime = "text/plain") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export function CryoSalvageDashboard() {
  const [nav, setNav] = useState<NavSection>("overview");
  const [selectedId, setSelectedId] = useState<string>(JEBEL_ALI_CONTAINERS[0].id);
  const selectedContainer: ContainerScenario =
    JEBEL_ALI_CONTAINERS.find((c) => c.id === selectedId) ?? JEBEL_ALI_CONTAINERS[0];

  const [delayHours, setDelayHours] = useState<number>(selectedContainer.delayHours);
  const [customCsv, setCustomCsv] = useState<string>("");
  const [csvFileName, setCsvFileName] = useState<string>("");

  const [isLoading, setIsLoading] = useState(false);
  const [plan, setPlan] = useState<RescuePlan | null>(null);

  const [ownerApproved, setOwnerApproved] = useState(false);
  const [insurerApproved, setInsurerApproved] = useState(false);
  const [executedAt, setExecutedAt] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function fetchPlan(cid: string, delay: number, csv?: string) {
    setIsLoading(true);
    try {
      const res = await fetch("/api/rescue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          containerId: cid,
          delayHours: delay,
          customCsv: csv || undefined,
        }),
      });
      const data: RescuePlan = await res.json();
      setPlan(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    setDelayHours(selectedContainer.delayHours);
    setCustomCsv("");
    setCsvFileName("");
    setOwnerApproved(false);
    setInsurerApproved(false);
    setExecutedAt(null);
    fetchPlan(selectedContainer.id, selectedContainer.delayHours);
  }, [selectedId, selectedContainer.id, selectedContainer.delayHours]);

  useEffect(() => {
    if (ownerApproved && insurerApproved && !executedAt) {
      setExecutedAt(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
      );
    }
  }, [ownerApproved, insurerApproved, executedAt]);

  function handleCsvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      setCustomCsv(text);
      fetchPlan(selectedId, delayHours, text);
    };
    reader.readAsText(file);
  }

  function handleRecalculate() {
    setOwnerApproved(false);
    setInsurerApproved(false);
    setExecutedAt(null);
    fetchPlan(selectedId, delayHours, customCsv);
  }

  const dualApproved = ownerApproved && insurerApproved;
  const grade = plan?.spoilage.safetyGrade;
  const recoveryPct = plan
    ? Math.round((plan.financials.salvageRecoveredUsd / selectedContainer.spec.cargoValueUsd) * 100)
    : 0;
  const retailCutoffPct = Math.min(
    100,
    Math.round(
      (selectedContainer.spec.retailMinRemainingHours /
        selectedContainer.spec.baselineShelfLifeHours) *
        100
    )
  );

  return (
    <div className="min-h-screen flex bg-[#F3F5F8] text-[#0F172A]">
      {/* Refined Dark Maritime Sidebar (Mercury / Ramp aesthetic) */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col bg-[#0B1320] text-slate-300 border-r border-slate-800">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-white/10">
          <div className="h-8 w-8 rounded-lg bg-[#1D63B8] flex items-center justify-center shadow-sm">
            <Anchor className="h-4 w-4 text-white" />
          </div>
          <div>
            <div className="text-[15px] font-bold tracking-tight text-white">CryoSalvage</div>
            <div className="text-[11px] text-slate-400">AEJEA Cold-Chain Desk</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 text-[13px]">
          {(
            [
              { id: "overview", label: "Operations Desk", icon: LayoutGrid },
              { id: "bids", label: "Al Aweer Auction", icon: Gavel, count: plan?.bids.length },
              { id: "documents", label: "Claims & Mirsal-2", icon: FileText },
              { id: "audit", label: "Audit Trail", icon: History },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = nav === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setNav(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-medium transition cursor-pointer ${
                  active
                    ? "bg-white/10 text-white"
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {"count" in item && item.count !== undefined && (
                  <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-slate-200">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 m-3 rounded-xl bg-white/5 border border-white/10 space-y-2 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Port Telemetry</span>
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Jebel Ali Live
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Safety Engine</span>
            <span className="font-mono text-slate-200">DM-HACCP v26</span>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean White Topbar */}
        <header className="h-16 bg-white border-b border-[#E2E8F0] px-6 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h1 className="text-base font-bold text-[#0F172A] truncate">
                {selectedContainer.containerNo}
              </h1>
              <span className="hidden sm:inline-block rounded-md bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11px] font-medium text-[#475569]">
                {selectedContainer.vesselName}
              </span>
            </div>
            <p className="text-xs text-[#64748B] truncate">
              {selectedContainer.spec.commodity} · {selectedContainer.originPort} → {selectedContainer.terminal}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.txt"
              onChange={handleCsvUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#334155] shadow-xs transition cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-[#64748B]" />
              {csvFileName ? csvFileName : "Import CSV"}
            </button>
            <button
              onClick={handleRecalculate}
              disabled={isLoading}
              className="flex items-center gap-1.5 rounded-lg bg-[#0F4C81] hover:bg-[#0B3A63] disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
              Run Triage
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-6xl w-full mx-auto space-y-6">
          {/* Tactile Container Selector Strip */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {JEBEL_ALI_CONTAINERS.map((c) => {
              const active = c.id === selectedId;
              const pill =
                c.id === "jebel-ali-salmon"
                  ? { label: "Grade C · Blocked", cls: "bg-[#FEF2F2] text-[#B91C1C]" }
                  : c.id === "jebel-ali-citrus"
                    ? { label: "Grade B · Processing", cls: "bg-[#FFFBEB] text-[#B45309]" }
                    : { label: "Grade A · Wholesale", cls: "bg-[#ECFDF5] text-[#047857]" };

              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className={`text-left rounded-xl p-4 transition cursor-pointer border ${
                    active
                      ? "bg-white border-[#0F4C81] ring-2 ring-[#0F4C81]/15 shadow-sm"
                      : "bg-white/80 border-[#E2E8F0] hover:bg-white hover:border-[#CBD5E1]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#0F172A]">
                      {c.containerNo}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${pill.cls}`}>
                      {pill.label}
                    </span>
                  </div>
                  <div className="text-[13px] font-semibold text-[#1E293B] mt-2 line-clamp-1">
                    {c.spec.commodity}
                  </div>
                  <div className="mt-2.5 pt-2.5 border-t border-[#F1F5F9] flex items-center justify-between text-xs text-[#64748B]">
                    <span>{c.terminal} · {c.id === selectedId ? delayHours : c.delayHours}h hold</span>
                    <span className="font-mono font-bold text-[#0F172A]">
                      ${c.spec.cargoValueUsd.toLocaleString()}
                    </span>
                  </div>
                </button>
              );
            })}
          </section>

          {/* Visual KPI Strip with Real Progress Gauges */}
          {plan && (
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Gauge 1: Shelf-Life vs Retail Cutoff */}
              <div className="rounded-xl bg-white border border-[#E2E8F0] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <span className="font-medium">Remaining Shelf Life</span>
                  <Clock className="h-4 w-4 text-[#94A3B8]" />
                </div>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-[#0F172A]">
                    {plan.spoilage.remainingUsefulLifeHours}h
                  </span>
                  <span className="text-xs text-[#64748B]">
                    / {selectedContainer.spec.baselineShelfLifeHours}h baseline
                  </span>
                </div>
                <div className="relative mt-3 h-2 w-full rounded-full bg-[#F1F5F9] overflow-visible">
                  <div
                    className={`h-full rounded-full transition-all ${
                      grade === "GRADE_C"
                        ? "bg-[#DC2626]"
                        : grade === "GRADE_B"
                          ? "bg-[#D97706]"
                          : "bg-[#059669]"
                    }`}
                    style={{ width: `${plan.spoilage.shelfLifePctRemaining}%` }}
                  />
                  <div
                    title={`Retail minimum (${selectedContainer.spec.retailMinRemainingHours}h)`}
                    className="absolute -top-1 h-4 w-0.5 bg-[#0F172A]"
                    style={{ left: `${retailCutoffPct}%` }}
                  />
                </div>
                <div className="mt-1.5 text-[11px] text-[#64748B]">
                  Marker = Tier-1 retail cutoff ({selectedContainer.spec.retailMinRemainingHours}h)
                </div>
              </div>

              {/* Gauge 2: Salvage Recovery */}
              <div className="rounded-xl bg-white border border-[#E2E8F0] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <span className="font-medium">Top Binding Recovery</span>
                  <ArrowUpRight className="h-4 w-4 text-[#059669]" />
                </div>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-[#059669]">
                    ${plan.financials.salvageRecoveredUsd.toLocaleString()}
                  </span>
                  <span className="text-xs font-semibold text-[#047857]">{recoveryPct}%</span>
                </div>
                <div className="mt-3 h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#059669] transition-all"
                    style={{ width: `${Math.min(100, recoveryPct)}%` }}
                  />
                </div>
                <div className="mt-1.5 text-[11px] text-[#64748B] truncate">
                  {plan.winningBid.buyerName}
                </div>
              </div>

              {/* Gauge 3: Climate & Insurer Impact */}
              <div className="rounded-xl bg-white border border-[#E2E8F0] p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <span className="font-medium">Insurer Claim Reduction</span>
                  <Leaf className="h-4 w-4 text-[#059669]" />
                </div>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-[#0F4C81]">
                    ${plan.financials.insurerSavingsUsd.toLocaleString()}
                  </span>
                  <span className="text-xs text-[#64748B]">saved</span>
                </div>
                <div className="mt-3 flex items-center justify-between rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] px-2.5 py-1.5 text-[11px] font-medium text-[#166534]">
                  <span>Methane waste avoided</span>
                  <span className="font-mono font-bold">{plan.financials.co2eSavedTons} t CO₂e</span>
                </div>
              </div>
            </section>
          )}

          {/* Main 12-Col Split Workbench */}
          {plan && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* LEFT 7 COLS: Real Map + Telemetry + Bids / Docs / Log */}
              <div className="lg:col-span-7 space-y-5">
                {/* HACCP Compliance Callout */}
                <div
                  className={`rounded-xl border px-4 py-3.5 flex items-start gap-3 ${
                    grade === "GRADE_C"
                      ? "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
                      : grade === "GRADE_B"
                        ? "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]"
                        : "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
                  }`}
                >
                  {grade === "GRADE_C" ? (
                    <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5 text-[#DC2626]" />
                  ) : (
                    <ShieldCheck className="h-5 w-5 shrink-0 mt-0.5 text-[#059669]" />
                  )}
                  <div className="text-xs space-y-0.5">
                    <div className="font-bold text-[13px]">{plan.spoilage.safetyLabel}</div>
                    <div className="opacity-90">
                      Allowed channels: <strong>{plan.spoilage.allowedBuyerChannels.join(" · ")}</strong>
                    </div>
                  </div>
                </div>

                {/* Real Interactive Dubai Satellite/Street Map */}
                {nav === "overview" && (
                  <DubaiPortMap
                    container={selectedContainer}
                    activeGrade={grade}
                    rescueExecuted={dualApproved}
                    buyerName={plan.winningBid.buyerName}
                  />
                )}

                {/* Thermal Telemetry + Delay Slider */}
                {(nav === "overview" || nav === "bids") && (
                  <div className="rounded-xl bg-white border border-[#E2E8F0] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
                    <ThermalChart spec={selectedContainer.spec} readings={selectedContainer.readings} />

                    <div className="pt-3.5 border-t border-[#F1F5F9] flex flex-col sm:flex-row sm:items-center gap-3">
                      <div className="flex-1">
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-medium text-[#334155]">Port / Customs Hold Duration</span>
                          <span className="font-mono font-bold text-[#0F4C81]">{delayHours} hrs</span>
                        </div>
                        <input
                          type="range"
                          min={12}
                          max={140}
                          step={6}
                          value={delayHours}
                          onChange={(e) => setDelayHours(Number(e.target.value))}
                          onMouseUp={handleRecalculate}
                          onTouchEnd={handleRecalculate}
                          className="w-full"
                        />
                      </div>
                      <button
                        onClick={handleRecalculate}
                        className="shrink-0 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-[#F1F5F9] px-3.5 py-2 text-xs font-semibold text-[#0F172A] cursor-pointer"
                      >
                        Recalculate
                      </button>
                    </div>
                  </div>
                )}

                {/* Al Aweer Distress Bids Cards */}
                {(nav === "overview" || nav === "bids") && (
                  <div className="rounded-xl bg-white border border-[#E2E8F0] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-[#0F172A]">
                          Port-Radius Distress Auction
                        </h3>
                        <p className="text-xs text-[#64748B]">
                          Binding local offers within 50 km of Jebel Ali Port
                        </p>
                      </div>
                      <span className="rounded-full bg-[#F1F5F9] px-2.5 py-1 font-mono text-xs font-semibold text-[#334155]">
                        {plan.bids.length} bids
                      </span>
                    </div>

                    <div className="space-y-3">
                      {plan.bids.map((bid) => (
                        <div
                          key={bid.id}
                          className={`rounded-xl border p-4 transition ${
                            bid.isWinner
                              ? "border-[#059669]/50 bg-[#F0FDF4]/60"
                              : "border-[#E2E8F0] bg-[#F8FAFC]/60"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0">
                              <div
                                className={`h-9 w-9 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold ${
                                  bid.isWinner
                                    ? "bg-[#059669] text-white"
                                    : "bg-[#E2E8F0] text-[#334155]"
                                }`}
                              >
                                {getInitials(bid.buyerName)}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-[13px] font-bold text-[#0F172A]">
                                    {bid.buyerName}
                                  </span>
                                  {bid.isWinner && (
                                    <span className="rounded-md bg-[#059669] px-1.5 py-0.5 text-[10px] font-bold text-white">
                                      TOP OFFER
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] text-[#64748B] mt-0.5">
                                  {bid.location} · {bid.distanceKm} km · Pickup {bid.pickupEtaHours}h · {bid.channel}
                                </div>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-mono text-base font-bold text-[#0F172A]">
                                ${bid.bidUsd.toLocaleString()}
                              </div>
                              <div className="text-[11px] font-medium text-[#059669]">
                                {Math.round((bid.bidUsd / selectedContainer.spec.cargoValueUsd) * 100)}% recovery
                              </div>
                            </div>
                          </div>
                          <div className="mt-2.5 ml-12 rounded-lg bg-white border border-[#E2E8F0] px-3 py-2 text-xs text-[#334155]">
                            &ldquo;{bid.messageSnippet}&rdquo;
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Claims & Customs Documents Tab */}
                {nav === "documents" && (
                  <div className="rounded-xl bg-white border border-[#E2E8F0] p-5 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#0F172A]">
                        Sue &amp; Labor Loss Mitigation Notice (Clause 16)
                      </h3>
                      <button
                        onClick={() =>
                          downloadFile(`${plan.runId}_Sue_and_Labor_Notice.txt`, plan.sueAndLaborNotice)
                        }
                        className="text-xs font-semibold text-[#0F4C81] hover:underline cursor-pointer"
                      >
                        Download .txt
                      </button>
                    </div>
                    <pre className="whitespace-pre-wrap font-mono text-[11px] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 text-[#334155] leading-relaxed overflow-x-auto">
                      {plan.sueAndLaborNotice}
                    </pre>

                    <div className="pt-2 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#0F172A]">
                        Dubai Customs Mirsal-2 Consignee Amendment
                      </h3>
                      <button
                        onClick={() =>
                          downloadFile(
                            `${plan.runId}_Mirsal2_Amendment.json`,
                            JSON.stringify(plan.mirsal2AmendmentPacket, null, 2),
                            "application/json"
                          )
                        }
                        className="text-xs font-semibold text-[#0F4C81] hover:underline cursor-pointer"
                      >
                        Download .json
                      </button>
                    </div>
                    <pre className="font-mono text-[11px] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 text-[#334155] overflow-x-auto">
                      {JSON.stringify(plan.mirsal2AmendmentPacket, null, 2)}
                    </pre>
                  </div>
                )}

                {/* Audit Trail */}
                {nav === "audit" && (
                  <div className="rounded-xl bg-white border border-[#E2E8F0] p-5 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#0F172A]">Execution Audit Trail</h3>
                      <span className="font-mono text-xs text-[#64748B]">{plan.runId}</span>
                    </div>
                    <div className="divide-y divide-[#F1F5F9]">
                      {plan.trace.map((step, i) => (
                        <div key={step.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                          <div className="space-y-0.5">
                            <div className="font-semibold text-[#0F172A]">
                              {i + 1}. {step.agentName}
                            </div>
                            <div className="text-[#475569]">{step.summary}</div>
                            <div className="font-mono text-[11px] text-[#94A3B8]">{step.toolUsed}</div>
                          </div>
                          <span className="font-mono text-[11px] text-[#64748B] shrink-0">
                            {step.durationMs}ms
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT 5 COLS: High-Contrast Dark Maritime Settlement Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl bg-[#0B1320] text-white p-6 shadow-xl border border-slate-800 sticky top-6 space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-400">
                        <Lock className="h-3.5 w-3.5" />
                        Dual-Key Settlement Desk
                      </div>
                      <h3 className="text-lg font-bold text-white mt-1">
                        Rescue Authorization
                      </h3>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        dualApproved
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                          : "bg-white/10 text-slate-300 border border-white/15"
                      }`}
                    >
                      {dualApproved ? `Settled · ${executedAt}` : "Awaiting 2 Keys"}
                    </span>
                  </div>

                  {/* Visual P&L Comparison Boxes */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                      <div className="text-[11px] text-slate-400">If Left to Spoil</div>
                      <div className="font-mono text-xl font-bold text-rose-400 mt-1">
                        -${plan.financials.letSpoilTotalLossUsd.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        Write-off + disposal
                      </div>
                    </div>

                    <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5">
                      <div className="text-[11px] text-emerald-300">With CryoSalvage</div>
                      <div className="font-mono text-xl font-bold text-emerald-400 mt-1">
                        +${plan.financials.salvageRecoveredUsd.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-emerald-200/80 mt-1">
                        Recovered locally
                      </div>
                    </div>
                  </div>

                  {/* Compact Ledger */}
                  <div className="space-y-2 text-xs border-y border-white/10 py-3.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Winning Buyer</span>
                      <span className="font-medium text-white text-right truncate max-w-[190px]">
                        {plan.winningBid.buyerName}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Insurer Net Claim Drops To</span>
                      <span className="font-mono font-semibold text-white">
                        ${plan.financials.netInsurerClaimWithRescueUsd.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Platform Success Fee (4.5%)</span>
                      <span className="font-mono text-slate-300">
                        ${plan.financials.cryoSalvageFeeUsd.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Carbon / Waste Saved</span>
                      <span className="font-mono text-emerald-400 font-semibold">
                        {plan.financials.co2eSavedTons} t CO₂e
                      </span>
                    </div>
                  </div>

                  {/* Dual-Key Sign-Off Buttons */}
                  <div className="space-y-2.5">
                    <button
                      onClick={() => setOwnerApproved(true)}
                      disabled={ownerApproved}
                      className={`w-full flex items-center justify-between rounded-xl px-4 py-3 text-xs font-bold transition cursor-pointer ${
                        ownerApproved
                          ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-300"
                          : "bg-white hover:bg-slate-100 text-[#0B1320]"
                      }`}
                    >
                      <span className="truncate pr-2">
                        Key 1 · {selectedContainer.cargoOwnerName.split(" ").slice(0, 3).join(" ")}
                      </span>
                      {ownerApproved ? <Check className="h-4 w-4 shrink-0" /> : <span>Sign &amp; Approve</span>}
                    </button>

                    <button
                      onClick={() => setInsurerApproved(true)}
                      disabled={insurerApproved}
                      className={`w-full flex items-center justify-between rounded-xl px-4 py-3 text-xs font-bold transition cursor-pointer ${
                        insurerApproved
                          ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-300"
                          : "bg-[#1D63B8] hover:bg-[#18549D] text-white"
                      }`}
                    >
                      <span className="truncate pr-2">
                        Key 2 · {selectedContainer.insurerName.split(" ").slice(0, 3).join(" ")}
                      </span>
                      {insurerApproved ? <Check className="h-4 w-4 shrink-0" /> : <span>Sign &amp; Approve</span>}
                    </button>
                  </div>

                  {/* Filing Packet Downloads */}
                  <div className="pt-1 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() =>
                          downloadFile(`${plan.runId}_Sue_and_Labor_Notice.txt`, plan.sueAndLaborNotice)
                        }
                        className="flex items-center justify-center gap-1.5 rounded-lg bg-white/8 hover:bg-white/15 border border-white/10 px-3 py-2 text-xs font-medium text-slate-200 transition cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5 text-sky-400" />
                        Sue &amp; Labor
                      </button>
                      <button
                        onClick={() =>
                          downloadFile(
                            `${plan.runId}_Mirsal2_Amendment.json`,
                            JSON.stringify(plan.mirsal2AmendmentPacket, null, 2),
                            "application/json"
                          )
                        }
                        className="flex items-center justify-center gap-1.5 rounded-lg bg-white/8 hover:bg-white/15 border border-white/10 px-3 py-2 text-xs font-medium text-slate-200 transition cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5 text-emerald-400" />
                        Mirsal-2 JSON
                      </button>
                    </div>
                    <div className="font-mono text-[10px] text-slate-500 truncate text-center pt-1">
                      Audit Hash: {plan.auditHash}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
