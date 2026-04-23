"use client";

import { useState } from "react";
import type { ClarificationQuestion, QuestionAnswer } from "@/lib/types";

interface Props {
  assessment: string;
  questions: ClarificationQuestion[];
  loading: boolean;
  onGenerate: (answers: QuestionAnswer[]) => void;
  onSkipAll: () => void;
  onBack: () => void;
}

export default function ClarificationStep({
  assessment,
  questions,
  loading,
  onGenerate,
  onSkipAll,
  onBack,
}: Props) {
  const [answers, setAnswers] = useState<string[]>(questions.map(() => ""));

  function updateAnswer(idx: number, value: string) {
    setAnswers((a) => {
      const next = [...a];
      next[idx] = value;
      return next;
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload: QuestionAnswer[] = questions.map((q, i) => ({
      field: q.field,
      question: q.question,
      answer: answers[i] ?? "",
    }));
    onGenerate(payload);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="card space-y-4">
        <div>
          <div className="text-xs uppercase tracking-wide text-neutral-500">
            Claude's assessment
          </div>
          <p className="mt-1 text-sm text-neutral-200">{assessment}</p>
        </div>

        {questions.length === 0 ? (
          <p className="text-sm text-neutral-300">
            No clarifying questions — the brief looks complete.
          </p>
        ) : (
          <div className="space-y-5">
            {questions.map((q, i) => (
              <div key={i}>
                <label className="label">
                  <span className="text-xs uppercase tracking-wide text-neutral-500">
                    {q.field}
                  </span>
                  <div className="mt-1 text-sm font-medium text-neutral-100">
                    {q.question}
                  </div>
                </label>
                <textarea
                  className="textarea mt-2"
                  value={answers[i] ?? ""}
                  onChange={(e) => updateAnswer(i, e.target.value)}
                />
                <p className="helper mt-1">
                  Answer optional — skip any question to leave it as TBD in the final brief.
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="btn-ghost" onClick={onBack} disabled={loading}>
          ← Back to edit
        </button>
        <div className="flex gap-3">
          {questions.length > 0 && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onSkipAll}
              disabled={loading}
            >
              Skip all questions
            </button>
          )}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? (
              <>
                <Spinner /> Generating your brief…
              </>
            ) : (
              "Generate Brief"
            )}
          </button>
        </div>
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
