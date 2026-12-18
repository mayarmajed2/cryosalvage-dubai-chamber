"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Cpu,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import { WhatsAppMessage } from "@/lib/agentTypes";
import { SafetyGrade } from "@/lib/spoilageEngine";

interface Props {
  messages: WhatsAppMessage[];
  safetyGrade: SafetyGrade;
  topBidUsd: number;
  winningBuyerName?: string;
  rulHours: number;
  isConfirmedOffer: boolean;
  onSendWhatsAppNegotiation: (promptText: string) => void;
  isBusy: boolean;
}

export function WhatsAppNegotiationPane({
  messages,
  safetyGrade,
  topBidUsd,
  winningBuyerName,
  rulHours,
  isConfirmedOffer,
  onSendWhatsAppNegotiation,
  isBusy,
}: Props) {
  const [waInput, setWaInput] = useState("");
  const [showConversation, setShowConversation] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [hasNegotiated, setHasNegotiated] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(7184);
  const endRef = useRef<HTMLDivElement | null>(null);

  const firstId = messages[0]?.id ?? "";
  useEffect(() => {
    setHasNegotiated(false);
    setShowConversation(false);
    setShowManual(false);
  }, [firstId]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (showConversation) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages.length, showConversation]);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");

  const buyerMessages = messages.filter((m) => m.sender === "buyer");
  const topBuyer =
    winningBuyerName ??
    buyerMessages[buyerMessages.length - 1]?.buyerName ??
    "Al Aweer Verified Buyer";

  const targetPrice = Math.round(topBidUsd * 1.07);
  const isBlocked = safetyGrade === "GRADE_C";

  function handleAutonomousNegotiate() {
    if (isBusy || isConfirmedOffer || isBlocked) return;
    setHasNegotiated(true);
    onSendWhatsAppNegotiation(
      `Counter-offer the top buyer for $${targetPrice.toLocaleString()}`
    );
  }

  function handleManualSend() {
    const trimmed = waInput.trim();
    if (!trimmed || isBusy || isConfirmedOffer) return;
    setWaInput("");
    setHasNegotiated(true);
    onSendWhatsAppNegotiation(`Counter-offer on WhatsApp: ${trimmed}`);
  }

  // Lifecycle-synchronized status label
  const statusBadge = isConfirmedOffer
    ? { label: "Closed · Rescue Dispatched", cls: "bg-[#119C76]/16 text-[#62D5B0] border-[#B5E0CF]" }
    : isBlocked
      ? { label: "Blocked · Bio-Recovery Only", cls: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]" }
      : isBusy
        ? { label: "Agent Negotiating...", cls: "bg-[#ECFEFF] text-[#0891B2] border-[#A5F3FC]" }
        : hasNegotiated
          ? { label: "Offer Improved · Awaiting Approval", cls: "bg-[#2563EB]/16 text-[#2563EB] border-[#BFDBFE]" }
          : { label: "Conditional · Ready to Negotiate", cls: "bg-[#E5A32B]/18 text-[#FCD385] border-[#FDE68A]" };

  return (
    <div className="flex flex-col h-full gap-3.5 overflow-y-auto pr-0.5">
      {/* ELEMENT 1: CURRENT NEGOTIATION STATUS */}
      <div className="flex items-center justify-between gap-2">
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${statusBadge.cls}`}>
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isConfirmedOffer ? "bg-[#119C76]" : isBlocked ? "bg-[#EF4444]" : "bg-[#08B4CB] animate-pulse"
            }`}
          />
          {statusBadge.label}
        </span>
        <span className="font-mono text-[10px] text-[#94B2D1] flex items-center gap-1">
          <Clock className="h-3 w-3 text-[#2563EB]" />
          {hrs}h {mins}m · SIM
        </span>
      </div>

      {/* CLOSED FINAL SETTLEMENT STATE (When Rescue is Dispatched) */}
      {isConfirmedOffer ? (
        <div className="rounded-2xl bg-[#081525] text-white p-5 space-y-3 shadow-md">
          <div className="flex items-center gap-2 text-[#5CC9A4] font-mono text-[10px] font-bold uppercase tracking-wider">
            <CheckCircle2 className="h-4 w-4" />
            Final Settlement Closed (Simulated)
          </div>
          <div className="font-mono text-3xl font-extrabold text-white">
            ${topBidUsd.toLocaleString()}
          </div>
          <div className="text-xs text-[#DFE9F1]">
            Confirmed buyer: <strong className="text-white">{topBuyer}</strong>
          </div>
          <div className="pt-2 border-t border-white/15 font-mono text-[10px] text-[#93C5FD]">
            All safety prerequisites &amp; dual-key approvals satisfied · Negotiation locked.
          </div>
        </div>
      ) : (
        <>
          {/* ELEMENT 2: BEST CURRENT ELIGIBLE OFFER */}
          <div className="rounded-2xl bg-[#0C1E35] border border-[#C5DDFA] p-4 space-y-2.5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#94B2D1]">
                Best Eligible Offer
              </span>
              <span className="rounded bg-[#E5A32B]/18 border border-[#FDE68A] px-2 py-0.5 font-mono text-[9px] font-bold text-[#FCD385]">
                CONDITIONAL · UNCONFIRMED
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-3xl font-extrabold text-[#F4F7FA]">
                ${topBidUsd.toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-[#2563EB] truncate max-w-[175px]">
                {topBuyer}
              </span>
            </div>

            <div className="rounded-lg bg-[#081525]/75 border border-white/10 px-3 py-2 text-[11px] text-[#3B5575] flex items-start gap-2">
              {isBlocked ? (
                <ShieldAlert className="h-3.5 w-3.5 text-[#EF4444] shrink-0 mt-0.5" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5 text-[#08B4CB] shrink-0 mt-0.5" />
              )}
              <span>
                {isBlocked
                  ? "Human food blocked. Bio-recovery diversion subject to quarantine seal."
                  : "Conditions: Gate-4 pickup < 2h, municipal inspection & dual-key approval."}
              </span>
            </div>
          </div>

          {/* ELEMENT 3: AI-RECOMMENDED STRATEGY & TARGET PRICE */}
          {!isBlocked && (
            <div className="rounded-2xl bg-gradient-to-br from-[#EFF6FF] to-[#ECFEFF] border border-[#BFDBFE] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-[#2563EB]">
                  <Cpu className="h-3.5 w-3.5 text-[#08B4CB]" />
                  AI STRATEGY (SIMULATED)
                </span>
                <span className="font-mono text-sm font-extrabold text-[#119C76]">
                  Target ${targetPrice.toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-[#DFE9F1] leading-snug">
                {rulHours}h remaining window and competing Al Aweer interest support an autonomous +7% counter-offer.
              </p>
            </div>
          )}

          {/* ELEMENT 4: ONE CLEAR PRIMARY NEXT ACTION */}
          {!isBlocked && (
            <div>
              {!hasNegotiated ? (
                <button
                  onClick={handleAutonomousNegotiate}
                  disabled={isBusy}
                  className="w-full rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 py-3 px-4 text-xs font-bold text-white shadow-sm transition cursor-pointer"
                >
                  {isBusy
                    ? "Agent Negotiating..."
                    : `Authorize AI to Negotiate ($${targetPrice.toLocaleString()})`}
                </button>
              ) : (
                <div className="rounded-xl bg-[#119C76]/16 border border-[#B5E0CF] px-4 py-3 text-xs font-semibold text-[#065F46] text-center">
                  Offer improved to ${topBidUsd.toLocaleString()} — Complete Dual-Key Approval below to confirm.
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* EXPANDABLE ADVANCED SECTION 1: FULL BILINGUAL CONVERSATION */}
      <div className="rounded-xl border border-white/15 bg-[#0C1E35] overflow-hidden">
        <button
          onClick={() => setShowConversation((v) => !v)}
          className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-[#F4F7FA] hover:bg-[#081525]/72 transition cursor-pointer"
        >
          <span>Bilingual Conversation ({messages.length})</span>
          {showConversation ? (
            <ChevronDown className="h-4 w-4 text-[#94B2D1]" />
          ) : (
            <ChevronRight className="h-4 w-4 text-[#94B2D1]" />
          )}
        </button>

        {showConversation && (
          <div className="border-t border-white/12 bg-[#081525]/72 p-3 space-y-2 max-h-60 overflow-y-auto">
            {messages.map((m) => {
              const isAgent = m.sender === "agent";
              const isRtl = m.lang === "AR";
              return (
                <div key={m.id} className={`flex ${isAgent ? "justify-end" : "justify-start"}`}>
                  <div
                    dir={isRtl ? "rtl" : "ltr"}
                    className={`max-w-[90%] rounded-xl px-3 py-2 text-[11.5px] leading-relaxed border ${
                      isAgent
                        ? "bg-white/12 border-[#93C5FD] text-[#F4F7FA]"
                        : "bg-[#0C1E35] border-white/12 text-[#F4F7FA]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-0.5 font-mono text-[9px]">
                      <span className="font-bold text-[#2563EB]">
                        {isAgent ? "CryoSalvage AI" : m.buyerName}
                      </span>
                      <span className="text-[#64748B] flex items-center gap-0.5">
                        {m.time}
                        {isAgent && <CheckCheck className="h-3 w-3 text-[#08B4CB]" />}
                      </span>
                    </div>
                    <div className="whitespace-pre-line text-[#DFE9F1]">{m.text}</div>
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* EXPANDABLE ADVANCED SECTION 2: MANUAL COUNTER-OFFER OVERRIDE */}
      {!isConfirmedOffer && !isBlocked && (
        <div className="rounded-xl border border-white/15 bg-[#0C1E35] overflow-hidden">
          <button
            onClick={() => setShowManual((v) => !v)}
            className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-[#B0C5DF] hover:bg-[#081525]/72 transition cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Sliders className="h-3.5 w-3.5" />
              Manual Override &amp; Custom Counter
            </span>
            {showManual ? (
              <ChevronDown className="h-4 w-4 text-[#94B2D1]" />
            ) : (
              <ChevronRight className="h-4 w-4 text-[#94B2D1]" />
            )}
          </button>

          {showManual && (
            <div className="border-t border-white/12 p-3 space-y-2.5 bg-[#081525]/72">
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setHasNegotiated(true);
                    onSendWhatsAppNegotiation(
                      `Counter-offer the top buyer for $${Math.round(topBidUsd * 1.05).toLocaleString()}`
                    );
                  }}
                  disabled={isBusy}
                  className="flex-1 rounded-lg bg-[#0C1E35] hover:bg-white/12 border border-white/12 py-1.5 font-mono text-[10px] font-bold text-[#F4F7FA] cursor-pointer"
                >
                  +5% (${Math.round(topBidUsd * 1.05).toLocaleString()})
                </button>
                <button
                  onClick={() => {
                    setHasNegotiated(true);
                    onSendWhatsAppNegotiation(
                      `Counter-offer the top buyer for $${Math.round(topBidUsd * 1.1).toLocaleString()}`
                    );
                  }}
                  disabled={isBusy}
                  className="flex-1 rounded-lg bg-[#0C1E35] hover:bg-white/12 border border-white/12 py-1.5 font-mono text-[10px] font-bold text-[#F4F7FA] cursor-pointer"
                >
                  +10% (${Math.round(topBidUsd * 1.1).toLocaleString()})
                </button>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={waInput}
                  onChange={(e) => setWaInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleManualSend();
                    }
                  }}
                  placeholder="Custom offer (e.g. $118,000)..."
                  className="flex-1 rounded-lg bg-[#0C1E35] border border-white/12 px-3 py-1.5 text-xs text-[#F4F7FA] focus:outline-none focus:border-[#2563EB]"
                />
                <button
                  onClick={handleManualSend}
                  disabled={!waInput.trim() || isBusy}
                  className="h-8 w-8 rounded-lg bg-[#2563EB] disabled:opacity-35 flex items-center justify-center text-white cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
