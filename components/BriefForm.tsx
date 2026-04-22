"use client";

import { useState } from "react";
import type { BriefInput, Client } from "@/lib/types";
import BrandGuidelinesUpload from "./BrandGuidelinesUpload";

interface Props {
  initial?: BriefInput;
  loading: boolean;
  onSubmit: (brief: BriefInput) => void;
}

const CLIENTS: Client[] = [
  "",
  "Betly WV",
  "Ember NJ",
  "Free to Play PA",
  "Desert Diamond",
  "Other",
];

const EMPTY: BriefInput = {
  stakeholder: "",
  taskName: "",
  objective: "",
  deliverables: "",
  owners: "",
  dueDate: "",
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

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (
      !form.stakeholder.trim() ||
      !form.taskName.trim() ||
      !form.objective.trim() ||
      !form.deliverables.trim()
    ) {
      setError("Stakeholder, Task name, Objective, and Deliverables are required.");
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
              Stakeholder <span className="text-accent">*</span>
            </label>
            <input
              className="input"
              placeholder="Max, Sam, etc."
              value={form.stakeholder}
              onChange={(e) => update("stakeholder", e.target.value)}
            />
            <p className="helper">Who's requesting this work.</p>
          </div>
          <div>
            <label className="label">
              Task name <span className="text-accent">*</span>
            </label>
            <input
              className="input"
              placeholder="e.g. UGC video test with new game"
              value={form.taskName}
              onChange={(e) => update("taskName", e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="label">
            Objective <span className="text-accent">*</span>
          </label>
          <textarea
            className="textarea"
            placeholder="e.g. refresh top UAC video with deposit match, test new game + UI concept"
            value={form.objective}
            onChange={(e) => update("objective", e.target.value)}
          />
        </div>

        <div>
          <label className="label">
            Deliverables <span className="text-accent">*</span>
          </label>
          <textarea
            className="textarea"
            placeholder={'e.g. "2 static ads 1080x1080, 1 video 9:16 under 15s"'}
            value={form.deliverables}
            onChange={(e) => update("deliverables", e.target.value)}
          />
          <p className="helper">Include qty, format, dimensions, and length if video.</p>
        </div>
      </div>

      <div className="card space-y-5">
        <h2 className="text-lg font-semibold">Context (optional)</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Owners</label>
            <input
              className="input"
              placeholder="e.g. @Eric, @Nico"
              value={form.owners ?? ""}
              onChange={(e) => update("owners", e.target.value)}
            />
          </div>
          <div>
            <label className="label">Due date</label>
            <input
              type="date"
              className="input"
              value={form.dueDate ?? ""}
              onChange={(e) => update("dueDate", e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="label">Client / brand</label>
          <select
            className="select"
            value={form.client ?? ""}
            onChange={(e) => update("client", e.target.value as Client)}
          >
            {CLIENTS.map((c) => (
              <option key={c} value={c}>
                {c === "" ? "— Select client —" : c}
              </option>
            ))}
          </select>
        </div>

        <BrandGuidelinesUpload
          value={form.brandGuidelines ?? ""}
          filename={form.brandGuidelinesFilename ?? ""}
          onChange={(text, filename) => {
            setForm((f) => ({
              ...f,
              brandGuidelines: text,
              brandGuidelinesFilename: filename,
            }));
          }}
          onClear={() => {
            setForm((f) => ({
              ...f,
              brandGuidelines: "",
              brandGuidelinesFilename: "",
            }));
          }}
        />

        <div>
          <label className="label">Reference links</label>
          <textarea
            className="textarea"
            placeholder={"One per line. Labels OK, e.g.\nStyle ref: https://...\nTop performer: https://..."}
            value={form.referenceLinks ?? ""}
            onChange={(e) => update("referenceLinks", e.target.value)}
          />
        </div>

        <div>
          <label className="label">Featured games</label>
          <input
            className="input"
            placeholder="e.g. Cash Eruption, Buffalo Gold"
            value={form.featuredGames ?? ""}
            onChange={(e) => update("featuredGames", e.target.value)}
          />
        </div>

        <div>
          <label className="label">Promo / offer</label>
          <textarea
            className="textarea"
            placeholder={'Use "exact verbiage" for anything that must appear on screen or in VO.'}
            value={form.promo ?? ""}
            onChange={(e) => update("promo", e.target.value)}
          />
        </div>

        <div>
          <label className="label">Script additions</label>
          <textarea
            className="textarea"
            placeholder={'e.g. after "$500 total" add "Plus triple your daily spins..."'}
            value={form.scriptAdditions ?? ""}
            onChange={(e) => update("scriptAdditions", e.target.value)}
          />
        </div>

        <div>
          <label className="label">USPs / claims to hit</label>
          <textarea
            className="textarea"
            placeholder={"One per line:\n- No wagering requirements\n- Fastest payouts in WV"}
            value={form.usps ?? ""}
            onChange={(e) => update("usps", e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Tone</label>
            <input
              className="input"
              placeholder='e.g. "energetic", "casual"'
              value={form.tone ?? ""}
              onChange={(e) => update("tone", e.target.value)}
            />
          </div>
          <div>
            <label className="label">Constraints / "Do not"</label>
            <input
              className="input"
              placeholder="e.g. no spokesperson, avoid neon colors"
              value={form.constraints ?? ""}
              onChange={(e) => update("constraints", e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="label">Additional comments</label>
          <textarea
            className="textarea"
            placeholder="Anything else the team should know."
            value={form.comments ?? ""}
            onChange={(e) => update("comments", e.target.value)}
          />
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
