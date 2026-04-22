"use client";

import { useState } from "react";
import BriefForm from "@/components/BriefForm";
import ClarificationStep from "@/components/ClarificationStep";
import BriefOutput from "@/components/BriefOutput";
import ProgressBar from "@/components/ProgressBar";
import type {
  BriefInput,
  ClarificationQuestion,
  QuestionAnswer,
  ReviewResponse,
} from "@/lib/types";

type Step = 1 | 2 | 3;

export default function Page() {
  const [step, setStep] = useState<Step>(1);
  const [brief, setBrief] = useState<BriefInput | null>(null);
  const [assessment, setAssessment] = useState<string>("");
  const [questions, setQuestions] = useState<ClarificationQuestion[]>([]);
  const [markdown, setMarkdown] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleReview(input: BriefInput) {
    setBrief(input);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const msg = await safeErr(res);
        throw new Error(msg);
      }
      const data = (await res.json()) as ReviewResponse;
      setAssessment(data.assessment || "");
      setQuestions(data.questions || []);

      if (!data.questions || data.questions.length === 0) {
        await generate(input, []);
      } else {
        setStep(2);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Review failed");
    } finally {
      setLoading(false);
    }
  }

  async function generate(input: BriefInput, answers: QuestionAnswer[]) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brief: input, answers }),
      });
      if (!res.ok) {
        const msg = await safeErr(res);
        throw new Error(msg);
      }
      const data = (await res.json()) as { markdown: string };
      setMarkdown(data.markdown);
      setStep(3);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setLoading(false);
    }
  }

  function handleGenerate(answers: QuestionAnswer[]) {
    if (!brief) return;
    void generate(brief, answers);
  }

  function handleSkipAll() {
    if (!brief) return;
    void generate(brief, []);
  }

  function startOver() {
    setStep(1);
    setBrief(null);
    setAssessment("");
    setQuestions([]);
    setMarkdown("");
    setError(null);
  }

  async function retry() {
    setError(null);
    if (step === 1 || !brief) return;
    if (step === 2) {
      await handleReview(brief);
    } else if (step === 3) {
      await generate(brief, []);
    }
  }

  return (
    <main className="mx-auto max-w-[720px] px-4 py-10">
      <header className="mb-6 text-center">
        <div className="text-xs uppercase tracking-[0.2em] text-neutral-500">
          Acquire · Internal
        </div>
        <h1 className="mt-1 text-2xl font-semibold">Creative Brief Builder</h1>
        <p className="mt-2 text-sm text-neutral-400">
          Messy inputs in, clean briefs out. Claude flags missing details before the design team sees it.
        </p>
      </header>

      <ProgressBar step={step} />

      {error && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <div>{error}</div>
          <button className="btn-secondary" onClick={retry}>
            Retry
          </button>
        </div>
      )}

      {step === 1 && (
        <BriefForm
          initial={brief ?? undefined}
          loading={loading}
          onSubmit={handleReview}
        />
      )}

      {step === 2 && brief && (
        <ClarificationStep
          assessment={assessment}
          questions={questions}
          loading={loading}
          onGenerate={handleGenerate}
          onSkipAll={handleSkipAll}
          onBack={() => setStep(1)}
        />
      )}

      {step === 3 && markdown && (
        <BriefOutput
          markdown={markdown}
          onBack={() => setStep(2)}
          onStartOver={startOver}
        />
      )}

      <footer className="mt-10 text-center text-xs text-neutral-600">
        v1 · powered by Claude
      </footer>
    </main>
  );
}

async function safeErr(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (data?.error) return String(data.error);
  } catch {
    // ignore
  }
  return `Request failed (${res.status})`;
}
