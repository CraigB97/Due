import { CheckCircle2 } from "lucide-react";
import { DueLogo } from "@/components/brand/due-logo";
import type { ExpiryInputMode } from "./types";

const stepSets: Record<ExpiryInputMode, string[]> = {
  text: [
    "Reading your source",
    "Finding important dates",
    "Identifying expiry information",
  ],
  upload: [
    "Reading certificate information",
    "Finding important dates",
    "Identifying expiry information",
  ],
  url: [
    "Connecting securely",
    "Reading certificate information",
    "Checking expiry details",
  ],
};

type ProcessingStateProps = {
  mode: ExpiryInputMode;
};

export function ProcessingState({ mode }: ProcessingStateProps) {
  const steps = stepSets[mode];

  return (
    <div
      aria-live="polite"
      className="due-depth-card due-reveal overflow-hidden rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--obsidian)] p-5 shadow-2xl shadow-black/18 sm:p-7"
      role="status"
    >
      <div className="flex items-start gap-4">
        <DueLogo className="h-12 w-12 rounded-2xl" decorative />
        <div>
          <p className="text-sm font-medium text-[color:var(--gold-soft)]">
            Due is checking this
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-white">
            Understanding your expiry
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/58">
            Due is reading the source, separating signal from noise, and
            preparing the expiry information for review.
          </p>
        </div>
      </div>

      <div className="mt-8 space-y-3">
        {steps.map((step, index) => (
          <div
            className={`due-reveal flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.055] px-4 py-3 ${
              index === 0
                ? "due-delay-1"
                : index === 1
                  ? "due-delay-2"
                  : "due-delay-3"
            }`}
            key={step}
          >
            <span
              className={`grid h-7 w-7 place-items-center rounded-full ${
                index === 2
                  ? "bg-[color:var(--gold)] text-[color:var(--obsidian)]"
                  : "bg-[color:var(--gold)]/12 text-[color:var(--gold-soft)]"
              }`}
            >
              <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
            </span>
            <span className="text-sm font-medium text-white">{step}</span>
          </div>
        ))}
      </div>

      <div
        aria-label="Expiry check in progress"
        className="mt-8 h-2 overflow-hidden rounded-full bg-white/10"
        role="progressbar"
      >
        <div className="h-full w-2/3 rounded-full bg-[color:var(--gold)] motion-safe:animate-[due-progress_1.4s_ease-in-out_infinite]" />
      </div>
    </div>
  );
}
