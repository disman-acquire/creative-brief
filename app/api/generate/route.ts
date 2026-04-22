import { NextResponse } from "next/server";
import { CLAUDE_MODEL, getAnthropicClient } from "@/lib/anthropic";
import {
  GENERATE_SYSTEM_PROMPT,
  formatBriefForPrompt,
} from "@/lib/prompts";
import type { GenerateRequest } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: GenerateRequest;
  try {
    body = (await req.json()) as GenerateRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { brief, answers } = body;
  if (!brief?.stakeholder || !brief?.taskName || !brief?.objective || !brief?.deliverables) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 },
    );
  }

  try {
    const anthropic = getAnthropicClient();
    const userContent = formatBriefForPrompt(
      brief as unknown as Record<string, unknown>,
      answers,
    );

    const response = await anthropic.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 1600,
      system: GENERATE_SYSTEM_PROMPT,
      messages: [{ role: "user", content: userContent }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    const markdown = textBlock && textBlock.type === "text" ? textBlock.text : "";

    if (!markdown.trim()) {
      return NextResponse.json(
        { error: "Claude returned an empty brief. Try again." },
        { status: 502 },
      );
    }

    return NextResponse.json({ markdown });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[generate] Claude call failed:", message);
    return NextResponse.json(
      { error: `Brief generation failed: ${message}` },
      { status: 500 },
    );
  }
}
