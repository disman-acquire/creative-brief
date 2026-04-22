import { NextResponse } from "next/server";
import { CLAUDE_MODEL, getAnthropicClient } from "@/lib/anthropic";
import { TRANSLATE_SYSTEM_PROMPT } from "@/lib/prompts";

export const runtime = "nodejs";

interface Body {
  markdown: string;
  target?: "es";
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const markdown = body.markdown?.trim();
  if (!markdown) {
    return NextResponse.json({ error: "Missing markdown" }, { status: 400 });
  }

  try {
    const anthropic = getAnthropicClient();
    const response = await anthropic.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 2000,
      system: TRANSLATE_SYSTEM_PROMPT,
      messages: [{ role: "user", content: markdown }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    const translated =
      textBlock && textBlock.type === "text" ? textBlock.text.trim() : "";

    if (!translated) {
      return NextResponse.json(
        { error: "Translation returned empty. Try again." },
        { status: 502 },
      );
    }

    return NextResponse.json({ markdown: translated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[translate] Claude call failed:", message);
    return NextResponse.json(
      { error: `Translation failed: ${message}` },
      { status: 500 },
    );
  }
}
