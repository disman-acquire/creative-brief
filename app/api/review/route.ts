import { NextResponse } from "next/server";
import { CLAUDE_MODEL, getAnthropicClient } from "@/lib/anthropic";
import {
  REVIEW_SYSTEM_PROMPT,
  formatBriefForPrompt,
} from "@/lib/prompts";
import type { BriefInput, ReviewResponse } from "@/lib/types";

export const runtime = "nodejs";

function parseJsonLoose(text: string): ReviewResponse | null {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    const parsed = JSON.parse(candidate);
    if (
      parsed &&
      typeof parsed === "object" &&
      Array.isArray(parsed.questions) &&
      typeof parsed.assessment === "string"
    ) {
      return parsed as ReviewResponse;
    }
  } catch {
    // fall through
  }
  // try to find the first {...} block
  const match = candidate.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      const parsed = JSON.parse(match[0]);
      if (Array.isArray(parsed?.questions)) return parsed as ReviewResponse;
    } catch {
      // give up
    }
  }
  return null;
}

export async function POST(req: Request) {
  let brief: BriefInput;
  try {
    brief = (await req.json()) as BriefInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!brief.stakeholder || !brief.taskName || !brief.objective || !brief.deliverables) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 },
    );
  }

  try {
    const anthropic = getAnthropicClient();
    const userContent = formatBriefForPrompt(brief as unknown as Record<string, unknown>);

    const response = await anthropic.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 1024,
      system: REVIEW_SYSTEM_PROMPT,
      messages: [{ role: "user", content: userContent }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    const text = textBlock && textBlock.type === "text" ? textBlock.text : "";

    const parsed = parseJsonLoose(text);
    if (!parsed) {
      console.error("[review] Failed to parse Claude response:", text);
      // Gracefully return an empty question list so the UI can move on
      return NextResponse.json<ReviewResponse>({
        assessment: "Unable to parse review — proceeding as-is.",
        questions: [],
      });
    }

    return NextResponse.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[review] Claude call failed:", message);
    return NextResponse.json(
      { error: `Claude review failed: ${message}` },
      { status: 500 },
    );
  }
}
