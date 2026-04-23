"use client";

import { useRef, useState } from "react";

interface Props {
  value: string;
  filename: string;
  presetFromClient?: boolean;
  onChange: (text: string, filename: string) => void;
  onClear: () => void;
}

const ACCEPT = ".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown";
const MAX_MB = 4;

export default function BrandGuidelinesUpload({
  value,
  filename,
  presetFromClient,
  onChange,
  onClear,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`File too large (max ${MAX_MB} MB).`);
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/extract", { method: "POST", body: fd });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error || `Upload failed (${res.status})`);
      }
      const data = (await res.json()) as { filename: string; extracted: string };
      onChange(data.extracted, data.filename);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const hasFile = Boolean(filename);
  const hasContent = Boolean(value);

  let helperText: string;
  if (hasFile) {
    helperText = "Using the uploaded file. Clear to go back to the client preset.";
  } else if (presetFromClient) {
    helperText = "Auto-loaded from this client's saved guidelines. Edit for this brief, or upload a file to override.";
  } else if (hasContent) {
    helperText = "Edit freely, or upload a file to replace.";
  } else {
    helperText = `Optional. Pick a client above to auto-load their guidelines, or upload a PDF/DOCX/TXT/MD (max ${MAX_MB} MB).`;
  }

  return (
    <div>
      <label className="label">Brand guidelines</label>
      <p className="helper mb-2">{helperText}</p>

      {hasFile && (
        <div className="mb-2 flex items-center justify-between gap-3 rounded-md border border-surface-border bg-surface px-3 py-2 text-sm">
          <div className="flex items-center gap-2 truncate">
            <FileIcon />
            <span className="truncate text-neutral-200">{filename}</span>
          </div>
          <button
            type="button"
            className="text-xs text-neutral-400 hover:text-neutral-200"
            onClick={onClear}
          >
            Clear
          </button>
        </div>
      )}

      <textarea
        className="textarea min-h-[140px]"
        value={value}
        onChange={(e) => onChange(e.target.value, filename)}
      />

      <div className="mt-2 flex items-center gap-3">
        <label className="btn-secondary cursor-pointer">
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFile(f);
            }}
            disabled={uploading}
          />
          {uploading ? (
            <>
              <Spinner /> Extracting…
            </>
          ) : hasFile ? (
            "Replace file"
          ) : hasContent ? (
            "Upload file instead"
          ) : (
            "Upload file"
          )}
        </label>
        {uploading && (
          <span className="text-xs text-neutral-500">Reading with Claude…</span>
        )}
      </div>

      {error && (
        <div className="mt-2 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </div>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <svg
      className="h-4 w-4 animate-spin"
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

function FileIcon() {
  return (
    <svg
      className="h-4 w-4 text-neutral-400"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}
