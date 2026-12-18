"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  Check,
  FileCheck2,
  FileText,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { COPY, Lang } from "@/lib/i18n";

interface Props {
  lang: Lang;
}

export function ScrollStorySection({ lang }: Props) {
  const t = COPY[lang].story;
  const [activeStage, setActiveStage] = useState(0);
  const [ownerOk, setOwnerOk] = useState(false);
  const [insurerOk, setInsurerOk] = useState(false);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    stageRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveStage(idx);
            }
          });
        },
        { rootMargin: "-38% 0px -38% 0px", threshold: 0.1 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const bothApproved = ownerOk && insurerOk;

  return (
    <section id="how-it-works" className="relative py-28 bg-[#030B14] border-t border-white/5">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="mb-14 max-w-2xl">
          <div className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#45E6FF] uppercase">
            {t.eyebrow}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT: 4 Narrative Scroll Chapters */}
          <div className="lg:col-span-5 space-y-6 lg:space-y-24">
            {t.stages.map((stage, idx) => {
              const isActive = activeStage === idx;
              return (
                <div
                  key={stage.num}
                  ref={(el) => {
                    stageRefs.current[idx] = el;
                  }}
                  onClick={() => setActiveStage(idx)}
                  className={`cursor-pointer rounded-2xl border p-6 transition-all duration-500 ${
                    isActive
                      ? "bg-[#091B2E]/90 border-[#45E6FF]/35 shadow-[0_0_40px_rgba(69,230,255,0.08)]"
                      : "bg-[#091B2E]/30 border-white/5 opacity-55 hover:opacity-85"
                  }`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="font-mono text-xs font-bold text-[#45E6FF]">
                      {stage.num}
                    </span>
                    <span className="h-px w-6 bg-[#45E6FF]/40" />
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#91A9BF]">
                      {stage.tag}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F2FAFF]">
                    {stage.headline}
                  </h3>
                  <p className="mt-3 text-sm text-[#91A9BF] leading-relaxed">
                    {stage.body}
                  </p>
                </div>
              );
            })}
          </div>

          {/* RIGHT: Sticky Interactive Digital Twin Viewport */}
          <div className="lg:col-span-7 lg:sticky lg:top-28">
            <div
              className={`relative rounded-3xl border p-6 sm:p-8 min-h-[460px] flex flex-col justify-between overflow-hidden transition-colors duration-700 ${
                activeStage === 3 && bothApproved
                  ? "bg-gradient-to-br from-[#072623] via-[#091B2E] to-[#030B14] border-[#42E8B4]/45"
                  : activeStage === 0
                    ? "bg-gradient-to-br from-[#1C1710] via-[#091B2E] to-[#030B14] border-[#FFB454]/35"
                    : "bg-gradient-to-br from-[#0D233A] via-[#091B2E] to-[#030B14] border-[#45E6FF]/25"
              }`}
            >
              {/* Stage Stepper Dots */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="font-mono text-xs text-[#91A9BF]">
                  CS-2048 · DIGITAL TWIN TELEMETRY
                </div>
                <div className="flex items-center gap-1.5">
                  {t.stages.map((s, idx) => (
                    <button
                      key={s.num}
                      onClick={() => setActiveStage(idx)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        activeStage === idx
                          ? "w-7 bg-[#45E6FF]"
                          : "w-2 bg-white/20 hover:bg-white/40"
                      }`}
                      aria-label={`Stage ${s.num}`}
                    />
                  ))}
                </div>
              </div>

              {/* Animated Stage Body */}
              <div className="flex-1 flex items-center justify-center py-8">
                <AnimatePresence mode="wait">
                  {/* STAGE 01: DETECT */}
                  {activeStage === 0 && (
                    <motion.div
                      key="stage-0"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.45 }}
                      className="w-full space-y-6"
                    >
                      <div className="flex items-center justify-between">
                        <div className="inline-flex items-center gap-2 rounded-full bg-[#FFB454]/15 border border-[#FFB454]/40 px-3 py-1 text-xs font-mono text-[#FFB454]">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          THERMAL DRIFT DETECTED · +2.8°C
                        </div>
                        <span className="font-mono text-2xl font-bold text-[#FFB454]">
                          6.8°C
                        </span>
                      </div>

                      {/* Rising Temperature Curve */}
                      <svg viewBox="0 0 460 160" className="w-full h-40">
                        <defs>
                          <linearGradient id="detectGrad" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#45E6FF" />
                            <stop offset="60%" stopColor="#568BFF" />
                            <stop offset="100%" stopColor="#FFB454" />
                          </linearGradient>
                        </defs>
                        <line x1="20" y1="54" x2="440" y2="54" stroke="#FFB454" strokeOpacity="0.35" strokeDasharray="4 4" />
                        <text x="440" y="46" textAnchor="end" fill="#FFB454" fontSize="10" fontFamily="var(--font-mono)">
                          WARNING THRESHOLD (6.0°C)
                        </text>
                        <motion.path
                          d="M 20 130 C 110 128, 180 124, 240 108 C 300 92, 360 72, 435 42"
                          fill="none"
                          stroke="url(#detectGrad)"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 1.2, ease: "easeOut" }}
                        />
                        <circle cx="435" cy="42" r="5" fill="#FFB454" />
                      </svg>

                      <div className="grid grid-cols-3 gap-3 font-mono text-xs">
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                          <div className="text-[#91A9BF] text-[10px]">SETPOINT</div>
                          <div className="text-[#45E6FF] font-bold mt-0.5">4.0°C</div>
                        </div>
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                          <div className="text-[#91A9BF] text-[10px]">PORT HOLD</div>
                          <div className="text-[#F2FAFF] font-bold mt-0.5">18 Hours</div>
                        </div>
                        <div className="rounded-xl bg-[#FFB454]/10 border border-[#FFB454]/30 p-3">
                          <div className="text-[#FFB454] text-[10px]">EXPOSURE</div>
                          <div className="text-[#F2FAFF] font-bold mt-0.5">$240,000</div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* STAGE 02: ANALYZE */}
                  {activeStage === 1 && (
                    <motion.div
                      key="stage-1"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.45 }}
                      className="w-full grid grid-cols-1 sm:grid-cols-2 gap-6 items-center"
                    >
                      {/* Animated Circular Shelf-Life Gauge */}
                      <div className="flex flex-col items-center">
                        <div className="relative h-44 w-44">
                          <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                            <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(145,169,191,0.16)" strokeWidth="8" />
                            <motion.circle
                              cx="60"
                              cy="60"
                              r="50"
                              fill="none"
                              stroke="#45E6FF"
                              strokeWidth="8"
                              strokeLinecap="round"
                              strokeDasharray={314}
                              initial={{ strokeDashoffset: 314 }}
                              animate={{ strokeDashoffset: 314 * 0.38 }}
                              transition={{ duration: 1.1, ease: "easeOut" }}
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                            <span className="font-mono text-3xl font-bold text-[#F2FAFF]">54h</span>
                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#45E6FF]">
                              Est. Quality Window
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Digital Twin Risk Readout */}
                      <div className="space-y-3 font-mono text-xs">
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                          <div className="text-[10px] text-[#91A9BF]">RETAIL SPEC (96H MIN)</div>
                          <div className="text-[#FFB454] font-bold mt-1">WILL MISS SUPERMARKET CUTOFF</div>
                        </div>
                        <div className="rounded-xl bg-[#45E6FF]/10 border border-[#45E6FF]/30 p-3.5">
                          <div className="text-[10px] text-[#45E6FF]">SAFETY PROTOCOL</div>
                          <div className="text-[#F2FAFF] font-bold mt-1">FOOD-GRADE SALVAGE ELIGIBLE</div>
                        </div>
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                          <div className="text-[10px] text-[#91A9BF]">RECOMMENDATION</div>
                          <div className="text-[#42E8B4] font-bold mt-1">INITIATE LOCAL RECOVERY</div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* STAGE 03: RESCUE NETWORK */}
                  {activeStage === 2 && (
                    <motion.div
                      key="stage-2"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.45 }}
                      className="w-full space-y-6"
                    >
                      <div className="flex justify-center">
                        <div className="rounded-2xl border border-[#45E6FF]/45 bg-[#10263B] px-5 py-3 font-mono text-xs font-bold text-[#45E6FF] shadow-[0_0_30px_rgba(69,230,255,0.2)]">
                          CS-2048 · ORCHESTRATING 3 PARALLEL AGENTS
                        </div>
                      </div>

                      {/* Luminous Connecting Paths */}
                      <svg viewBox="0 0 420 52" className="w-full h-12">
                        <motion.path
                          d="M 210 0 L 210 22 L 70 22 L 70 52"
                          fill="none"
                          stroke="#45E6FF"
                          strokeWidth="1.6"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.7 }}
                        />
                        <motion.path
                          d="M 210 0 L 210 52"
                          fill="none"
                          stroke="#42E8B4"
                          strokeWidth="1.6"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.7, delay: 0.1 }}
                        />
                        <motion.path
                          d="M 210 0 L 210 22 L 350 22 L 350 52"
                          fill="none"
                          stroke="#568BFF"
                          strokeWidth="1.6"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.7, delay: 0.2 }}
                        />
                      </svg>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="rounded-xl bg-[#10263B]/80 border border-[#45E6FF]/30 p-4 space-y-1.5">
                          <FileText className="h-4 w-4 text-[#45E6FF]" />
                          <div className="text-xs font-bold text-[#F2FAFF]">Insurance Intelligence</div>
                          <div className="font-mono text-[10px] text-[#91A9BF]">Clause 16 notice drafted</div>
                        </div>
                        <div className="rounded-xl bg-[#10263B]/80 border border-[#42E8B4]/30 p-4 space-y-1.5">
                          <MessageSquare className="h-4 w-4 text-[#42E8B4]" />
                          <div className="text-xs font-bold text-[#F2FAFF]">Buyer Negotiation</div>
                          <div className="font-mono text-[10px] text-[#42E8B4]">Top bid: $148,000</div>
                        </div>
                        <div className="rounded-xl bg-[#10263B]/80 border border-[#568BFF]/30 p-4 space-y-1.5">
                          <FileCheck2 className="h-4 w-4 text-[#568BFF]" />
                          <div className="text-xs font-bold text-[#F2FAFF]">Customs Preparation</div>
                          <div className="font-mono text-[10px] text-[#91A9BF]">Amendment staged</div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* STAGE 04: DUAL APPROVE */}
                  {activeStage === 3 && (
                    <motion.div
                      key="stage-3"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.45 }}
                      className="w-full space-y-5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-mono text-xs text-[#91A9BF]">
                          DUAL HUMAN GOVERNANCE GATE
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold ${
                            bothApproved
                              ? "bg-[#42E8B4]/20 text-[#42E8B4] border border-[#42E8B4]/40"
                              : "bg-[#FFB454]/15 text-[#FFB454] border border-[#FFB454]/35"
                          }`}
                        >
                          {bothApproved ? "RESCUE AUTHORIZED" : "AWAITING 2 SIGNATURES"}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <button
                          onClick={() => setOwnerOk((v) => !v)}
                          className={`rounded-2xl border p-5 text-left transition cursor-pointer ${
                            ownerOk
                              ? "bg-[#42E8B4]/15 border-[#42E8B4] text-[#F2FAFF]"
                              : "bg-white/5 border-white/15 hover:border-[#45E6FF]/50 text-[#F2FAFF]"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#91A9BF]">
                              Approval 01
                            </span>
                            <span
                              className={`h-6 w-6 rounded-full flex items-center justify-center ${
                                ownerOk ? "bg-[#42E8B4] text-[#030B14]" : "border border-white/25"
                              }`}
                            >
                              {ownerOk && <Check className="h-3.5 w-3.5" />}
                            </span>
                          </div>
                          <div className="text-sm font-bold mt-2">Cargo Owner</div>
                          <div className="text-xs text-[#91A9BF] mt-1">
                            {ownerOk ? "Signed · Release authorized" : "Click to simulate sign-off"}
                          </div>
                        </button>

                        <button
                          onClick={() => setInsurerOk((v) => !v)}
                          className={`rounded-2xl border p-5 text-left transition cursor-pointer ${
                            insurerOk
                              ? "bg-[#42E8B4]/15 border-[#42E8B4] text-[#F2FAFF]"
                              : "bg-white/5 border-white/15 hover:border-[#45E6FF]/50 text-[#F2FAFF]"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#91A9BF]">
                              Approval 02
                            </span>
                            <span
                              className={`h-6 w-6 rounded-full flex items-center justify-center ${
                                insurerOk ? "bg-[#42E8B4] text-[#030B14]" : "border border-white/25"
                              }`}
                            >
                              {insurerOk && <Check className="h-3.5 w-3.5" />}
                            </span>
                          </div>
                          <div className="text-sm font-bold mt-2">Insurance Company</div>
                          <div className="text-xs text-[#91A9BF] mt-1">
                            {insurerOk ? "Signed · Mitigation approved" : "Click to simulate sign-off"}
                          </div>
                        </button>
                      </div>

                      {bothApproved && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="rounded-xl bg-[#42E8B4]/15 border border-[#42E8B4]/40 px-4 py-3 flex items-center gap-3 text-xs text-[#42E8B4]"
                        >
                          <ShieldCheck className="h-5 w-5 shrink-0" />
                          <span>
                            <strong>Rescue Executed:</strong> $148,000 recovered locally · Insurer claim slashed · 19.4t CO₂e prevented.
                          </span>
                        </motion.div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between font-mono text-[10px] text-[#91A9BF]/70">
                <span>STAGE 0{activeStage + 1} / 04</span>
                <span>ILLUSTRATIVE SIMULATION</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
