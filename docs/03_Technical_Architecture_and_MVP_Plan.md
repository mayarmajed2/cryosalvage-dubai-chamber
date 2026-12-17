# CryoSalvage — Technical Architecture & 5-Week Prototype Plan
**Deadline:** January 31, 2027  
**Goal:** Build a rock-solid, live, interactive **Working AI Agent Prototype** + **2-Minute Demo Video** that proves true multi-step autonomous execution, deterministic food safety, and Dual-Key Human-in-the-Loop (HITL) control.

---

## 1. Hybrid System Architecture (Zero-Hallucination Math + Agentic Reasoning)

```mermaid
flowchart TD
    A["Inputs: Reefer Temp CSV/IoT + Vessel AIS Delay + Bill of Lading PDF + Insurance Policy PDF"] --> B["Layer 1: Deterministic Engine (Python / TypeScript)"]
    B --> B1["Arrhenius / Q10 Shelf-Life Decay Calculator"]
    B --> B2["Hard HACCP & Dubai Municipality Grade Gate (A / B / C)"]
    B2 -->|Grade C: Unsafe| C["Hard Block: Route to Compost / Biofuel Only"]
    B2 -->|Grade A or B: Salvageable| D["Layer 2: Autonomous Multi-Agent Orchestrator"]
    D --> D1["Policy Agent: Extracts Sue & Labor Clauses & Drafts Insurer Notice"]
    D --> D2["Auction Agent: Multi-Lingual WhatsApp/API RFQ + Standing Floor Auto-Bids"]
    D --> D3["Customs Agent: Generates Mirsal-2 Consignee Amendment Packet"]
    D1 & D2 & D3 --> E["Layer 3: Dual-Key HITL Safety Gate"]
    E --> E1["Cargo Owner 1-Click Approval"]
    E --> E2["Marine Insurer 1-Click Approval"]
    E1 & E2 -->|Both Approved| F["Execution: Binding Sale + Customs Packet + Claim Settlement + CO2e Audit Log"]
```

---

## 2. Recommended Tech Stack (Fast, Reliable, Zero-Friction Hosting)
- **Frontend & Interactive Command Center:** **Next.js (App Router) + Tailwind CSS + Lucide Icons** (deployed live on Vercel so judges can test the URL directly!).
- **Live Map Visualization:** Interactive Jebel Ali Port ↔ Al Aweer Market geospatial map (`Leaflet` or `Mapbox` / custom SVG dark-mode port radar) showing container status, buyer radius, and live ticking spoilage clock.
- **Deterministic Core:** Pure TypeScript/Python module for **Q10 / Arrhenius decay math** and **HACCP Grade A/B/C hard rules** (unit-tested, 100% deterministic, zero LLM hallucination).
- **Agentic LLM Layer:** **Gemini API / Vercel AI SDK** with structured tool calling (`parseInsurancePolicy`, `runDistressAuction`, `draftCustomsAmendment`, `calculateRescuePnL`) and real-time streaming of agent reasoning steps ("Live Agent Thought & Tool Trace").
- **Document Export:** Real downloadable PDF/JSON packets (**Sue & Labor Mitigation Notice**, **Mirsal-2 Amendment Summary**, and **Cryptographic Rescue Audit Trail**).

---

## 3. The 2-Minute Live Demo Storyboard (Designed to Win 10/10)
- **0:00 – 0:20 (The Hook):** Show live Jebel Ali Port dashboard. Container `MSKU-948271-0` (20 tons of fresh organic avocados & berries, value **$180,000**) hits a **48-hour vessel/customs hold** + minor thermal drift. Retail supermarket shelf-life spec will fail on arrival.
- **0:20 – 0:45 (Deterministic Triage + HACCP Guardrail):** Upload real reefer temp CSV + Bill of Lading. The deterministic Q10 engine calculates **52 hours remaining safe shelf life** → clears **Grade A / B HACCP check** (and briefly show how a Grade C breach gets hard-blocked automatically!).
- **0:45 – 1:20 (Autonomous Multi-Step Agent in Action):** Watch the live Agent Trace execute 3 parallel tools:
  1. Parses the uploaded Marine Insurance Policy → extracts Clause 16 (*Sue & Labor*) → drafts formal Insurer Mitigation Notice.
  2. Launches live distress auction to Al Aweer wholesalers & food processors (showing multi-lingual Arabic/English WhatsApp bid negotiations + instant Standing Floor Auto-Bid) → locks top binding bid of **$108,000**.
  3. Generates ready-to-file Dubai Customs **Mirsal-2 amendment packet**.
- **1:20 – 1:45 (Dual-Key HITL Safety Gate):** Side-by-side **Rescue Decision Card** compares *"Let Spoil (-$186K + 19.4t CO₂e)"* vs. *"Approve Rescue (+$108K recovered + $42K net claim + 19.4t CO₂e saved)"*. Both **Cargo Owner** and **Insurer Adjuster** click **Approve**.
- **1:45 – 2:00 (Closing Impact):** Live settlement executes, PDF packets download, CO₂e counter updates, and closing slide shows the Jebel Ali → Global scaling path.

---

## 4. 5-Week Execution Roadmap (Dec 18, 2026 → Jan 31, 2027)
| Week | Dates | Milestone |
|---|---|---|
| **Week 1** | Dec 18 – Dec 24 | Run LinkedIn Validation (target 5–10 confirmations) + Build Deterministic Q10/HACCP Engine & Next.js Dashboard Shell. |
| **Week 2** | Dec 25 – Dec 31 | Build Live Multi-Step AI Agent Orchestrator (Policy Parser, Multi-Lingual Auction Simulator, Mirsal-2 Packet Generator). |
| **Week 3** | Jan 1 – Jan 7 | Build Dual-Key HITL Approval Gate, PDF Packet Exports, Audit Log, and Deploy Live URL for testing. |
| **Week 4** | Jan 8 – Jan 15 | Stress-test with real CSV/PDF edge cases (including Grade C safety block) + Finalize Pitch Deck with Validation quotes. |
| **Week 5** | Jan 16 – Jan 28 | Record & polish 2-Minute Demo Video + Rehearse Q&A + Submit 3 days early before **Jan 31, 2027** deadline! |
