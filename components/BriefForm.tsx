"use client";

import { useState } from "react";
import type { BriefInput, Urgency } from "@/lib/types";
import { URGENCY_OPTIONS } from "@/lib/types";
import { CLIENTS, getClientGuidelines } from "@/lib/clients";
import BrandGuidelinesUpload from "./BrandGuidelinesUpload";

interface Props {
  initial?: BriefInput;
  loading: boolean;
  onSubmit: (brief: BriefInput) => void;
}

const EMPTY: BriefInput = {
  requestor: "",
  taskName: "",
  objective: "",
  deliverables: "",
  urgency: "",
  client: "",
  referenceLinks: "",
  featuredGames: "",
  promo: "",
  scriptAdditions: "",
  usps: "",
  tone: "",
  constraints: "",
  comments: "",
  brandGuidelines: "",
  brandGuidelinesFilename: "",
};

export default function BriefForm({ initial, loading, onSubmit }: Props) {
  const [form, setForm] = useState<BriefInput>(initial ?? EMPTY);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof BriefInput>(key: K, value: BriefInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleClientChange(name: string) {
    setForm((f) => ({
      ...f,
      client: name,
      brandGuidelines: getClientGuidelines(name),
      brandGuidelinesFilename: "",
    }));
  }

  function handleClearBrandGuidelines() {
    setForm((f) => ({
      ...f,
      brandGuidelines: getClientGuidelines(f.client),
      brandGuidelinesFilename: "",
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (
      !form.requestor.trim() ||
      !form.taskName.trim() ||
      !form.objective.trim() ||
      !form.deliverables.trim()
    ) {
      setError("Requestor, Task name, Objective, and Deliverables are required.");
      return;
    }
    setError(null);
    onSubmit(form);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="card space-y-5">
        <h2 className="text-lg font-semibold">The essentials</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">
              Requestor <span className="text-accent">*</span>
            </label>
            <input
              className="input"
              value={form.requestor}
              onChange={(e) => update("requestor", e.target.value)}
            />
            <p className="helper">Who's requesting this work.</p>
          </div>
          <div>
            <label className="label">
              Task name <span className="text-accent">*</span>
            </label>
            <input
              className="input"
              value={form.taskName}
              onChange={(e) => update("taskName", e.target.value)}
            />
            <p className="helper">Short descriptor.</p>
          </div>
        </div>

        <div>
          <label className="label">Client / brand</label>
          <select
            className="select"
            value={form.client ?? ""}
            onChange={(e) => handleClientChange(e.target.value)}
          >
            <option value="">— Select client —</option>
            {CLIENTS.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <p className="helper">
            Picking a client auto-loads its brand guidelines below. You can still
            edit them for this brief or upload a file to override.
          </p>
        </div>

        <div>
          <label className="label">
            Objective <span className="text-accent">*</span>
          </label>
          <textarea
            className="textarea"
            value={form.objective}
            onChange={(e) => update("objective", e.target.value)}
          />
          <p className="helper">What are we trying to accomplish?</p>
        </div>

        <div>
          <label className="label">
            Deliverables <span className="text-accent">*</span>
          </label>
          <textarea
            className="textarea"
            value={form.deliverables}
            onChange={(e) => update("deliverables", e.target.value)}
          />
          <p className="helper">
            Include qty, format, dimensions, and length if video.
          </p>
        </div>

        <BrandGuidelinesUpload
          value={form.brandGuidelines ?? ""}
          filename={form.brandGuidelinesFilename ?? ""}
          presetFromClient={Boolean(
            form.client && getClientGuidelines(form.client),
          )}
          onChange={(text, filename) => {
            setForm((f) => ({
              ...f,
              brandGuidelines: text,
              brandGuidelinesFilename: filename,
            }));
          }}
          onClear={handleClearBrandGuidelines}
        />
      </div>

      <div className="card space-y-5">
        <h2 className="text-lg font-semibold">Context</h2>

        <div>
          <label className="label">Urgency</label>
          <select
            className="select"
            value={form.urgency ?? ""}
            onChange={(e) => update("urgency", e.target.value as Urgency)}
          >
            <option value="">— Select urgency —</option>
            {URGENCY_OPTIONS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
          <p className="helper">How soon does this need to ship?</p>
        </div>

        <div>
          <label className="label">Reference links</label>
          <textarea
            className="textarea"
            value={form.referenceLinks ?? ""}
            onChange={(e) => update("referenceLinks", e.target.value)}
          />
          <p className="helper">One per line. Labels OK.</p>
        </div>

        <div>
          <label className="label">Featured games</label>
          <input
            className="input"
            value={form.featuredGames ?? ""}
            onChange={(e) => update("featuredGames", e.target.value)}
          />
          <p className="helper">Which games to feature.</p>
        </div>

        <div>
          <label className="label">Promo / offer</label>
          <textarea
            className="textarea"
            value={form.promo ?? ""}
            onChange={(e) => update("promo", e.target.value)}
          />
          <p className="helper">
            Use "exact verbiage" for anything that must appear on screen or in VO.
          </p>
        </div>

        <div>
          <label className="label">Script additions</label>
          <textarea
            className="textarea"
            value={form.scriptAdditions ?? ""}
            onChange={(e) => update("scriptAdditions", e.target.value)}
          />
          <p className="helper">Exact copy in quotes.</p>
        </div>

        <div>
          <label className="label">USPs / claims to hit</label>
          <textarea
            className="textarea"
            value={form.usps ?? ""}
            onChange={(e) => update("usps", e.target.value)}
          />
          <p className="helper">One per line.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Tone</label>
            <input
              className="input"
              value={form.tone ?? ""}
              onChange={(e) => update("tone", e.target.value)}
            />
            <p className="helper">How the ad should feel.</p>
          </div>
          <div>
            <label className="label">Constraints / "Do not"</label>
            <input
              className="input"
              value={form.constraints ?? ""}
              onChange={(e) => update("constraints", e.target.value)}
            />
            <p className="helper">Things to avoid.</p>
          </div>
        </div>

        <div>
          <label className="label">Additional comments</label>
          <textarea
            className="textarea"
            value={form.comments ?? ""}
            onChange={(e) => update("comments", e.target.value)}
          />
          <p className="helper">Anything else the team should know.</p>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? (
            <>
              <Spinner /> Claude is reviewing…
            </>
          ) : (
            "Review Brief"
          )}
        </button>
      </div>
    </form>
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
