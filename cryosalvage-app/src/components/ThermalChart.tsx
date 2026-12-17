"use client";

import React from "react";
import { CargoSpec, TempReading } from "@/lib/spoilageEngine";

interface Props {
  spec: CargoSpec;
  readings: TempReading[];
}

export function ThermalChart({ spec, readings }: Props) {
  const sorted = [...readings].sort((a, b) => a.hourOffset - b.hourOffset);
  const maxHour = Math.max(1, sorted[sorted.length - 1]?.hourOffset ?? 144);
  const maxTemp = Math.ceil(
    Math.max(spec.criticalBreachTempC + 2, ...sorted.map((r) => r.tempC + 1.5))
  );
  const minTemp = 0;
  const range = Math.max(1, maxTemp - minTemp);

  const left = 36;
  const right = 504;
  const top = 16;
  const bottom = 154;
  const plotW = right - left;
  const plotH = bottom - top;

  const toX = (h: number) => left + (h / maxHour) * plotW;
  const toY = (t: number) => bottom - ((t - minTemp) / range) * plotH;

  const yTicks = [0, Math.round(maxTemp * 0.33), Math.round(maxTemp * 0.66), maxTemp];
  const points = sorted.map((r) => `${toX(r.hourOffset).toFixed(1)},${toY(r.tempC).toFixed(1)}`);
  const linePath = `M ${points.join(" L ")}`;
  const areaPath = `${linePath} L ${toX(sorted[sorted.length - 1].hourOffset).toFixed(1)},${bottom} L ${toX(sorted[0].hourOffset).toFixed(1)},${bottom} Z`;

  const critY = toY(spec.criticalBreachTempC);
  const safeY = toY(spec.maxSafeTempC);
  const peak = sorted.reduce((acc, r) => (r.tempC > acc.tempC ? r : acc), sorted[0]);
  const hasBreach = peak.tempC > spec.criticalBreachTempC;
  const hasWarn = peak.tempC > spec.maxSafeTempC;
  const strokeColor = hasBreach ? "#DC2626" : hasWarn ? "#D97706" : "#0F4C81";

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-semibold text-[#0F172A]">Reefer Thermal Telemetry</h3>
          <p className="text-xs text-[#64748B]">
            Optimal {spec.optimalTempC}°C · Peak {peak.tempC.toFixed(1)}°C at {peak.hourOffset}h
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-medium text-[#64748B]">
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-0.5 bg-[#D97706]" />
            Safe {spec.maxSafeTempC}°C
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-0.5 bg-[#DC2626]" />
            HACCP {spec.criticalBreachTempC}°C
          </span>
        </div>
      </div>

      <svg viewBox="0 0 520 178" className="w-full h-[186px] block">
        <defs>
          <linearGradient id="thermalArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.2" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {yTicks.map((tick) => {
          const y = toY(tick);
          return (
            <g key={tick}>
              <line x1={left} y1={y} x2={right} y2={y} stroke="#F1F5F9" strokeWidth="1" />
              <text
                x={left - 8}
                y={y + 3.5}
                textAnchor="end"
                fill="#94A3B8"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                {tick}°
              </text>
            </g>
          );
        })}

        <line x1={left} y1={safeY} x2={right} y2={safeY} stroke="#D97706" strokeWidth="1" strokeDasharray="4 4" />
        <line x1={left} y1={critY} x2={right} y2={critY} stroke="#DC2626" strokeWidth="1" strokeDasharray="4 4" />

        <path d={areaPath} fill="url(#thermalArea)" />
        <path d={linePath} fill="none" stroke={strokeColor} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

        {sorted.map((r, i) => (
          <circle
            key={i}
            cx={toX(r.hourOffset)}
            cy={toY(r.tempC)}
            r={r === peak ? "4.5" : "3"}
            fill="#FFFFFF"
            stroke={r.tempC > spec.criticalBreachTempC ? "#DC2626" : strokeColor}
            strokeWidth="2.2"
          />
        ))}

        {sorted.map((r, i) => (
          <text
            key={i}
            x={toX(r.hourOffset)}
            y={172}
            textAnchor="middle"
            fill="#94A3B8"
            fontSize="10"
            fontFamily="var(--font-mono)"
          >
            {r.hourOffset}h
          </text>
        ))}
      </svg>
    </div>
  );
}
