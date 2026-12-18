/**
 * Centralized CryoSalvage Brand Design Tokens
 * Single source of truth shared across Landing (/), Live Agent Preview, Impact, and Mission Control (/demo).
 */
export const CRYOSALVAGE_TOKENS = {
  colors: {
    oceanNavy: "#081D3F",
    oceanNavyDeep: "#061530",
    iceWhite: "#F2F7FF",
    glacierBlue: "#DCEEFE",
    surfaceWhite: "#FFFFFF",
    borderIce: "#C5DDFA",
    royalBlue: "#2563EB",
    crystalCyan: "#06B6D4",
    freshEmerald: "#10B981",
    warningAmber: "#F59E0B",
    dangerRed: "#EF4444",
    textNavy: "#081D3F",
    textMuted: "#47607E",
    textLight: "#F2F7FF",
    textLightMuted: "#DCEEFE",
  },
  motion: {
    easePrecision: [0.22, 1, 0.36, 1] as [number, number, number, number],
  },
} as const;
