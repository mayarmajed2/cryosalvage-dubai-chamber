"use client";

import React from "react";
import { motion } from "framer-motion";

export interface CryoSalvageLogoProps {
  showWordmark?: boolean;
  size?: number;
  animated?: boolean;
}

const EASE_PRECISION: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const CryoSalvageLogo: React.FC<CryoSalvageLogoProps> = ({
  showWordmark = true,
  size = 38,
  animated = true,
}) => {
  const shellGradId = "cryo-shell-grad";
  const pulseInnerGradId = "cryo-pulse-inner-grad";
  const pulseOuterGradId = "cryo-pulse-outer-grad";

  const wordmarkFontSize = Math.round(size * 0.48);
  const gap = Math.round(size * 0.26);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: `${gap}px`,
        userSelect: "none",
      }}
      aria-label="CryoSalvage"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-hidden={showWordmark ? true : undefined}
        aria-label={showWordmark ? undefined : "CryoSalvage mark"}
        style={{ display: "block", flexShrink: 0 }}
      >
        <defs>
          <linearGradient id={shellGradId} x1="10" y1="8" x2="48" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F2F7FF" />
            <stop offset="68%" stopColor="#DCEFFF" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>

          <linearGradient id={pulseInnerGradId} x1="45" y1="23" x2="48" y2="41" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>

          <linearGradient id={pulseOuterGradId} x1="53" y1="23" x2="55" y2="41" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="48%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>

        {/* 1. Architectural open hexagonal C — protective container shell */}
        <motion.path
          d="M 47.5 16.9 L 32 8 L 11 20 L 11 44 L 32 56 L 47.5 47.1"
          stroke={`url(#${shellGradId})`}
          strokeWidth="5"
          strokeLinecap="butt"
          strokeLinejoin="miter"
          strokeMiterlimit="4"
          initial={animated ? { pathLength: 0, opacity: 0 } : false}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.65, ease: EASE_PRECISION }}
        />

        {/* 2. Refrigerated container bulkhead rib */}
        <motion.path
          d="M 18.2 22.5 L 18.2 41.5"
          stroke="#2563EB"
          strokeWidth="2.8"
          strokeLinecap="square"
          initial={animated ? { pathLength: 0, opacity: 0 } : false}
          animate={{ pathLength: 1, opacity: 0.85 }}
          transition={{ duration: 0.42, delay: 0.2, ease: EASE_PRECISION }}
        />

        {/* 3. Precision four-facet ice crystal core */}
        <motion.g
          style={{ transformOrigin: "32px 32px" }}
          initial={animated ? { opacity: 0, scale: 0.86 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.46, delay: 0.28, ease: EASE_PRECISION }}
        >
          <path d="M 32 19.5 L 23.5 32 L 32 32 Z" fill="#F2F7FF" />
          <path d="M 32 19.5 L 40.5 32 L 32 32 Z" fill="#06B6D4" />
          <path d="M 23.5 32 L 32 44.5 L 32 32 Z" fill="#06B6D4" fillOpacity="0.72" />
          <path d="M 40.5 32 L 32 44.5 L 32 32 Z" fill="#2563EB" />
        </motion.g>

        {/* 4. Rescue / recovery telemetry signal pulse arcs */}
        <motion.path
          d="M 45.4 24.25 A 15.5 15.5 0 0 1 45.4 39.75"
          stroke={`url(#${pulseInnerGradId})`}
          strokeWidth="3.8"
          strokeLinecap="round"
          initial={animated ? { pathLength: 0, opacity: 0 } : false}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.36, delay: 0.42, ease: EASE_PRECISION }}
        />

        <motion.path
          d="M 53.6 24.1 A 23 23 0 0 1 53.6 39.9"
          stroke={`url(#${pulseOuterGradId})`}
          strokeWidth="3.6"
          strokeLinecap="round"
          initial={animated ? { pathLength: 0, opacity: 0 } : false}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.34, delay: 0.56, ease: EASE_PRECISION }}
        />
      </svg>

      {showWordmark && (
        <motion.span
          dir="ltr"
          initial={animated ? { opacity: 0, x: -6 } : false}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.38, ease: EASE_PRECISION }}
          className="font-display"
          style={{
            fontSize: `${wordmarkFontSize}px`,
            lineHeight: 1,
            letterSpacing: "-0.03em",
            fontWeight: 700,
            display: "inline-flex",
            alignItems: "baseline",
          }}
        >
          <span style={{ color: "#F2F7FF" }}>Cryo</span>
          <span style={{ color: "#06B6D4" }}>Salvage</span>
        </motion.span>
      )}
    </div>
  );
};

export default CryoSalvageLogo;
