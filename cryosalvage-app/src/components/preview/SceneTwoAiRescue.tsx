"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import {
  AlertTriangle,
  Check,
  FileCheck2,
  MessageSquare,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { Lang } from "@/lib/i18n";

interface Props {
  lang: Lang;
}

type StageIndex = 0 | 1 | 2 | 3 | 4;

export function SceneTwoAiRescue({ lang }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: "-100px" });

  // Interactive controls
  const [temp, setTemp] = useState<number>(7.2);
  const [activeStage, setActiveStage] = useState<StageIndex>(4);
  const [isReplaying, setIsReplaying] = useState(false);

  // Dual-key approval state
  const [ownerSigned, setOwnerSigned] = useState(false);
  const [insurerSigned, setInsurerSigned] = useState(false);
  const [safetyVerified, setSafetyVerified] = useState(false);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  // Reset approvals when temperature changes manually
  const handleTempChange = (nextTemp: number) => {
    clearTimers();
    setIsReplaying(false);
    setTemp(nextTemp);
    setActiveStage(nextTemp <= 4.5 ? 0 : 4);
    setOwnerSigned(false);
    setInsurerSigned(false);
    setSafetyVerified(false);
  };

  // Trigger synchronized autonomous incident replay
  const triggerIncident = () => {
    clearTimers();
    setIsReplaying(true);
    setOwnerSigned(false);
    setInsurerSigned(false);
    setSafetyVerified(false);
    setTemp(4.1);
    setActiveStage(0);

    const schedule = [
      { delay: 450, fn: () => { setTemp(5.6); setActiveStage(1); } },
      { delay: 1350, fn: () => { setTemp(7.2); setActiveStage(2); } },
      { delay: 2300, fn: () => { setActiveStage(3); } },
      { delay: 3350, fn: () => { setActiveStage(4); setIsReplaying(false); } },
    ];

    schedule.forEach(({ delay, fn }) => {
      const id = window.setTimeout(fn, delay);
      timersRef.current.push(id);
    });
  };

  // Deterministic Q10 biological shelf-life & HACCP model
  const model = useMemo(() => {
    const cargoValue = 240000;
    const setpoint = 4.0;
    const delta = Math.max(0, temp - setpoint);
    const q10Factor = Math.pow(2.3, delta / 10);
    const delayHours = temp <= 4.5 ? 6 : 24;
    const baseLife = 120;
    const effectiveLoss = delayHours * q10Factor * (delta > 3 ? 1.45 : 1.0);
    const rulHours = Math.max(0, Math.round(baseLife - effectiveLoss));

    const isNominal = temp <= 4.5;
    const isQuarantine = temp >= 10.5 || rulHours < 14;
    const isProcessingOnly = !isNominal && !isQuarantine && temp >= 6.5;

    const recoveryRatio = isNominal
      ? 1.0
      : isQuarantine
      ? 0.08
      : isProcessingOnly
      ? 0.62
      : 0.78;
    const recoveryValue = Math.round((cargoValue * recoveryRatio) / 100) * 100;

    return {
      cargoValue,
      delta,
      rulHours,
      isNominal,
      isQuarantine,
      isProcessingOnly,
      recoveryValue,
      recoveryPct: Math.round(recoveryRatio * 100),
    };
  }, [temp]);

  const needsSafetyCheck = model.isProcessingOnly;
  const fullyApproved =
    !model.isNominal &&
    !model.isQuarantine &&
    ownerSigned &&
    insurerSigned &&
    (!needsSafetyCheck || safetyVerified);

  // Status accent color system (restrained, meaningful)
  const statusAccent = fullyApproved
    ? {
        text: "text-emerald-700",
        bg: "bg-emerald-50",
        border: "border-emerald-200",
        dot: "bg-emerald-500",
        stroke: "#059669",
        fill: "rgba(5, 150, 105, 0.10)",
        label: lang === "ar" ? "تم تأكيد الإنقاذ (محاكاة)" : "Rescue Confirmed · Simulated",
      }
    : model.isQuarantine
    ? {
        text: "text-rose-700",
        bg: "bg-rose-50",
        border: "border-rose-200",
        dot: "bg-rose-600",
        stroke: "#E11D48",
        fill: "rgba(225, 29, 72, 0.10)",
        label: lang === "ar" ? "حجر صحي · منع الاستهلاك البشري" : "Quarantine · Human Consumption Blocked",
      }
    : model.isNominal
    ? {
        text: "text-[#0B3B75]",
        bg: "bg-[#EFF6FF]",
        border: "border-[#BFDBFE]",
        dot: "bg-[#2563EB]",
        stroke: "#2563EB",
        fill: "rgba(37, 99, 235, 0.09)",
        label: lang === "ar" ? "مراقبة مستقرة · لا يوجد خطر" : "Nominal Cold Chain · Monitoring",
      }
    : {
        text: "text-amber-800",
        bg: "bg-amber-50",
        border: "border-amber-200",
        dot: "bg-amber-500",
        stroke: "#D97706",
        fill: "rgba(217, 119, 6, 0.11)",
        label: model.isProcessingOnly
          ? lang === "ar"
            ? "انحراف حراري · للتصنيع الغذائي فقط"
            : "Thermal Drift · Processing-Only Eligible"
          : lang === "ar"
          ? "انحراف حراري · مؤهل للإنقاذ المحلي"
          : "Thermal Drift · Local Recovery Eligible",
      };

  // Smooth SVG thermal curve path based on current temperature
  const thermalCurve = useMemo(() => {
    const startY = 128; // ~4.0°C baseline
    const endY = Math.max(18, Math.min(136, 132 - (temp - 2.0) * 9.5));
    const midY1 = startY - (startY - endY) * 0.18;
    const midY2 = startY - (startY - endY) * 0.62;
    const linePath = `M 24 ${startY} C 110 ${startY}, 155 ${midY1}, 235 ${midY2} S 345 ${endY + 4}, 416 ${endY}`;
    const areaPath = `${linePath} L 416 150 L 24 150 Z`;
    return { linePath, areaPath, endY };
  }, [temp]);

  const stages = [
    { id: 0, label: lang === "ar" ? "١. رصد" : "01 Detect" },
    { id: 1, label: lang === "ar" ? "٢. تقييم Q10" : "02 Assess" },
    { id: 2, label: lang === "ar" ? "٣. استراتيجية" : "03 Strategize" },
    { id: 3, label: lang === "ar" ? "٤. ٣ مسارات" : "04 Coordinate" },
    { id: 4, label: lang === "ar" ? "٥. اعتماد" : "05 Approve" },
  ];

  const decisionSummary = model.isNominal
    ? lang === "ar"
      ? "درجة الحرارة ضمن النطاق الآمن (4.0°C). الوكيل في وضع المراقبة المستمرة بدون تدخل."
      : "Temperature within safe 4.0°C setpoint. Agent remains in passive telemetry watch."
    : model.isQuarantine
    ? lang === "ar"
      ? "تجاوز حد HACCP الحرج. تم حظر البيع الغذائي وتوجيه الشحنة لمسار التخلص الآمن والاسترداد الحيوي."
      : "Critical HACCP threshold breached. Human resale blocked; bio-recovery & quarantine disposal initiated."
    : model.isProcessingOnly
    ? lang === "ar"
      ? "تم رصد انحراف حراري؛ توجيه الشحنة لمعامل التصنيع المحلي (عصائر/زيت) مع إشعار تأمين وتعديل جمركي."
      : "Thermal excursion detected. Diverting to verified local food processors with parallel insurance & customs filings."
    : lang === "ar"
    ? "انحراف مبكر؛ إعادة توجيه سريعة لتجار الجملة في سوق العوير لاسترداد أعلى قيمة ممكنة."
    : "Early thermal drift detected. Fast-tracking Al-Aweer wholesale diversion to maximize cargo value recovery.";

  return (
    <section
      id="scene-rescue"
      ref={sectionRef}
      className="relative scroll-mt-16 bg-[#F6F7F9] text-[#081D3F] py-24 sm:py-32"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        {/* Editorial Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12"
        >
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#0B4F8C] uppercase mb-3">
              {lang === "ar" ? "المشهد ٠٢ — شاهد الوكيل أثناء الإنقاذ" : "SCENE 02 — WATCH THE AI RESCUE"}
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#081D3F] leading-[1.08]">
              {lang === "ar"
                ? "قرار ذاتي واحد. ثلاثة مسارات متوازية."
                : "One Autonomous Brain. Three Parallel Workflows."}
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#475569] max-w-md leading-relaxed">
            {lang === "ar"
              ? "حرّك مؤشر الحرارة أو ابدأ محاكاة الحادث لترى كيف يقيّم الوكيل الصلاحية ويتفاوض وينسّق التأمين والجمارك تلقائياً."
              : "Adjust the container temperature or trigger a thermal incident to watch the agent assess spoilage, negotiate offers, and prepare filings in real time."}
          </p>
        </motion.div>

        {/* SINGLE UNIFIED ARCHITECTURAL COMPOSITION */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl bg-white border border-[#081D3F]/10 shadow-[0_32px_90px_-36px_rgba(8,29,63,0.18)] overflow-hidden"
        >
          {/* Unified Top Control Strip */}
          <div className="px-6 sm:px-8 py-5 border-b border-[#081D3F]/8 bg-[#FAFBFD] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            {/* Shipment Context & Live Status */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs font-semibold text-[#081D3F]">
                MSKU-948271-0
              </span>
              <span className="text-[#CBD5E1]">·</span>
              <span className="text-xs text-[#475569]">
                {lang === "ar" ? "أفوكادو هاس · ٢٠ طن · $240K" : "Hass Avocados · 20 MT · $240,000"}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold border transition-colors duration-300 ${statusAccent.bg} ${statusAccent.text} ${statusAccent.border}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusAccent.dot}`} />
                {statusAccent.label}
              </span>
            </div>

            {/* Interactive Controls: Temperature Slider + Trigger Incident */}
            <div className="flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-3 min-w-[230px]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#64748B] shrink-0" />
                <label
                  htmlFor="preview-temp-slider"
                  className="text-xs font-medium text-[#334155] whitespace-nowrap"
                >
                  {lang === "ar" ? "الحرارة" : "Temp"}
                </label>
                <input
                  id="preview-temp-slider"
                  type="range"
                  min={2}
                  max={14}
                  step={0.2}
                  value={temp}
                  onChange={(e) => handleTempChange(parseFloat(e.target.value))}
                  className="arctic-slider w-28 sm:w-32"
                  aria-label="Simulated container temperature"
                />
                <span className="font-mono text-xs font-bold text-[#081D3F] w-12 text-right">
                  {temp.toFixed(1)}°C
                </span>
              </div>

              <button
                type="button"
                onClick={triggerIncident}
                disabled={isReplaying}
                className="inline-flex items-center gap-2 rounded-full bg-[#081D3F] hover:bg-[#0F2F5F] disabled:opacity-60 text-white px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
              >
                {isReplaying ? (
                  <RotateCcw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current" />
                )}
                <span>
                  {isReplaying
                    ? lang === "ar"
                      ? "جاري المحاكاة..."
                      : "Simulating..."
                    : lang === "ar"
                    ? "تشغيل حادث حراري"
                    : "Trigger Incident"}
                </span>
              </button>
            </div>
          </div>

          {/* Synchronized 5-Stage Agent Progression Strip */}
          <div className="px-6 sm:px-8 py-3.5 border-b border-[#081D3F]/8 bg-white flex items-center justify-between gap-2 overflow-x-auto">
            {stages.map((st, idx) => {
              const reached = !model.isNominal && activeStage >= st.id;
              const current = !model.isNominal && activeStage === st.id;
              return (
                <React.Fragment key={st.id}>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                        reached
                          ? fullyApproved
                            ? "bg-emerald-500"
                            : model.isQuarantine
                            ? "bg-rose-500"
                            : "bg-[#2563EB]"
                          : "bg-[#CBD5E1]"
                      } ${current ? "ring-4 ring-[#2563EB]/15" : ""}`}
                    />
                    <span
                      className={`font-mono text-[11px] font-medium transition-colors ${
                        reached ? "text-[#081D3F]" : "text-[#94A3B8]"
                      }`}
                    >
                      {st.label}
                    </span>
                  </div>
                  {idx < stages.length - 1 && (
                    <div
                      className={`h-px flex-1 min-w-[18px] transition-colors duration-500 ${
                        !model.isNominal && activeStage > st.id
                          ? fullyApproved
                            ? "bg-emerald-300"
                            : model.isQuarantine
                            ? "bg-rose-200"
                            : "bg-[#2563EB]/35"
                          : "bg-[#E2E8F0]"
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Unified Main Workspace: Left Telemetry Visual | Right 3 Parallel Workflows */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT PANE: Central Thermal Telemetry & Agent Decision */}
            <div className="lg:col-span-6 p-6 sm:p-8 lg:border-r border-b lg:border-b-0 border-[#081D3F]/8 flex flex-col justify-between gap-7">
              {/* Primary Animated Metrics */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748B] mb-1">
                    {lang === "ar" ? "حرارة الحاوية" : "Reefer Temp"}
                  </p>
                  <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#081D3F]">
                    {temp.toFixed(1)}°C
                  </p>
                  <p className="font-mono text-[11px] text-[#64748B] mt-0.5">
                    {model.delta > 0
                      ? `+${model.delta.toFixed(1)}°C vs 4.0°C`
                      : lang === "ar"
                      ? "مطابق للمعيار"
                      : "At 4.0°C setpoint"}
                  </p>
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748B] mb-1">
                    {lang === "ar" ? "الصلاحية (Q10)" : "Shelf Life (Q10)"}
                  </p>
                  <p
                    className={`font-display text-3xl sm:text-4xl font-bold tracking-tight ${
                      model.isQuarantine ? "text-rose-600" : "text-[#081D3F]"
                    }`}
                  >
                    {model.rulHours}h
                  </p>
                  <p className="font-mono text-[11px] text-[#64748B] mt-0.5">
                    {model.isQuarantine
                      ? lang === "ar"
                        ? "منتهية الصلاحية"
                        : "Window expired"
                      : lang === "ar"
                      ? "نافذة الإنقاذ"
                      : "Rescue window"}
                  </p>
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#64748B] mb-1">
                    {lang === "ar" ? "الاسترداد المتوقع" : "Est. Recovery"}
                  </p>
                  <p
                    className={`font-display text-3xl sm:text-4xl font-bold tracking-tight ${
                      fullyApproved
                        ? "text-emerald-600"
                        : model.isQuarantine
                        ? "text-rose-600"
                        : "text-[#0B4F8C]"
                    }`}
                  >
                    ${(model.recoveryValue / 1000).toFixed(1)}k
                  </p>
                  <p className="font-mono text-[11px] text-[#64748B] mt-0.5">
                    {model.recoveryPct}% {lang === "ar" ? "من القيمة" : "of cargo value"}
                  </p>
                </div>
              </div>

              {/* Animated SVG Thermal Excursion Chart */}
              <div className="rounded-2xl bg-[#F8FAFC] border border-[#081D3F]/8 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    {lang === "ar"
                      ? "منحنى الحرارة المباشر (محاكاة)"
                      : "Live Thermal Telemetry Curve (Simulated)"}
                  </span>
                  <span className="font-mono text-[10px] text-[#64748B]">
                    {lang === "ar" ? "الحد الآمن: 4.0°C" : "Safe Setpoint: 4.0°C"}
                  </span>
                </div>

                <svg
                  viewBox="0 0 440 160"
                  className="w-full h-40 overflow-visible"
                  role="img"
                  aria-label="Simulated container temperature curve"
                >
                  {/* Subtle Horizontal Reference Lines */}
                  <line x1="24" y1="36" x2="416" y2="36" stroke="#E2E8F0" strokeDasharray="3 4" />
                  <line x1="24" y1="82" x2="416" y2="82" stroke="#E2E8F0" strokeDasharray="3 4" />
                  {/* Safe 4.0°C Setpoint Line */}
                  <line x1="24" y1="128" x2="416" y2="128" stroke="#94A3B8" strokeDasharray="4 4" />

                  <text x="0" y="40" className="fill-[#94A3B8] text-[9px] font-mono">12°</text>
                  <text x="4" y="86" className="fill-[#94A3B8] text-[9px] font-mono">8°</text>
                  <text x="4" y="132" className="fill-[#64748B] text-[9px] font-mono">4°</text>

                  {/* Animated Area Fill */}
                  <motion.path
                    d={thermalCurve.areaPath}
                    fill={statusAccent.fill}
                    animate={{ d: thermalCurve.areaPath }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                  />

                  {/* Animated Thermal Curve */}
                  <motion.path
                    d={thermalCurve.linePath}
                    fill="none"
                    stroke={statusAccent.stroke}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    animate={{ d: thermalCurve.linePath }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                  />

                  {/* Live Terminal Sensor Point */}
                  <motion.circle
                    cx="416"
                    cy={thermalCurve.endY}
                    r="5"
                    fill={statusAccent.stroke}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    animate={{ cy: thermalCurve.endY }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                  />
                </svg>
              </div>

              {/* Concise Agent Decision Summary */}
              <div className="border-t border-[#081D3F]/8 pt-5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0B4F8C] mb-1.5">
                  {lang === "ar" ? "ملخص قرار الوكيل الذكي" : "AUTONOMOUS AGENT DECISION"}
                </p>
                <p className="text-sm text-[#1E293B] leading-relaxed">{decisionSummary}</p>
              </div>
            </div>

            {/* RIGHT PANE: Unified 3 Parallel Workflows (Clean Hairline Rows, No Generic Cards) */}
            <div className="lg:col-span-6 flex flex-col justify-between divide-y divide-[#081D3F]/8">
              {/* Workflow 01: Insurance Intelligence */}
              <div className="p-6 sm:px-8 flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <FileCheck2 className="h-4 w-4 text-[#0B4F8C]" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#081D3F]">
                      {lang === "ar" ? "٠١ التأمين — Sue & Labor" : "01 Insurance · Sue & Labor"}
                    </span>
                  </div>
                  <p className="text-sm text-[#334155]">
                    {model.isNominal
                      ? lang === "ar"
                        ? "البوليصة نشطة · لا يوجد إشعار مطلوب"
                        : "Policy active · No mitigation notice required"
                      : model.isQuarantine
                      ? lang === "ar"
                        ? "توثيق خسارة كلية وطلب معاينة فورية للـ Surveyor"
                        : "Total-loss evidence package & urgent surveyor notice drafted"
                      : lang === "ar"
                      ? "تم استخراج بند ICC(A) Clause 16 وتجهيز إشعار تخفيف الخسائر"
                      : "ICC(A) Clause 16 extracted · Draft mitigation notice ready for review"}
                  </p>
                </div>
                <span className="font-mono text-[11px] font-semibold text-[#0B4F8C] shrink-0">
                  {model.isNominal ? "STANDBY" : activeStage >= 3 ? "DRAFTED" : "SCANNING"}
                </span>
              </div>

              {/* Workflow 02: Bilingual Buyer Negotiation */}
              <div className="p-6 sm:px-8 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-[#0B4F8C]" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#081D3F]">
                      {lang === "ar" ? "٠٢ التفاوض ثنائي اللغة" : "02 Bilingual Buyer Outreach"}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-[#0B4F8C]">
                    {model.isNominal
                      ? "STANDBY"
                      : model.isQuarantine
                      ? "BIO-RECOVERY"
                      : activeStage >= 3
                      ? "3 OFFERS RANKED"
                      : "NEGOTIATING"}
                  </span>
                </div>

                {!model.isNominal && (
                  <div className="rounded-xl bg-[#F8FAFC] border border-[#081D3F]/8 p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#081D3F]">
                        {model.isQuarantine
                          ? "Emirates Bio-Energy & Compost"
                          : model.isProcessingOnly
                          ? "Emirates Cold-Press Foods"
                          : "Al-Aweer Fresh Wholesale"}
                      </span>
                      <span className="font-mono font-bold text-[#0B4F8C]">
                        ${model.recoveryValue.toLocaleString()}
                      </span>
                    </div>
                    <div className="space-y-1 text-xs text-[#475569] leading-relaxed">
                      <p dir="rtl" className="text-right font-medium text-[#334155]">
                        {model.isQuarantine
                          ? "«جاهزون لاستلام الحاوية للحجر والتدوير الحيوي المعتمد خلال ٤ ساعات.»"
                          : model.isProcessingOnly
                          ? "«نؤكد شراء ٢٠ طن للتصنيع الغذائي بعد فحص الجودة — الاستلام من جبل علي خلال ٣ ساعات.»"
                          : "«موافقون على استلام الشحنة اليوم في سوق العوير بسعر الاسترداد الفوري.»"}
                      </p>
                      <p dir="ltr" className="text-[11px] text-[#64748B]">
                        {model.isQuarantine
                          ? "Authorized bio-disposal pickup confirmed within 4h."
                          : model.isProcessingOnly
                          ? "Conditional processing offer · Pickup from Jebel Ali in 3h."
                          : "Wholesale diversion offer · Pickup at Al-Aweer in 2h."}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Workflow 03: Customs Preparation */}
              <div className="p-6 sm:px-8 flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#0B4F8C]" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#081D3F]">
                      {lang === "ar" ? "٠٣ الجمارك — مرسال ٢" : "03 Customs · Mirsal-2"}
                    </span>
                  </div>
                  <p className="text-sm text-[#334155]">
                    {model.isNominal
                      ? lang === "ar"
                        ? "مسار العبور الأصلي مستمر بدون تعديل"
                        : "Original transit manifest unchanged"
                      : model.isQuarantine
                      ? lang === "ar"
                        ? "نموذج تصريح إتلاف وتدوير معتمد من بلدية دبي"
                        : "Dubai Municipality quarantine & authorized disposal permit prepared"
                      : lang === "ar"
                      ? "مسودة تعديل المستلم وبند HS 0804.40 جاهزة للاعتماد"
                      : "Consignee amendment & HS 0804.40 local-clearance draft prepared"}
                  </p>
                </div>
                <span className="font-mono text-[11px] font-semibold text-[#0B4F8C] shrink-0">
                  {model.isNominal ? "STANDBY" : activeStage >= 3 ? "READY" : "DRAFTING"}
                </span>
              </div>

              {/* Bottom Action Bar: Dual-Key Approval OR Quarantine Notice */}
              <div className="p-6 sm:px-8 bg-[#FAFBFD]">
                {model.isNominal ? (
                  <p className="text-xs text-[#64748B]">
                    {lang === "ar"
                      ? "ارفع درجة الحرارة أو اضغط «تشغيل حادث حراري» لتجربة الاعتماد المزدوج."
                      : "Raise the temperature or click “Trigger Incident” to experience dual-key approval."}
                  </p>
                ) : model.isQuarantine ? (
                  <div className="flex items-start gap-3 text-rose-800">
                    <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5 text-rose-600" />
                    <div className="space-y-1">
                      <p className="text-xs font-bold uppercase tracking-wider">
                        {lang === "ar"
                          ? "تم تفعيل الحجر الصحي (محاكاة)"
                          : "Quarantine Enforced · Human Consumption Blocked (Simulated)"}
                      </p>
                      <p className="text-xs text-rose-700/90">
                        {lang === "ar"
                          ? "الوكيل يمنع تلقائياً بيع الشحنة للاستهلاك البشري ويحولها للاسترداد الحيوي المعتمد."
                          : "Resale for human food is automatically locked. Only authorized quarantine & bio-recovery disposal is permitted."}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#081D3F]">
                        {fullyApproved
                          ? lang === "ar"
                            ? `تم تنفيذ الإنقاذ المحاكى · استرداد $${model.recoveryValue.toLocaleString()}`
                            : `Simulated Rescue Dispatched · $${model.recoveryValue.toLocaleString()} Recovered`
                          : lang === "ar"
                          ? "مطلوب اعتماد بشري مزدوج قبل التنفيذ (محاكاة)"
                          : "Dual Human Approval Required Before Execution (Simulated)"}
                      </span>
                      <span className="font-mono text-[10px] uppercase text-[#64748B]">
                        SIMULATION
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setOwnerSigned((v) => !v)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                          ownerSigned
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-white text-[#081D3F] border-[#081D3F]/20 hover:border-[#081D3F]"
                        }`}
                      >
                        {ownerSigned && <Check className="h-3.5 w-3.5" />}
                        <span>{lang === "ar" ? "١. مالك الشحنة" : "1. Cargo Owner"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setInsurerSigned((v) => !v)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                          insurerSigned
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-white text-[#081D3F] border-[#081D3F]/20 hover:border-[#081D3F]"
                        }`}
                      >
                        {insurerSigned && <Check className="h-3.5 w-3.5" />}
                        <span>{lang === "ar" ? "٢. شركة التأمين" : "2. Insurer"}</span>
                      </button>

                      {needsSafetyCheck && (
                        <button
                          type="button"
                          onClick={() => setSafetyVerified((v) => !v)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                            safetyVerified
                              ? "bg-emerald-600 text-white border-emerald-600"
                              : "bg-amber-50 text-amber-900 border-amber-300 hover:border-amber-500"
                          }`}
                        >
                          {safetyVerified ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <AlertTriangle className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {lang === "ar" ? "٣. فحص التصنيع الغذائي" : "3. Processing-Only Check"}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
