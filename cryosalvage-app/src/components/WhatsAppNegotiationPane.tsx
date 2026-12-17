"use client";

import React, { useState, useEffect, useRef } from "react";
import { CheckCheck, Clock, Send, ShieldAlert } from "lucide-react";
import { WhatsAppMessage } from "@/app/api/agent/route";
import { SafetyGrade } from "@/lib/spoilageEngine";

interface Props {
  messages: WhatsAppMessage[];
  safetyGrade: SafetyGrade;
  topBidUsd: number;
  onSendWhatsAppNegotiation: (promptText: string) => void;
  isBusy: boolean;
}

export function WhatsAppNegotiationPane({
  messages,
  safetyGrade,
  topBidUsd,
  onSendWhatsAppNegotiation,
  isBusy,
}: Props) {
  const [waInput, setWaInput] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(7184); // 01:59:44 live auction countdown
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isBusy]);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  function handleCustomSend() {
    const trimmed = waInput.trim();
    if (!trimmed || isBusy) return;
    setWaInput("");
    onSendWhatsAppNegotiation(`Counter-offer on WhatsApp: ${trimmed}`);
  }

  return (
    <div className="flex flex-col h-full rounded-xl border border-[#CBD5E1] overflow-hidden bg-[#EFEAE2] shadow-sm">
      {/* Authentic WhatsApp Business Header + Live Countdown */}
      <div className="bg-[#075E54] text-white px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 shrink-0 rounded-full bg-white/15 flex items-center justify-center font-bold text-xs">
            CS
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold leading-tight truncate">
              CryoSalvage · Al Aweer &amp; DIP Buyer Desk
            </div>
            <div className="text-[11px] text-emerald-100/90 truncate">
              {isBusy ? "Buyer is typing..." : `Top Binding Bid: $${topBidUsd.toLocaleString()} · Live Negotiation`}
            </div>
          </div>
        </div>
        <div className="shrink-0 flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-200">
          <Clock className="h-3 w-3 text-amber-300" />
          {hrs}:{mins}:{secs}
        </div>
      </div>

      {/* Chat Stream */}
      <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[380px] min-h-[280px]">
        {safetyGrade === "GRADE_C" && (
          <div className="mx-auto max-w-md rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 text-[11px] text-[#991B1B] flex items-center gap-2 shadow-xs">
            <ShieldAlert className="h-4 w-4 shrink-0 text-[#DC2626]" />
            <span>
              <strong>DM HACCP Hard Block:</strong> Human food buyers excluded. Biofuel/compost channel only.
            </span>
          </div>
        )}

        {messages.map((m) => {
          const isAgent = m.sender === "agent";
          const isRtl = m.lang === "AR";
          return (
            <div
              key={m.id}
              className={`flex ${isAgent ? "justify-end" : "justify-start"}`}
            >
              <div
                dir={isRtl ? "rtl" : "ltr"}
                className={`max-w-[85%] rounded-xl px-3.5 py-2.5 shadow-xs text-[12.5px] leading-relaxed ${
                  isAgent
                    ? "bg-[#D9FDD3] text-[#111B21] rounded-tr-none"
                    : "bg-white text-[#111B21] rounded-tl-none"
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-1">
                  <span
                    className={`text-[11px] font-bold ${
                      isAgent ? "text-[#075E54]" : "text-[#0F4C81]"
                    }`}
                  >
                    {isAgent ? "CryoSalvage Agent" : m.buyerName}
                  </span>
                  {m.bidAmountUsd && (
                    <span className="rounded bg-[#059669]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#047857]">
                      ${m.bidAmountUsd.toLocaleString()}
                    </span>
                  )}
                </div>
                <div className="whitespace-pre-line">{m.text}</div>
                <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#667781]">
                  <span>{m.time}</span>
                  {isAgent && <CheckCheck className="h-3.5 w-3.5 text-[#53BDEB]" />}
                </div>
              </div>
            </div>
          );
        })}

        {isBusy && (
          <div className="flex justify-start">
            <div className="rounded-xl rounded-tl-none bg-white px-4 py-2.5 shadow-xs flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#075E54] animate-bounce" />
              <span className="h-2 w-2 rounded-full bg-[#075E54] animate-bounce [animation-delay:120ms]" />
              <span className="h-2 w-2 rounded-full bg-[#075E54] animate-bounce [animation-delay:240ms]" />
              <span className="ml-1 text-[11px] text-[#54656F]">Negotiating live with Al Aweer desk...</span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Interactive Negotiation Controls + Direct WhatsApp Input */}
      {safetyGrade !== "GRADE_C" && (
        <div className="bg-[#F0F2F5] border-t border-[#D1D7DB] p-3 space-y-2.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() =>
                onSendWhatsAppNegotiation(
                  `Counter-offer the top buyer for $${Math.round(topBidUsd * 1.05).toLocaleString()}`
                )
              }
              disabled={isBusy}
              className="rounded-full bg-white hover:bg-[#DCF8C6] border border-[#CBD5E1] px-3 py-1 text-[11px] font-semibold text-[#075E54] transition cursor-pointer"
            >
              Push +5% (${Math.round(topBidUsd * 1.05).toLocaleString()})
            </button>
            <button
              onClick={() =>
                onSendWhatsAppNegotiation(
                  `Counter-offer the top buyer for $${Math.round(topBidUsd * 1.1).toLocaleString()}`
                )
              }
              disabled={isBusy}
              className="rounded-full bg-white hover:bg-[#DCF8C6] border border-[#CBD5E1] px-3 py-1 text-[11px] font-semibold text-[#075E54] transition cursor-pointer"
            >
              Push +10% (${Math.round(topBidUsd * 1.1).toLocaleString()})
            </button>
            <button
              onClick={() =>
                onSendWhatsAppNegotiation(
                  `Counter-offer with Gate-4 priority clearance for $${Math.round(topBidUsd * 1.08).toLocaleString()}`
                )
              }
              disabled={isBusy}
              className="rounded-full bg-[#075E54] hover:bg-[#064E46] px-3 py-1 text-[11px] font-semibold text-white transition cursor-pointer"
            >
              Offer Priority Gate-4 (+8%)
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
                  handleCustomSend();
                }
              }}
              placeholder="Type a custom counter-offer to send via WhatsApp (e.g. 'Ask for $118,000')..."
              className="flex-1 rounded-full bg-white border border-[#D1D7DB] px-4 py-2 text-xs text-[#111B21] placeholder:text-[#667781] focus:outline-none focus:border-[#075E54]"
            />
            <button
              onClick={handleCustomSend}
              disabled={!waInput.trim() || isBusy}
              className="h-9 w-9 shrink-0 rounded-full bg-[#075E54] hover:bg-[#064E46] disabled:opacity-40 flex items-center justify-center text-white transition cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
