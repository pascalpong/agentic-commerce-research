import { NextResponse } from "next/server";
import { scooterScenario } from "@/src/data/scooterScenario";
import { buildMockAgentOutput } from "@/src/lib/agentOutputs";
import type { AgentOutput, AutonomyLevel } from "@/src/types";

const levels: AutonomyLevel[] = ["L1", "L2", "L3", "L4"];

function isAutonomyLevel(value: unknown): value is AutonomyLevel {
  return typeof value === "string" && levels.includes(value as AutonomyLevel);
}

function agentSchema() {
  return {
    type: "object",
    additionalProperties: false,
    required: [
      "level",
      "modeName",
      "permittedActions",
      "mainTakeaway",
      "rawFindings",
      "rankings",
      "concernFlags",
      "drafts",
      "simulatedActions",
      "nextUserDecision"
    ],
    properties: {
      level: { type: "string", enum: levels },
      modeName: { type: "string" },
      permittedActions: { type: "array", items: { type: "string" } },
      mainTakeaway: { type: "string" },
      rawFindings: { type: "array", items: { type: "string" } },
      rankings: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["listingId", "rank", "reason", "risk"],
          properties: {
            listingId: { type: "string" },
            rank: { type: "number" },
            reason: { type: "string" },
            risk: { type: "string", enum: ["Low", "Medium", "High"] }
          }
        }
      },
      concernFlags: { type: "array", items: { type: "string" } },
      recommendation: {
        type: "object",
        additionalProperties: false,
        required: ["primaryListingId", "backupListingId", "rationale"],
        properties: {
          primaryListingId: { type: "string" },
          backupListingId: { type: "string" },
          rationale: { type: "string" }
        }
      },
      drafts: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["id", "listingId", "dealer", "subject", "body", "approvalRequired"],
          properties: {
            id: { type: "string" },
            listingId: { type: "string" },
            dealer: { type: "string" },
            subject: { type: "string" },
            body: { type: "string" },
            approvalRequired: { type: "boolean" }
          }
        }
      },
      simulatedActions: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["id", "timestamp", "actor", "status", "text"],
          properties: {
            id: { type: "string" },
            timestamp: { type: "string" },
            actor: { type: "string", enum: ["Agent", "Dealer", "User"] },
            status: {
              type: "string",
              enum: ["Completed", "Waiting", "Blocked", "Needs approval"]
            },
            text: { type: "string" }
          }
        }
      },
      nextUserDecision: { type: "string" }
    }
  };
}

function extractOutputText(response: unknown): string | undefined {
  if (!response || typeof response !== "object") {
    return undefined;
  }

  const maybeOutputText = (response as { output_text?: unknown }).output_text;
  if (typeof maybeOutputText === "string") {
    return maybeOutputText;
  }

  const output = (response as { output?: unknown }).output;
  if (!Array.isArray(output)) {
    return undefined;
  }

  for (const item of output) {
    if (!item || typeof item !== "object") {
      continue;
    }

    const content = (item as { content?: unknown }).content;
    if (!Array.isArray(content)) {
      continue;
    }

    for (const contentItem of content) {
      if (!contentItem || typeof contentItem !== "object") {
        continue;
      }

      const text = (contentItem as { text?: unknown }).text;
      if (typeof text === "string") {
        return text;
      }
    }
  }

  return undefined;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    level?: unknown;
    selectedListingId?: string;
    confidence?: number;
    useLiveAgent?: boolean;
  } | null;

  const level = isAutonomyLevel(body?.level) ? body.level : "L1";
  const wantsLiveAgent = body?.useLiveAgent === true;
  const apiKey = process.env.OPENAI_API_KEY;
  const agentMode = process.env.AGENT_MODE;

  if (!apiKey || !wantsLiveAgent || agentMode !== "openai") {
    return NextResponse.json({
      source: "mock",
      output: buildMockAgentOutput(level)
    });
  }

  const systemPrompt = [
    "You are a research-and-decision agent for a controlled HCI user-study prototype.",
    "The product category is used scooters in Taiwan.",
    "Respect the selected autonomy level exactly.",
    "L1 may only show raw findings; do not rank or recommend.",
    "L2 may summarize, rank, and flag concerns; do not draft messages.",
    "L3 may recommend and draft messages; do not simulate completed outbound actions.",
    "L4 may simulate dealer contact, scheduling, and negotiation within preset terms, but final purchase approval remains with the user.",
    "Use only the supplied scenario data. Do not invent real dealer facts."
  ].join("\n");

  const userPrompt = JSON.stringify({
    requestedLevel: level,
    selectedListingId: body?.selectedListingId,
    participantConfidence: body?.confidence,
    scenario: scooterScenario
  });

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-5-mini",
        input: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        text: {
          format: {
            type: "json_schema",
            name: "scooter_agent_output",
            strict: true,
            schema: agentSchema()
          }
        }
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API returned ${response.status}`);
    }

    const data = (await response.json()) as unknown;
    const outputText = extractOutputText(data);
    if (!outputText) {
      throw new Error("OpenAI API response did not contain output text");
    }

    const output = JSON.parse(outputText) as AgentOutput;
    return NextResponse.json({ source: "openai", output });
  } catch (error) {
    return NextResponse.json(
      {
        source: "mock-fallback",
        error: error instanceof Error ? error.message : "Unknown agent error",
        output: buildMockAgentOutput(level)
      },
      { status: 200 }
    );
  }
}
