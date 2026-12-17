import { NextResponse } from "next/server";
import { JEBEL_ALI_CONTAINERS, ContainerScenario } from "@/lib/mockContainers";
import { parseReeferCsv } from "@/lib/spoilageEngine";
import { runAutonomousRescueOrchestrator, RescuePlan } from "@/lib/agentOrchestrator";

export interface WhatsAppMessage {
  id: string;
  sender: "agent" | "buyer";
  buyerName: string;
  lang: "EN" | "AR";
  text: string;
  time: string;
  bidAmountUsd?: number;
}

export interface AgentApiResponse {
  reply: string;
  activeTab: "whatsapp" | "map" | "docs" | "settlement";
  toolCalls: { name: string; status: "done" | "blocked"; detail: string }[];
  plan: RescuePlan;
  whatsappThread: WhatsAppMessage[];
  counterOfferAccepted?: boolean;
}

function buildInitialWhatsAppThread(plan: RescuePlan): WhatsAppMessage[] {
  const { container, spoilage, bids } = plan;
  const baseTime = new Date();
  const fmt = (offsetMin: number) => {
    const d = new Date(baseTime.getTime() + offsetMin * 60000);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  if (spoilage.safetyGrade === "GRADE_C") {
    return [
      {
        id: "wa-1",
        sender: "agent",
        buyerName: "HACCP Guardrail System",
        lang: "EN",
        text: `[AUTO-BLOCK] ${container.containerNo} (${container.spec.commodity}) breached critical temp (${spoilage.maxRecordedTempC}°C). Human food buyers excluded per Dubai Municipality HACCP. Routing RFQ strictly to certified Biofuel / Composting recyclers.`,
        time: fmt(0),
      },
      {
        id: "wa-2",
        sender: "buyer",
        buyerName: bids[0].buyerName,
        lang: "EN",
        text: `Received Grade-C Bio-Feedstock manifest (${container.spec.weightTons}MT). We can take full container at $${bids[0].bidUsd.toLocaleString()} and waive landfill disposal ($${container.spec.disposalFeeUsd.toLocaleString()} saved). Tanker ready in ${bids[0].pickupEtaHours}h.`,
        time: fmt(1),
        bidAmountUsd: bids[0].bidUsd,
      },
    ];
  }

  const msgs: WhatsAppMessage[] = [
    {
      id: "wa-1",
      sender: "agent",
      buyerName: "Broadcast (Al Aweer & DIP — 50km)",
      lang: "EN",
      text: `URGENT SALVAGE RFQ · ${container.containerNo} at ${container.terminal}\nCargo: ${container.spec.commodity} (${container.spec.weightTons}MT)\nVerified HACCP: ${spoilage.safetyGrade} · Safe RUL: ${spoilage.remainingUsefulLifeHours}h\nReply with binding offer & reefer pickup ETA.`,
      time: fmt(0),
    },
  ];

  bids.forEach((b, idx) => {
    const isAr = b.channel.includes("(AR)");
    msgs.push({
      id: `wa-b-${idx}`,
      sender: "buyer",
      buyerName: b.buyerName,
      lang: isAr ? "AR" : "EN",
      text: b.messageSnippet,
      time: fmt(idx + 1),
      bidAmountUsd: b.bidUsd,
    });
  });

  return msgs;
}

function detectContainer(message: string, currentId?: string): ContainerScenario {
  const m = message.toLowerCase();
  if (m.includes("salmon") || m.includes("grade c") || m.includes("hlxu") || m.includes("سلمون") || m.includes("سمك")) {
    return JEBEL_ALI_CONTAINERS[2];
  }
  if (m.includes("orange") || m.includes("mango") || m.includes("citrus") || m.includes("cmau") || m.includes("grade b") || m.includes("برتقال") || m.includes("مانجو")) {
    return JEBEL_ALI_CONTAINERS[1];
  }
  if (m.includes("avocado") || m.includes("berr") || m.includes("msku") || m.includes("grade a") || m.includes("أفوكادو") || m.includes("فراولة")) {
    return JEBEL_ALI_CONTAINERS[0];
  }
  return JEBEL_ALI_CONTAINERS.find((c) => c.id === currentId) ?? JEBEL_ALI_CONTAINERS[0];
}

function extractNumber(text: string): number | null {
  const match = text.replace(/,/g, "").match(/(\d+(\.\d+)?)\s*(k|K)?/);
  if (!match) return null;
  const val = parseFloat(match[1]);
  return match[3] ? Math.round(val * 1000) : Math.round(val);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      message = "",
      containerId,
      delayHours,
      customCsv,
      currentPlan,
      currentWhatsapp,
      geminiApiKey,
    } = body as {
      message: string;
      containerId?: string;
      delayHours?: number;
      customCsv?: string;
      currentPlan?: RescuePlan;
      currentWhatsapp?: WhatsAppMessage[];
      geminiApiKey?: string;
    };

    const isArabic = /[\u0600-\u06FF]/.test(message);
    const lower = message.toLowerCase();

    // 1. Check if user is asking for a LIVE COUNTER-OFFER negotiation!
    const isCounterOffer =
      currentPlan &&
      (lower.includes("counter") ||
        lower.includes("negotiate") ||
        lower.includes("ask for") ||
        lower.includes("push") ||
        lower.includes("higher") ||
        lower.includes("فاوض") ||
        lower.includes("اطلب") ||
        lower.includes("زود") ||
        lower.includes("ارفع السعر"));

    if (isCounterOffer && currentPlan) {
      const topBid = currentPlan.winningBid;
      const requested = extractNumber(message);
      const targetUsd =
        requested && requested > topBid.bidUsd
          ? Math.min(requested, Math.round(currentPlan.container.spec.cargoValueUsd * 0.72))
          : Math.round(topBid.bidUsd * 1.07);

      const settledUsd = Math.round((topBid.bidUsd + targetUsd) / 2);
      const gain = settledUsd - topBid.bidUsd;
      const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      const updatedBids = currentPlan.bids.map((b) =>
        b.isWinner ? { ...b, bidUsd: settledUsd } : b
      );
      const updatedWinner = { ...topBid, bidUsd: settledUsd };
      const newFee = Math.round(settledUsd * 0.045);
      const netSalvage = settledUsd - newFee;
      const newClaim = Math.max(
        0,
        currentPlan.container.spec.cargoValueUsd - netSalvage - currentPlan.container.deductibleUsd
      );
      const newSavings = Math.max(
        0,
        currentPlan.financials.netInsurerClaimWithoutRescueUsd - newClaim
      );

      const updatedPlan: RescuePlan = {
        ...currentPlan,
        bids: updatedBids,
        winningBid: updatedWinner,
        financials: {
          ...currentPlan.financials,
          salvageRecoveredUsd: settledUsd,
          cryoSalvageFeeUsd: newFee,
          netInsurerClaimWithRescueUsd: newClaim,
          insurerSavingsUsd: newSavings,
        },
      };

      const thread: WhatsAppMessage[] = [
        ...(currentWhatsapp ?? buildInitialWhatsAppThread(currentPlan)),
        {
          id: `wa-co-${Date.now()}`,
          sender: "agent",
          buyerName: topBid.buyerName,
          lang: "EN",
          text: `Counter-offer for ${currentPlan.container.containerNo}: We have competing Al Aweer interest and verified ${currentPlan.spoilage.remainingUsefulLifeHours}h remaining shelf life. Can you close immediately at $${targetUsd.toLocaleString()} with Gate-4 priority clearance?`,
          time: nowStr,
        },
        {
          id: `wa-co-reply-${Date.now() + 1}`,
          sender: "buyer",
          buyerName: topBid.buyerName,
          lang: "EN",
          text: `Deal if Mirsal-2 clears within 2 hours. Best & final binding offer raised to $${settledUsd.toLocaleString()} (+$${gain.toLocaleString()}). Ready to dispatch reefer truck.`,
          time: nowStr,
          bidAmountUsd: settledUsd,
        },
      ];

      const reply = isArabic
        ? `تفاوضت فوراً مع **${topBid.buyerName}** على الواتساب ورفعت العرض من **$${topBid.bidUsd.toLocaleString()}** إلى **$${settledUsd.toLocaleString()}** (زيادة صافية **+$${gain.toLocaleString()}**!).\n\nتم تحديث كارت التسوية وتقليل مطالبة شركة التأمين إلى **$${newClaim.toLocaleString()}**. شوف محادثة الواتساب على اليمين، ولو موافق نقدر نوقّع الموافقة المزدوجة دلوقتي.`
        : `I just negotiated directly with **${topBid.buyerName}** on WhatsApp and pushed their binding offer from **$${topBid.bidUsd.toLocaleString()}** up to **$${settledUsd.toLocaleString()}** (**+$${gain.toLocaleString()}** extra recovery).\n\nYour Dual-Key settlement card is updated—insurer net claim drops to **$${newClaim.toLocaleString()}**. Review the live WhatsApp thread on the right and sign off whenever ready.`;

      return NextResponse.json({
        reply,
        activeTab: "whatsapp",
        toolCalls: [
          {
            name: "sendWhatsAppCounterOffer",
            status: "done",
            detail: `Pushed ${topBid.buyerName} to $${settledUsd.toLocaleString()} (+$${gain.toLocaleString()})`,
          },
          {
            name: "recalculateSettlementPnL",
            status: "done",
            detail: `Updated insurer savings to $${newSavings.toLocaleString()}`,
          },
        ],
        plan: updatedPlan,
        whatsappThread: thread,
        counterOfferAccepted: true,
      } satisfies AgentApiResponse);
    }

    // 2. Detect delay override in message (e.g., "delay 96 hours" or "تأخير 90 ساعة")
    let effectiveDelay = delayHours;
    if (lower.includes("delay") || lower.includes("hour") || lower.includes("تأخير") || lower.includes("ساعة")) {
      const num = extractNumber(message);
      if (num && num >= 6 && num <= 200) {
        effectiveDelay = num;
      }
    }

    // 3. Run full deterministic Q10/HACCP + Multi-Agent Orchestrator
    let container = detectContainer(message, containerId);
    if (customCsv && customCsv.trim().length > 0) {
      const parsed = parseReeferCsv(customCsv);
      if (parsed.length > 0) {
        container = { ...container, readings: parsed };
      }
    }

    const plan = runAutonomousRescueOrchestrator(container, effectiveDelay);
    const whatsappThread = buildInitialWhatsAppThread(plan);

    // Choose best right-hand tab based on user's request
    let activeTab: AgentApiResponse["activeTab"] = "whatsapp";
    if (lower.includes("map") || lower.includes("temp") || lower.includes("خريطة") || lower.includes("حرارة")) {
      activeTab = "map";
    } else if (lower.includes("customs") || lower.includes("mirsal") || lower.includes("policy") || lower.includes("جمارك") || lower.includes("تأمين")) {
      activeTab = "docs";
    } else if (lower.includes("approve") || lower.includes("settle") || lower.includes("موافقة")) {
      activeTab = "settlement";
    }

    // Build natural, crisp agent response (optionally enhanced by live Gemini API if user provided a key!)
    let reply = "";
    if (plan.spoilage.safetyGrade === "GRADE_C") {
      reply = isArabic
        ? `⚠️ **تم تفعيل حظر سلامة الغذاء (Dubai Municipality HACCP — Grade C)** على الحاوية **${container.containerNo}** (${container.spec.commodity}).\n\nالحرارة وصلت لـ **${plan.spoilage.maxRecordedTempC}°C**، فالكود الرياضي منع تماماً عرضها لأي مشتري أغذية بشرية. بدل ما ندفع **$${container.spec.disposalFeeUsd.toLocaleString()}** رسوم إعدام، حوّلتها فوراً لشركة **${plan.winningBid.buyerName}** كوقود حيوي وسماد عضوي بعرض **$${plan.winningBid.bidUsd.toLocaleString()}** ووفّرنا **${plan.financials.co2eSavedTons} طن CO₂e**.\n\nملف التأمين والجمارك جاهزين للموافقة المزدوجة.`
        : `⚠️ **Hard Food-Safety Block Triggered (DM HACCP Grade C)** on **${container.containerNo}** (${container.spec.commodity}).\n\nPeak temperature hit **${plan.spoilage.maxRecordedTempC}°C**, so the deterministic safety guardrail **hard-blocked all human food buyers**. Instead of paying **$${container.spec.disposalFeeUsd.toLocaleString()}** in landfill disposal fees, I routed the container to **${plan.winningBid.buyerName}** for biofuel/composting at **$${plan.winningBid.bidUsd.toLocaleString()}**, preventing **${plan.financials.co2eSavedTons}t CO₂e**.\n\nBoth the Sue & Labor notice and Mirsal-2 diversion packet are ready for Dual-Key approval.`;
    } else {
      reply = isArabic
        ? `فحصت الحاوية **${container.containerNo}** (${container.spec.commodity}) في **${container.terminal}** بتأخير **${plan.container.delayHours} ساعة**.\n\n• **التقييم الرياضي (Q10/HACCP):** باقي **${plan.spoilage.remainingUsefulLifeHours} ساعة** صلاحية آمنة (**${plan.spoilage.safetyGrade}** — مش هتلحق السوبرماركت، لكن صالحة للإنقاذ الفوري).\n• **مزاد الواتساب (نطاق 50 كم):** جمعت **${plan.bids.length} عروض ملزمة**؛ أعلى عرض من **${plan.winningBid.buyerName}** بقيمة **$${plan.winningBid.bidUsd.toLocaleString()}** (استلام خلال ${plan.winningBid.pickupEtaHours} ساعات).\n• **التأمين والجمارك:** استخرجت بند *Sue & Labor* من بوليصة **${container.policyNumber}** وجهزت مسودة **Mirsal-2**.\n\nتقدر تقولي **"فاوضهم يرفعوا السعر"** أو توقّع الموافقة المزدوجة تحت لتنفيذ الصفقة فوراً!`
        : `I triaged **${container.containerNo}** (${container.spec.commodity}) at **${container.terminal}** with a **${plan.container.delayHours}h** port hold.\n\n• **Q10 & HACCP Verdict:** **${plan.spoilage.remainingUsefulLifeHours}h** safe shelf life remaining (**${plan.spoilage.safetyGrade}** — fails Tier-1 retail cutoff, cleared for rapid local rescue).\n• **Live Al Aweer WhatsApp Auction:** Collected **${plan.bids.length} binding bids**. Top offer is **$${plan.winningBid.bidUsd.toLocaleString()}** from **${plan.winningBid.buyerName}** (pickup in ${plan.winningBid.pickupEtaHours}h), cutting insurer claim severity by **$${plan.financials.insurerSavingsUsd.toLocaleString()}**.\n• **Legal & Customs:** Drafted Clause 16 *Sue & Labor* notice and **Mirsal-2** consignee amendment.\n\nAsk me to **"counter-offer for $118,000"** to watch me negotiate live on WhatsApp, or approve the Dual-Key settlement card below.`;
    }

    // Optional real Gemini API enhancement if the user supplies their own key in the UI settings
    if (geminiApiKey && geminiApiKey.trim().length > 10) {
      try {
        const gRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiApiKey.trim())}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      text: `You are CryoSalvage, an autonomous cold-chain rescue AI agent operating at Jebel Ali Port, Dubai. Respond concisely in the same language as the user (${isArabic ? "Egyptian Arabic" : "English"}). Use ONLY these verified deterministic tool outputs (do not invent numbers):
- Container: ${container.containerNo} (${container.spec.commodity}), Value: $${container.spec.cargoValueUsd}, Delay: ${plan.container.delayHours}h
- HACCP Grade: ${plan.spoilage.safetyLabel}, Remaining Useful Life: ${plan.spoilage.remainingUsefulLifeHours}h, Peak Temp: ${plan.spoilage.maxRecordedTempC}°C
- Top Binding Bid: $${plan.winningBid.bidUsd} from ${plan.winningBid.buyerName} (${plan.winningBid.location})
- Insurer Savings: $${plan.financials.insurerSavingsUsd}, CO2e Saved: ${plan.financials.co2eSavedTons} tons
- User message: "${message}"
Keep it sharp, operational, 3-5 sentences max, and invite them to counter-offer or approve the Dual-Key sign-off.`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        if (gRes.ok) {
          const gJson = await gRes.json();
          const aiText = gJson?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (aiText && aiText.trim().length > 20) {
            reply = aiText.trim();
          }
        }
      } catch {
        // Silently keep deterministic reply if API key fails
      }
    }

    return NextResponse.json({
      reply,
      activeTab,
      toolCalls: plan.trace.slice(0, 4).map((t) => ({
        name: t.toolUsed.split("(")[0],
        status: t.status === "blocked" ? "blocked" : "done",
        detail: t.summary,
      })),
      plan,
      whatsappThread,
    } satisfies AgentApiResponse);
  } catch (err) {
    return NextResponse.json(
      { error: "Agent execution failed", details: String(err) },
      { status: 400 }
    );
  }
}
