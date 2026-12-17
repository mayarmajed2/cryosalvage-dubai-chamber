import { NextResponse } from "next/server";
import { JEBEL_ALI_CONTAINERS } from "@/lib/mockContainers";
import { parseReeferCsv } from "@/lib/spoilageEngine";
import { runAutonomousRescueOrchestrator } from "@/lib/agentOrchestrator";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { containerId, delayHours, customCsv } = body as {
      containerId?: string;
      delayHours?: number;
      customCsv?: string;
    };

    const baseContainer =
      JEBEL_ALI_CONTAINERS.find((c) => c.id === containerId) ?? JEBEL_ALI_CONTAINERS[0];

    let targetContainer = { ...baseContainer };
    if (customCsv && customCsv.trim().length > 0) {
      const parsed = parseReeferCsv(customCsv);
      if (parsed.length > 0) {
        targetContainer = { ...targetContainer, readings: parsed };
      }
    }

    const plan = runAutonomousRescueOrchestrator(
      targetContainer,
      typeof delayHours === "number" ? delayHours : undefined
    );

    return NextResponse.json(plan, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to run CryoSalvage orchestrator", details: String(err) },
      { status: 400 }
    );
  }
}
