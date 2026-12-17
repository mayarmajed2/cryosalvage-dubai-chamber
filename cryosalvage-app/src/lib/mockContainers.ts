import { CargoSpec, TempReading } from "./spoilageEngine";

export interface ContainerScenario {
  id: string;
  containerNo: string;
  vesselName: string;
  imoNumber: string;
  originPort: string;
  currentLocation: string;
  terminal: string;
  destinationBuyer: string;
  delayHours: number;
  delayReason: string;
  billOfLadingNo: string;
  hsCode: string;
  policyNumber: string;
  insurerName: string;
  cargoOwnerName: string;
  deductibleUsd: number;
  spec: CargoSpec;
  readings: TempReading[];
  coordinates: { x: number; y: number };
}

export const JEBEL_ALI_CONTAINERS: ContainerScenario[] = [
  {
    id: "jebel-ali-avocado",
    containerNo: "MSKU-948271-0",
    vesselName: "MSC GULSUN",
    imoNumber: "IMO 9839430",
    originPort: "Mombasa, Kenya",
    currentLocation: "Jebel Ali Port — Terminal 2 Reefer Stack B14",
    terminal: "DP World Terminal 2",
    destinationBuyer: "Majid Al Futtaim / Carrefour UAE DC",
    delayHours: 48,
    delayReason: "Berth congestion + random phyto-sanitary customs hold (48h)",
    billOfLadingNo: "BOL-DXB-2026-88412",
    hsCode: "0804.40.00.00.10",
    policyNumber: "ICC-A-UAE-2026-99104",
    insurerName: "Oman Insurance (Sukoon) Marine Cargo",
    cargoOwnerName: "Al Baraka Fresh Produce Trading LLC",
    deductibleUsd: 10000,
    spec: {
      commodity: "Organic Hass Avocados & Strawberries (40ft Reefer)",
      weightTons: 20,
      cargoValueUsd: 180000,
      optimalTempC: 4.0,
      maxSafeTempC: 6.5,
      criticalBreachTempC: 11.0,
      q10Factor: 2.3,
      baselineShelfLifeHours: 240,
      retailMinRemainingHours: 96,
      co2FactorPerTon: 0.97,
      disposalFeeUsd: 6200,
    },
    readings: [
      { hourOffset: 0, tempC: 4.1, humidityPct: 88 },
      { hourOffset: 24, tempC: 4.2, humidityPct: 89 },
      { hourOffset: 48, tempC: 4.3, humidityPct: 88 },
      { hourOffset: 72, tempC: 4.4, humidityPct: 87 },
      { hourOffset: 96, tempC: 4.8, humidityPct: 88 },
      { hourOffset: 120, tempC: 5.4, humidityPct: 90 },
      { hourOffset: 144, tempC: 5.9, humidityPct: 91 },
    ],
    coordinates: { x: 24, y: 66 },
  },
  {
    id: "jebel-ali-citrus",
    containerNo: "CMAU-771042-3",
    vesselName: "CMA CGM MARCO POLO",
    imoNumber: "IMO 9454436",
    originPort: "Alexandria, Egypt",
    currentLocation: "Jebel Ali Port — Terminal 1 Reefer Yard A09",
    terminal: "DP World Terminal 1",
    destinationBuyer: "Lulu Hypermarket Regional Hub",
    delayHours: 36,
    delayReason: "Reefer evaporator fan glitch + transshipment missed feeder",
    billOfLadingNo: "BOL-EGY-2026-44109",
    hsCode: "0805.10.00.00.20",
    policyNumber: "ICC-A-MENA-2026-31208",
    insurerName: "Orient Insurance PJSC Marine",
    cargoOwnerName: "Nile Delta Agri-Exports FZCO",
    deductibleUsd: 7500,
    spec: {
      commodity: "Fresh Valencia Oranges & Keitt Mangoes (40ft Reefer)",
      weightTons: 18,
      cargoValueUsd: 115000,
      optimalTempC: 5.0,
      maxSafeTempC: 8.0,
      criticalBreachTempC: 13.0,
      q10Factor: 2.1,
      baselineShelfLifeHours: 260,
      retailMinRemainingHours: 96,
      co2FactorPerTon: 0.92,
      disposalFeeUsd: 5400,
    },
    readings: [
      { hourOffset: 0, tempC: 5.1, humidityPct: 86 },
      { hourOffset: 36, tempC: 5.2, humidityPct: 86 },
      { hourOffset: 72, tempC: 5.5, humidityPct: 87 },
      { hourOffset: 108, tempC: 6.2, humidityPct: 88 },
      { hourOffset: 132, tempC: 9.4, humidityPct: 92 },
      { hourOffset: 138, tempC: 9.1, humidityPct: 91 },
      { hourOffset: 144, tempC: 6.4, humidityPct: 88 },
    ],
    coordinates: { x: 32, y: 58 },
  },
  {
    id: "jebel-ali-salmon",
    containerNo: "HLXU-309184-9",
    vesselName: "HAPAG-LLOYD BERLIN EXPRESS",
    imoNumber: "IMO 9943877",
    originPort: "Bergen, Norway",
    currentLocation: "Jebel Ali Port — Terminal 3 Inspection Bay",
    terminal: "DP World Terminal 3",
    destinationBuyer: "Spinneys & Fine-Dining Distributors UAE",
    delayHours: 30,
    delayReason: "Genset power outage on feeder vessel (9h uncooled spike)",
    billOfLadingNo: "BOL-NOR-2026-77291",
    hsCode: "0302.14.00.00.10",
    policyNumber: "ICC-A-NORD-2026-55019",
    insurerName: "AXA / GIG Gulf Marine Underwriting",
    cargoOwnerName: "Nordic Blue Seafood Trading DMCC",
    deductibleUsd: 15000,
    spec: {
      commodity: "Chilled Atlantic Salmon Fillets (40ft Reefer)",
      weightTons: 14,
      cargoValueUsd: 210000,
      optimalTempC: 0.5,
      maxSafeTempC: 3.0,
      criticalBreachTempC: 7.0,
      q10Factor: 2.8,
      baselineShelfLifeHours: 168,
      retailMinRemainingHours: 72,
      co2FactorPerTon: 1.45,
      disposalFeeUsd: 8500,
    },
    readings: [
      { hourOffset: 0, tempC: 0.6, humidityPct: 90 },
      { hourOffset: 24, tempC: 0.8, humidityPct: 90 },
      { hourOffset: 48, tempC: 1.1, humidityPct: 91 },
      { hourOffset: 60, tempC: 12.4, humidityPct: 95 },
      { hourOffset: 65, tempC: 14.8, humidityPct: 96 },
      { hourOffset: 69, tempC: 13.6, humidityPct: 95 },
      { hourOffset: 74, tempC: 2.1, humidityPct: 91 },
    ],
    coordinates: { x: 18, y: 74 },
  },
];
