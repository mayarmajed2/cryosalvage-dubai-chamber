export type SafetyGrade = "GRADE_A" | "GRADE_B" | "GRADE_C";

export interface TempReading {
  hourOffset: number;
  tempC: number;
  humidityPct?: number;
}

export interface CargoSpec {
  commodity: string;
  weightTons: number;
  cargoValueUsd: number;
  optimalTempC: number;
  maxSafeTempC: number;
  criticalBreachTempC: number;
  q10Factor: number;
  baselineShelfLifeHours: number;
  retailMinRemainingHours: number;
  co2FactorPerTon: number;
  disposalFeeUsd: number;
}

export interface SpoilageAssessment {
  effectiveAgedHours: number;
  remainingUsefulLifeHours: number;
  shelfLifePctRemaining: number;
  maxRecordedTempC: number;
  hoursAboveMaxSafe: number;
  hoursAboveCritical: number;
  passesRetailSpec: boolean;
  safetyGrade: SafetyGrade;
  safetyLabel: string;
  allowedBuyerChannels: string[];
  humanConsumptionAllowed: boolean;
  dmSurveyorRequired: boolean;
  co2eAtRiskTons: number;
  deterministicRuleLog: string[];
}

/**
 * Deterministic Arrhenius/Q10 biological shelf-life decay & Dubai Municipality HACCP engine.
 * Zero LLM involvement — 100% reproducible, auditable food-safety math.
 */
export function evaluateSpoilageAndHACCP(
  spec: CargoSpec,
  readings: TempReading[],
  portDelayHours: number
): SpoilageAssessment {
  const ruleLog: string[] = [];
  let effectiveAgedHours = 0;
  let maxRecordedTempC = -99;
  let hoursAboveMaxSafe = 0;
  let hoursAboveCritical = 0;

  // Sort readings chronologically
  const sorted = [...readings].sort((a, b) => a.hourOffset - b.hourOffset);

  for (let i = 0; i < sorted.length; i++) {
    const r = sorted[i];
    const dt = i === 0 ? 4 : Math.max(1, r.hourOffset - sorted[i - 1].hourOffset);

    if (r.tempC > maxRecordedTempC) {
      maxRecordedTempC = r.tempC;
    }
    if (r.tempC > spec.maxSafeTempC) {
      hoursAboveMaxSafe += dt;
    }
    if (r.tempC > spec.criticalBreachTempC) {
      hoursAboveCritical += dt;
    }

    // Q10 decay rate multiplier: R(T) = Q10 ^ ((T - T_opt) / 10)
    const tempDelta = Math.max(0, r.tempC - spec.optimalTempC);
    const decayRate = Math.pow(spec.q10Factor, tempDelta / 10);
    effectiveAgedHours += dt * decayRate;
  }

  // Project additional aging during the pending port delay at latest container temp
  const latestTemp = sorted.length > 0 ? sorted[sorted.length - 1].tempC : spec.optimalTempC;
  const delayDecayRate = Math.pow(
    spec.q10Factor,
    Math.max(0, latestTemp - spec.optimalTempC) / 10
  );
  const projectedDelayAging = portDelayHours * delayDecayRate;
  effectiveAgedHours += projectedDelayAging;

  const remainingUsefulLifeHours = Math.max(
    0,
    Math.round(spec.baselineShelfLifeHours - effectiveAgedHours)
  );
  const shelfLifePctRemaining = Math.max(
    0,
    Math.min(100, Math.round((remainingUsefulLifeHours / spec.baselineShelfLifeHours) * 100))
  );
  const passesRetailSpec = remainingUsefulLifeHours >= spec.retailMinRemainingHours;

  ruleLog.push(
    `Q10 Decay Model (Q10=${spec.q10Factor}, T_opt=${spec.optimalTempC}°C): Effective age = ${Math.round(effectiveAgedHours)}h / ${spec.baselineShelfLifeHours}h baseline.`
  );
  ruleLog.push(
    `Peak Temp = ${maxRecordedTempC.toFixed(1)}°C | Above Max Safe (${spec.maxSafeTempC}°C) = ${hoursAboveMaxSafe}h | Above Critical (${spec.criticalBreachTempC}°C) = ${hoursAboveCritical}h.`
  );

  // HARD HACCP & DUBAI MUNICIPALITY FOOD SAFETY GUARDRAIL
  let safetyGrade: SafetyGrade;
  let safetyLabel: string;
  let allowedBuyerChannels: string[];
  let humanConsumptionAllowed: boolean;
  let dmSurveyorRequired: boolean;

  if (hoursAboveCritical >= 4 || remainingUsefulLifeHours < 18) {
    safetyGrade = "GRADE_C";
    safetyLabel = "GRADE C — HARD BLOCKED (Non-Human Biofuel / Compost Only)";
    allowedBuyerChannels = ["Biofuel & Organic Composting Recyclers", "Industrial Feedstock"];
    humanConsumptionAllowed = false;
    dmSurveyorRequired = true;
    ruleLog.push(
      `[HARD GUARDRAIL TRIGGERED] Critical thermal breach (${hoursAboveCritical}h > ${spec.criticalBreachTempC}°C) or RUL < 18h. Human food buyers strictly blocked per Dubai Municipality HACCP.`
    );
  } else if (hoursAboveMaxSafe > 0 || remainingUsefulLifeHours < 42) {
    safetyGrade = "GRADE_B";
    safetyLabel = "GRADE B — Pasteurized Food Processing Only (DM Inspection Required)";
    allowedBuyerChannels = ["Licensed UAE Juice & Food Processors", "Industrial Thermal Kitchens"];
    humanConsumptionAllowed = true;
    dmSurveyorRequired = true;
    ruleLog.push(
      `[GRADE B ROUTING] Minor thermal excursion (${hoursAboveMaxSafe}h > ${spec.maxSafeTempC}°C). Restricted to licensed thermal/pasteurization processors pending Dubai Municipality / SGS clearance.`
    );
  } else {
    safetyGrade = "GRADE_A";
    safetyLabel = "GRADE A — Safe Human Consumption (Al Aweer Wholesale & Hospitality)";
    allowedBuyerChannels = [
      "Al Aweer Central Market Wholesalers",
      "Dubai 5-Star Hospitality & Catering Groups",
      "UAE Food Processors",
    ];
    humanConsumptionAllowed = true;
    dmSurveyorRequired = false;
    ruleLog.push(
      `[GRADE A CLEARED] Cold chain intact. Fails Tier-1 supermarket spec (${remainingUsefulLifeHours}h < ${spec.retailMinRemainingHours}h), cleared for rapid Al Aweer & hospitality salvage.`
    );
  }

  const co2eAtRiskTons = Number((spec.weightTons * spec.co2FactorPerTon).toFixed(1));

  return {
    effectiveAgedHours: Math.round(effectiveAgedHours),
    remainingUsefulLifeHours,
    shelfLifePctRemaining,
    maxRecordedTempC: Number(maxRecordedTempC.toFixed(1)),
    hoursAboveMaxSafe,
    hoursAboveCritical,
    passesRetailSpec,
    safetyGrade,
    safetyLabel,
    allowedBuyerChannels,
    humanConsumptionAllowed,
    dmSurveyorRequired,
    co2eAtRiskTons,
    deterministicRuleLog: ruleLog,
  };
}

/**
 * Parse a simple CSV of reefer telemetry: "hourOffset,tempC,humidityPct"
 */
export function parseReeferCsv(csvText: string): TempReading[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const readings: TempReading[] = [];

  for (const line of lines) {
    if (line.toLowerCase().startsWith("hour")) continue;
    const parts = line.split(",").map((p) => Number(p.trim()));
    if (parts.length >= 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
      readings.push({
        hourOffset: parts[0],
        tempC: parts[1],
        humidityPct: parts[2] && !Number.isNaN(parts[2]) ? parts[2] : 88,
      });
    }
  }
  return readings;
}
