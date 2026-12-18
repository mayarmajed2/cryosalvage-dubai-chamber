import { RescuePlan } from "@/lib/agentOrchestrator";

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
