"use client";

interface Props {
  step: 1 | 2 | 3;
}

const labels: Record<number, string> = {
  1: "Draft",
  2: "Review",
  3: "Final Brief",
};

export default function ProgressBar({ step }: Props) {
  return (
    <div className="mb-8 flex items-center justify-center gap-3 text-xs text-neutral-400">
      {[1, 2, 3].map((s, idx) => {
        const active = s === step;
        const done = s < step;
        return (
          <div key={s} className="flex items-center gap-3">
            <div
              className={[
                "flex h-6 w-6 items-center justify-center rounded-full border text-xs font-semibold",
                active
                  ? "border-accent bg-accent text-white"
                  : done
                    ? "border-accent/60 bg-accent/20 text-accent"
                    : "border-surface-border bg-surface-raised text-neutral-500",
              ].join(" ")}
            >
              {s}
            </div>
            <span className={active ? "text-white" : "text-neutral-400"}>
              {labels[s]}
            </span>
            {idx < 2 && <div className="h-px w-8 bg-surface-border" />}
          </div>
        );
      })}
    </div>
  );
}
