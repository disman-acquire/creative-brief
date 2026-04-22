"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";

interface Props {
  markdown: string;
  onStartOver: () => void;
  onBack: () => void;
}

type Lang = "en" | "es";

export default function BriefOutput({ markdown, onStartOver, onBack }: Props) {
  const [copied, setCopied] = useState<"md" | "txt" | null>(null);
  const [lang, setLang] = useState<Lang>("en");
  const [spanish, setSpanish] = useState<string | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);

  // If the source brief changes (e.g. user goes back and regenerates),
  // invalidate the cached Spanish translation.
  useEffect(() => {
    setSpanish(null);
    setLang("en");
    setTranslateError(null);
  }, [markdown]);

  const active = lang === "es" ? (spanish ?? markdown) : markdown;

  async function switchTo(target: Lang) {
    setTranslateError(null);
    if (target === "en") {
      setLang("en");
      return;
    }
    if (spanish) {
      setLang("es");
      return;
    }
    setTranslating(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markdown, target: "es" }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error || `Request failed (${res.status})`);
      }
      const data = (await res.json()) as { markdown: string };
      setSpanish(data.markdown);
      setLang("es");
    } catch (e) {
      setTranslateError(e instanceof Error ? e.message : "Translation failed");
    } finally {
      setTranslating(false);
    }
  }

  async function copy(kind: "md" | "txt") {
    const text = kind === "md" ? active : markdownToPlain(active);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1500);
    } catch (err) {
      console.error("Clipboard copy failed:", err);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LanguageToggle
          lang={lang}
          translating={translating}
          onChange={switchTo}
        />
        <div className="text-xs text-neutral-500">
          {lang === "es" ? "Traducido con Claude" : "Final brief"}
        </div>
      </div>

      {translateError && (
        <div className="rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {translateError}
        </div>
      )}

      <div className="card">
        <div className="prose prose-invert prose-sm max-w-none prose-headings:text-white prose-strong:text-white prose-li:marker:text-neutral-500">
          <ReactMarkdown>{active}</ReactMarkdown>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="btn-ghost" onClick={onBack}>
          ← Back to questions
        </button>

        <div className="flex flex-wrap gap-3">
          <button className="btn-secondary" onClick={() => copy("md")}>
            {copied === "md" ? "Copied!" : "Copy as Markdown"}
          </button>
          <button className="btn-secondary" onClick={() => copy("txt")}>
            {copied === "txt" ? "Copied!" : "Copy as Plain Text"}
          </button>
          {/* TODO: Send to Asana — wire up Asana task creation from the brief */}
          <button
            className="btn-secondary opacity-60"
            title="Coming soon"
            disabled
          >
            Send to Asana (soon)
          </button>
          <button className="btn-primary" onClick={onStartOver}>
            Start Over
          </button>
        </div>
      </div>
    </div>
  );
}

function LanguageToggle({
  lang,
  translating,
  onChange,
}: {
  lang: Lang;
  translating: boolean;
  onChange: (lang: Lang) => void;
}) {
  return (
    <div
      className="inline-flex rounded-md border border-surface-border bg-surface-raised p-0.5 text-xs"
      role="tablist"
      aria-label="Output language"
    >
      <ToggleButton
        active={lang === "en"}
        onClick={() => onChange("en")}
        disabled={translating}
      >
        EN
      </ToggleButton>
      <ToggleButton
        active={lang === "es"}
        onClick={() => onChange("es")}
        disabled={translating}
      >
        {translating && lang !== "es" ? (
          <span className="inline-flex items-center gap-1.5">
            <Spinner /> ES
          </span>
        ) : (
          "ES"
        )}
      </ToggleButton>
    </div>
  );
}

function ToggleButton({
  active,
  onClick,
  disabled,
  children,
}: {
  active: boolean;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      disabled={disabled}
      className={[
        "rounded px-3 py-1 font-medium transition",
        active
          ? "bg-accent text-white"
          : "text-neutral-400 hover:text-neutral-100",
        disabled ? "cursor-not-allowed opacity-70" : "",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function Spinner() {
  return (
    <svg
      className="h-3 w-3 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}

function markdownToPlain(md: string): string {
  return md
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*[-*]\s+/gm, "• ")
    .replace(/\[(.+?)\]\((.+?)\)/g, "$1 ($2)");
}
