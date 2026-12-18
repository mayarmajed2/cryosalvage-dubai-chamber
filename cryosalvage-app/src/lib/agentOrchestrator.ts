import { ContainerScenario } from "./mockContainers";
import { evaluateSpoilageAndHACCP, SpoilageAssessment } from "./spoilageEngine";

export interface AgentTraceStep {
  id: string;
  agentName: string;
  toolUsed: string;
  status: "completed" | "blocked" | "awaiting_hitl";
  durationMs: number;
  summary: string;
  details: string;
}

export interface AuctionBid {
  id: string;
  buyerName: string;
  location: string;
  distanceKm: number;
  channel: "Standing Auto-Bid Floor" | "WhatsApp AI Negotiation (AR)" | "WhatsApp AI Negotiation (EN)" | "WhatsApp AI Negotiation (UR/HI)";
  bidUsd: number;
  pickupEtaHours: number;
  messageSnippet: string;
  isWinner: boolean;
}

export interface RescuePlan {
  runId: string;
  timestampIso: string;
  container: ContainerScenario;
  spoilage: SpoilageAssessment;
  trace: AgentTraceStep[];
  bids: AuctionBid[];
  winningBid: AuctionBid;
  financials: {
    letSpoilTotalLossUsd: number;
    salvageRecoveredUsd: number;
    cryoSalvageFeeUsd: number;
    netInsurerClaimWithoutRescueUsd: number;
    netInsurerClaimWithRescueUsd: number;
    insurerSavingsUsd: number;
    ownerNetGainVsSpoilUsd: number;
    co2eSavedTons: number;
  };
  sueAndLaborNotice: string;
  mirsal2AmendmentPacket: Record<string, string | number | boolean>;
  auditHash: string;
}

function generatePseudoSha256(seed: string): string {
  let h1 = 0xdeadbeef ^ seed.length;
  let h2 = 0x41c6ce57 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const part1 = (h1 >>> 0).toString(16).padStart(8, "0");
  const part2 = (h2 >>> 0).toString(16).padStart(8, "0");
  return `sha256:${part1}${part2}${(h1 ^ h2 >>> 0).toString(16).padStart(8, "0")}9f4a2c8e1d7b`;
}

export function runAutonomousRescueOrchestrator(
  container: ContainerScenario,
  customDelayHours?: number
): RescuePlan {
  const effectiveDelay = customDelayHours ?? container.delayHours;
  const effectiveContainer = { ...container, delayHours: effectiveDelay };
  const spoilage = evaluateSpoilageAndHACCP(
    effectiveContainer.spec,
    effectiveContainer.readings,
    effectiveDelay
  );

  const nowIso = "2026-12-18T10:30:00.000Z";
  const deterministicCode =
    effectiveContainer.containerNo
      .split("")
      .reduce((acc, ch) => acc + ch.charCodeAt(0), effectiveDelay) % 9000 + 1000;
  const runId = `CS-${effectiveContainer.containerNo.slice(0, 4)}-${deterministicCode}`;

  // Build grade-compliant auction bids
  let bids: AuctionBid[] = [];
  if (spoilage.safetyGrade === "GRADE_A") {
    const baseVal = effectiveContainer.spec.cargoValueUsd;
    bids = [
      {
        id: "bid-1",
        buyerName: "Al Aweer Fresh Wholesale Co-op",
        location: "Al Aweer Central Fruit & Veg Market",
        distanceKm: 34,
        channel: "Standing Auto-Bid Floor",
        bidUsd: Math.round(baseVal * 0.51),
        pickupEtaHours: 3,
        messageSnippet: "[Auto-Bid Floor Triggered in 4.2s] Standing bid 51% wholesale for Grade-A produce >15T.",
        isWinner: false,
      },
      {
        id: "bid-2",
        buyerName: "Emirates Hospitality & Catering Group",
        location: "Dubai Investment Park (DIP)",
        distanceKm: 18,
        channel: "WhatsApp AI Negotiation (EN)",
        bidUsd: Math.round(baseVal * 0.6),
        pickupEtaHours: 2.5,
        messageSnippet: "Confirmed 20T Grade-A intake for 14 hotel kitchens. Binding offer at 60% invoice value if cleared today.",
        isWinner: true,
      },
      {
        id: "bid-3",
        buyerName: "مؤسسة الفجر لتجارة الخضار والفواكه",
        location: "سوق العوير المركزي — بوابة 4",
        distanceKm: 34,
        channel: "WhatsApp AI Negotiation (AR)",
        bidUsd: Math.round(baseVal * 0.56),
        pickupEtaHours: 2,
        messageSnippet: "جاهزين نستلم الحاوية كاملة خلال ساعتين بشاحناتنا المبردة بسعر 56% بعد مراجعة تقرير الحرارة.",
        isWinner: false,
      },
    ];
  } else if (spoilage.safetyGrade === "GRADE_B") {
    const baseVal = effectiveContainer.spec.cargoValueUsd;
    bids = [
      {
        id: "bid-b1",
        buyerName: "Al Rawabi / Gulf Cold-Press Juices LLC",
        location: "Al Khawaneej / Dubai Industrial City",
        distanceKm: 22,
        channel: "Standing Auto-Bid Floor",
        bidUsd: Math.round(baseVal * 0.44),
        pickupEtaHours: 4,
        messageSnippet: "[Auto-Bid Floor Triggered in 6.1s] Licensed pasteurization line ready. Binding bid pending DM surveyor cert.",
        isWinner: true,
      },
      {
        id: "bid-b2",
        buyerName: "شركة ديرة للتصنيع الغذائي والعصائر",
        location: "المنطقة الصناعية — جبل علي",
        distanceKm: 11,
        channel: "WhatsApp AI Negotiation (AR)",
        bidUsd: Math.round(baseVal * 0.39),
        pickupEtaHours: 2,
        messageSnippet: "نقبل شحنة Grade-B للبسترة الفورية بشرط شهادة فحص بلدية دبي.",
        isWinner: false,
      },
    ];
  } else {
    // GRADE_C: Hard blocked from human food chain! Biofuel / Composting only.
    const baseVal = effectiveContainer.spec.cargoValueUsd;
    bids = [
      {
        id: "bid-c1",
        buyerName: "Neutral Fuels / Tadweer Bio-Feedstock UAE",
        location: "Dubai Industrial City Bio-Plant",
        distanceKm: 19,
        channel: "Standing Auto-Bid Floor",
        bidUsd: Math.round(baseVal * 0.07),
        pickupEtaHours: 5,
        messageSnippet: "[HACCP Grade-C Protocol] Verified non-human biofuel & organic composting intake. Eliminates $8,500 landfill disposal fee.",
        isWinner: true,
      },
    ];
  }

  const winningBid = bids.find((b) => b.isWinner) ?? bids[0];

  // Financial P&L Calculations
  const cargoVal = effectiveContainer.spec.cargoValueUsd;
  const disposalFee = effectiveContainer.spec.disposalFeeUsd;
  const deductible = effectiveContainer.deductibleUsd;
  const letSpoilTotalLossUsd = cargoVal + disposalFee;

  const salvageRecoveredUsd = winningBid.bidUsd;
  const cryoSalvageFeeUsd = Math.round(salvageRecoveredUsd * 0.045); // 4.5% success fee
  const netSalvageAfterFee = salvageRecoveredUsd - cryoSalvageFeeUsd;

  const netInsurerClaimWithoutRescueUsd = Math.max(0, cargoVal + disposalFee - deductible);
  const netInsurerClaimWithRescueUsd = Math.max(0, cargoVal - netSalvageAfterFee - deductible);
  const insurerSavingsUsd = Math.max(
    0,
    netInsurerClaimWithoutRescueUsd - netInsurerClaimWithRescueUsd
  );
  const ownerNetGainVsSpoilUsd = disposalFee + Math.min(deductible, netSalvageAfterFee);

  const sueAndLaborNotice = `FORMAL NOTICE OF LOSS MITIGATION (INSTITUTE CARGO CLAUSES (A) — CLAUSE 16 "SUE & LABOR")
Date: ${nowIso}
Policy No: ${effectiveContainer.policyNumber} | Insurer: ${effectiveContainer.insurerName}
Assured: ${effectiveContainer.cargoOwnerName}
Container / B/L: ${effectiveContainer.containerNo} / ${effectiveContainer.billOfLadingNo}
Vessel: ${effectiveContainer.vesselName} (${effectiveContainer.imoNumber})

1. INCIDENT SUMMARY:
Cargo (${effectiveContainer.spec.commodity}, ${effectiveContainer.spec.weightTons}MT, Insured Value $${cargoVal.toLocaleString()}) experienced a ${effectiveDelay}h delay at ${effectiveContainer.currentLocation} (${effectiveContainer.delayReason}).

2. DETERMINISTIC BIOLOGICAL & HACCP ASSESSMENT:
- Q10 Remaining Useful Life: ${spoilage.remainingUsefulLifeHours}h (Fails Tier-1 Retail Spec of ${effectiveContainer.spec.retailMinRemainingHours}h).
- Dubai Municipality HACCP Grade: ${spoilage.safetyLabel}.
- Human Consumption Permitted: ${spoilage.humanConsumptionAllowed ? "YES (within grade restrictions)" : "NO — HARD BLOCKED (Biofuel/Compost Only)"}.

3. PROPOSED MITIGATION ACTION (AWAITING DUAL-KEY HITL APPROVAL):
Accept binding local distress offer from ${winningBid.buyerName} (${winningBid.location}) for $${salvageRecoveredUsd.toLocaleString()} (Pickup ETA: ${winningBid.pickupEtaHours}h).
- Projected Total Loss if Unmitigated: $${letSpoilTotalLossUsd.toLocaleString()} (incl. $${disposalFee.toLocaleString()} landfill disposal).
- Net Insurer Claim Reduction: $${insurerSavingsUsd.toLocaleString()} saved immediately.
- Environmental Impact: ${spoilage.co2eAtRiskTons} metric tons CO2e methane waste avoided.`;

  const mirsal2AmendmentPacket = {
    system: "Dubai Customs — Mirsal 2 Declaration Amendment Draft",
    amendmentType: spoilage.humanConsumptionAllowed
      ? "TRANSIT_TO_LOCAL_CONSUMPTION_CONSIGNEE_CHANGE"
      : "CONTROLLED_NON_FOOD_BIOFUEL_DIVERSION",
    billOfLading: effectiveContainer.billOfLadingNo,
    containerNo: effectiveContainer.containerNo,
    hsCode12DigitGCC: effectiveContainer.hsCode,
    originalConsignee: effectiveContainer.destinationBuyer,
    amendedConsignee: winningBid.buyerName,
    deliveryDestination: winningBid.location,
    declaredSalvageValueUSD: salvageRecoveredUsd,
    haccpSafetyGrade: spoilage.safetyGrade,
    dubaiMunicipalitySurveyorFlag: spoilage.dmSurveyorRequired,
    localReeferTruckSlot: `JAFZA-GATE4-SLOT-${(deterministicCode % 899) + 100}`,
    status: "READY_FOR_CUSTOMS_BROKER_UPLOAD_POST_HITL",
  };

  const trace: AgentTraceStep[] = [
    {
      id: "step-1",
      agentName: "Deterministic Spoilage & HACCP Engine",
      toolUsed: "evaluateSpoilageAndHACCP(Q10, DM_HACCP_Rules)",
      status: spoilage.safetyGrade === "GRADE_C" ? "blocked" : "completed",
      durationMs: 140,
      summary: `${spoilage.safetyGrade} — ${spoilage.remainingUsefulLifeHours}h RUL (${spoilage.shelfLifePctRemaining}% left)`,
      details: spoilage.deterministicRuleLog.join(" "),
    },
    {
      id: "step-2",
      agentName: "Marine Policy & Legal Agent",
      toolUsed: "parseInsurancePolicy(Clause_16_Sue_And_Labor)",
      status: "completed",
      durationMs: 820,
      summary: `Extracted Clause 16 (Sue & Labor) from ${effectiveContainer.policyNumber}`,
      details: `Verified $${deductible.toLocaleString()} deductible and drafted formal Loss Mitigation Notice for ${effectiveContainer.insurerName}.`,
    },
    {
      id: "step-3",
      agentName: "Multi-Lingual Port Auction Agent",
      toolUsed: "dispatchWhatsAppRFQ(Al_Aweer_50km_Radius, StandingFloor)",
      status: "completed",
      durationMs: 1640,
      summary: `Collected ${bids.length} binding bids — Top Bid: $${salvageRecoveredUsd.toLocaleString()} (${winningBid.buyerName})`,
      details: spoilage.humanConsumptionAllowed
        ? `Ran simultaneous Arabic/English WhatsApp negotiations + instant Standing Auto-Bid Floor restricted to ${spoilage.allowedBuyerChannels.join(", ")}.`
        : `Human food buyers HARD BLOCKED. Routed exclusively to certified UAE Biofuel/Composting offtaker to eliminate $${disposalFee.toLocaleString()} disposal fee.`,
    },
    {
      id: "step-4",
      agentName: "Dubai Customs (Mirsal-2) & Logistics Agent",
      toolUsed: "draftMirsal2Amendment(HS_12_Digit, ReeferSlot)",
      status: "completed",
      durationMs: 610,
      summary: `Pre-staged Mirsal-2 Consignee Amendment & Jebel Ali Gate-4 Truck Slot`,
      details: `Converted consignee to ${winningBid.buyerName} (HS ${effectiveContainer.hsCode}); Dubai Municipality surveyor flag = ${spoilage.dmSurveyorRequired ? "REQUIRED" : "STANDARD"}.`,
    },
    {
      id: "step-5",
      agentName: "Dual-Key HITL Governance Gate",
      toolUsed: "pauseForDualKeySignOff(CargoOwner, MarineInsurer)",
      status: "awaiting_hitl",
      durationMs: 50,
      summary: "Paused — Awaiting 1-Click Approval from Cargo Owner & Marine Insurer",
      details: "No sale binds and no customs/insurance filing transmits until both parties cryptographically sign off.",
    },
  ];

  const auditHash = generatePseudoSha256(
    `${runId}|${effectiveContainer.containerNo}|${salvageRecoveredUsd}|${spoilage.safetyGrade}|${nowIso}`
  );

  return {
    runId,
    timestampIso: nowIso,
    container: effectiveContainer,
    spoilage,
    trace,
    bids,
    winningBid,
    financials: {
      letSpoilTotalLossUsd,
      salvageRecoveredUsd,
      cryoSalvageFeeUsd,
      netInsurerClaimWithoutRescueUsd,
      netInsurerClaimWithRescueUsd,
      insurerSavingsUsd,
      ownerNetGainVsSpoilUsd,
      co2eSavedTons: spoilage.co2eAtRiskTons,
    },
    sueAndLaborNotice,
    mirsal2AmendmentPacket,
    auditHash,
  };
}
