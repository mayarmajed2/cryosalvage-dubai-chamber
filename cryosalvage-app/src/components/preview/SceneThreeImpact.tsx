"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Lang } from "@/lib/i18n";
import { CryoSalvageLogo } from "@/components/landing/CryoSalvageLogo";

interface Props {
  lang: Lang;
  onToggleLang: () => void;
}

function EditorialCounter({
  target,
  prefix = "",
  suffix = "",
  decimals = 0,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const total = 48;
    const tick = () => {
      frame += 1;
      const eased = 1 - Math.pow(1 - frame / total, 3);
      setVal(target * eased);
      if (frame < total) requestAnimationFrame(tick);
      else setVal(target);
    };
    const id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {prefix}
      {decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString()}
      {suffix}
    </span>
  );
}

export function SceneThreeImpact({ lang, onToggleLang }: Props) {
  const secondaryMetrics = [
    {
      value: 18400,
      suffix: " t",
      label: lang === "ar" ? "غذاء طازج تم إنقاذه من الهدر" : "Perishable food waste prevented",
    },
    {
      value: 21600,
      suffix: " t",
      label: lang === "ar" ? "انبعاثات CO₂e تم تفاديها" : "Estimated CO₂e emissions avoided",
    },
    {
      value: 940,
      suffix: "+",
      label: lang === "ar" ? "شحنة مبردة مؤهلة للإنقاذ سنوياً" : "Reefer shipments rescued annually",
    },
  ];

  return (
    <div id="scene-impact" className="scroll-mt-16 bg-[#081D3F] text-white">
      {/* SCENE 3 — CINEMATIC EDITORIAL IMPACT */}
      <section className="relative min-h-[680px] py-28 sm:py-36 overflow-hidden">
        {/* Existing Golden-Hour Aerial Port Photography (Natural Photographic Colors) */}
        <motion.div
          aria-hidden="true"
          initial={{ scale: 1.02 }}
          animate={{ scale: [1.02, 1.06, 1.02] }}
          transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/jebel-ali-aerial.jpg')` }}
        />

        {/* Restrained Editorial Scrim fading seamlessly into Ocean Navy CTA below */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(110deg, rgba(8, 29, 63, 0.86) 0%, rgba(8, 29, 63, 0.58) 52%, rgba(8, 29, 63, 0.36) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#081D3F] via-[#081D3F]/70 to-transparent"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 space-y-20">
          {/* Top Asymmetric Editorial Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-end">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-6 space-y-5"
            >
              <p className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#7DD3FC] uppercase">
                {lang === "ar" ? "المشهد ٠٣ — الأثر المتوقع" : "SCENE 03 — PROJECTED IMPACT"}
              </p>
              <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.03]">
                {lang === "ar" ? "استرد القيمة." : "Recover Value."}
                <br />
                {lang === "ar" ? "امنع الهدر." : "Eliminate Waste."}
              </h2>
              <p className="text-base text-white/80 max-w-md leading-relaxed">
                {lang === "ar"
                  ? "مصمم للعمل في مراكز التجارة المبردة مثل ميناء جبل علي لتحويل التأخير اللوجستي من خسارة كاملة إلى إنقاذ موثق."
                  : "Architected for major cold-chain hubs like Jebel Ali Port — turning maritime delays from total write-offs into verifiable recovery."}
              </p>
            </motion.div>

            {/* Dominant Animated Impact Figure */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.75, delay: 0.1 }}
              className="lg:col-span-6 lg:text-right"
            >
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70 mb-2">
                {lang === "ar"
                  ? "القيمة السنوية القابلة للاسترداد (تقدير توضيحي)"
                  : "Annual Cargo Value Recoverable (Illustrative)"}
              </p>
              <p className="font-display text-6xl sm:text-8xl font-bold tracking-tight text-white leading-none">
                <EditorialCounter target={42.8} prefix="$" suffix="M" decimals={1} />
              </p>
            </motion.div>
          </div>

          {/* Refined Horizontal Editorial Metrics Row (Zero Cards) */}
          <div className="pt-10 border-t border-white/20 grid grid-cols-1 sm:grid-cols-3 gap-10">
            {secondaryMetrics.map((m, idx) => (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="space-y-1.5"
              >
                <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  <EditorialCounter target={m.value} suffix={m.suffix} />
                </p>
                <p className="text-sm text-white/75">{m.label}</p>
              </motion.div>
            ))}
          </div>

          <p className="font-mono text-[11px] text-white/55">
            {lang === "ar"
              ? "* جميع الأرقام تقديرات توضيحية مبنية على نماذج محاكاة لسلاسل التبريد وليست نتائج تشغيلية فعلية."
              : "* Illustrative modeled projections for high-volume regional cold-chain hubs; not verified operational deployment figures."}
          </p>
        </div>
      </section>

      {/* COMPACT, ELEGANT CLOSING CTA (Seamless Solid Ocean Navy — Zero Photo Repetition) */}
      <section className="py-20 sm:py-24 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              {lang === "ar"
                ? "جرّب وحدة التحكم الكاملة الآن."
                : "Step Inside the Live Mission Control."}
            </h2>
            <p className="text-sm sm:text-base text-white/70">
              {lang === "ar"
                ? "اختبر التوأم الرقمي ثلاثي الأبعاد، المفاوضات الحية، وخريطة ميناء دبي التفاعلية."
                : "Explore the interactive 3D reefer twin, live agent negotiations, and Dubai port map."}
            </p>
          </div>

          <Link
            href="/demo"
            className="group inline-flex items-center gap-2.5 rounded-full bg-white hover:bg-[#E2EEFF] text-[#081D3F] px-7 py-3.5 text-sm font-bold transition-colors shrink-0"
          >
            <span>{lang === "ar" ? "افتح وحدة التحكم" : "Open Live Console"}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
          </Link>
        </div>
      </section>

      {/* CLEAN, RESTRAINED FOOTER */}
      <footer className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <CryoSalvageLogo size={26} animated={false} />

          <div className="flex items-center gap-6 text-xs text-white/65">
            <a href="#scene-risk" className="hover:text-white transition-colors">
              {lang === "ar" ? "الخطر" : "Risk"}
            </a>
            <a href="#scene-rescue" className="hover:text-white transition-colors">
              {lang === "ar" ? "الإنقاذ" : "AI Rescue"}
            </a>
            <a href="#scene-impact" className="hover:text-white transition-colors">
              {lang === "ar" ? "الأثر" : "Impact"}
            </a>
            <Link href="/demo" className="hover:text-white transition-colors">
              {lang === "ar" ? "الديمو" : "Console"}
            </Link>
            <button
              type="button"
              onClick={onToggleLang}
              className="font-mono text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              {lang === "en" ? "AR" : "EN"}
            </button>
          </div>

          <span className="font-mono text-[11px] text-white/45">
            JEBEL ALI · 24.9857° N, 55.0273° E
          </span>
        </div>
      </footer>
    </div>
  );
}
