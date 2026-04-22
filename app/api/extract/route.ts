import { NextResponse } from "next/server";
import mammoth from "mammoth";
import { CLAUDE_MODEL, getAnthropicClient } from "@/lib/anthropic";

export const runtime = "nodejs";
export const maxDuration = 60;

// 4 MB — safe on Netlify (6 MB sync limit) and Vercel Hobby (4.5 MB).
// Raise on paid tiers if you need bigger brand books.
const MAX_BYTES = 4 * 1024 * 1024;

const PDF_EXTRACT_PROMPT = `You are extracting brand guideline content from a document uploaded by a media buyer. The extracted text will be used as context when writing creative briefs for paid social ads.

Pull out the information a design/video team would need:
- Brand voice and tone
- Brand personality / positioning
- Do's and don'ts (visual + copy)
- Required claims, legal disclaimers, or mandatory verbiage
- Color usage guidance relevant to ads
- Typography directives
- Logo usage rules relevant to ads
- Platform-specific rules (Meta, TikTok, etc.)
- Approved and forbidden imagery, themes, or language

Skip brand history, internal process, and filler. Use clean markdown with short headers. Be thorough but concise.

If the document is clearly not brand guidelines, respond with one line: "This document does not appear to contain brand guidelines."

Output only the extracted content, no preamble.`;

export async function POST(req: Request) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: `File too large (max ${MAX_BYTES / 1024 / 1024} MB)` },
      { status: 413 },
    );
  }

  const filename = file.name || "upload";
  const lower = filename.toLowerCase();
  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    let extracted = "";

    if (lower.endsWith(".pdf") || file.type === "application/pdf") {
      extracted = await extractPdfViaClaude(buffer);
    } else if (
      lower.endsWith(".docx") ||
      file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      const result = await mammoth.extractRawText({ buffer });
      extracted = result.value.trim();
    } else if (
      lower.endsWith(".txt") ||
      lower.endsWith(".md") ||
      file.type.startsWith("text/")
    ) {
      extracted = buffer.toString("utf-8").trim();
    } else {
      return NextResponse.json(
        {
          error:
            "Unsupported file type. Upload a PDF, DOCX, TXT, or MD file.",
        },
        { status: 415 },
      );
    }

    if (!extracted) {
      return NextResponse.json(
        { error: "Could not extract any text from the file." },
        { status: 422 },
      );
    }

    return NextResponse.json({ filename, extracted });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[extract] failed:", message);
    return NextResponse.json(
      { error: `Extraction failed: ${message}` },
      { status: 500 },
    );
  }
}

async function extractPdfViaClaude(buffer: Buffer): Promise<string> {
  const anthropic = getAnthropicClient();
  const base64 = buffer.toString("base64");

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "document",
            source: {
              type: "base64",
              media_type: "application/pdf",
              data: base64,
            },
          },
          { type: "text", text: PDF_EXTRACT_PROMPT },
        ],
      },
    ],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  return textBlock && textBlock.type === "text" ? textBlock.text.trim() : "";
}
