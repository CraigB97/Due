"use client";

import { useState } from "react";
import { extractExpiryAction } from "@/app/actions/extract-expiry";
import { ExpiryInput } from "./expiry-input";
import { ExtractionResult } from "./extraction-result";
import { ProcessingState } from "./processing-state";
import type { ExtractionResult as ExtractionResultModel } from "@/services/extraction/types";
import type { ExpiryInputMode } from "./types";

type Stage = "input" | "processing" | "result";

function wait(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

export function ExpiryExperience() {
  const [stage, setStage] = useState<Stage>("input");
  const [processingMode, setProcessingMode] = useState<ExpiryInputMode>("text");
  const [result, setResult] = useState<ExtractionResultModel | null>(null);

  async function handleSubmit(formData: FormData) {
    setResult(null);
    setProcessingMode(
      String(formData.get("mode") ?? "text") as ExpiryInputMode,
    );
    setStage("processing");

    try {
      const [extractionResult] = await Promise.all([
        extractExpiryAction(formData),
        wait(1100),
      ]);

      setResult(extractionResult);
      setStage("result");
    } catch {
      setResult({
        status: "failed",
        assetName: "Extraction interrupted",
        type: "Unknown",
        expiryDate: null,
        expiryDateIso: null,
        source: "Current submission",
        sourceKind: "unknown",
        confidence: "Low",
        confidenceScore: 0,
        summary:
          "Due could not complete this extraction. Please try the same source again.",
        detectedInformation: [],
      });
      setStage("result");
    }
  }

  function handleReset() {
    setResult(null);
    setStage("input");
  }

  return (
    <section
      className="due-workspace due-scroll-depth mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 lg:px-12 lg:py-28"
      id="check-expiry"
    >
      <div className="relative mb-12 grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(18rem,0.45fr)] lg:items-end">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold text-[color:var(--accent-strong)]">
            Capture
          </p>
          <h2 className="mt-3 text-4xl font-semibold leading-tight text-[color:var(--obsidian)] sm:text-5xl">
            Hand Due the source. Review the important date.
          </h2>
          <p className="mt-5 max-w-3xl text-base leading-7 text-[color:var(--obsidian)]/68 sm:text-lg">
            Provide text, a certificate file, or a public HTTPS URL. Due will
            look for the date that matters and show you what it found.
          </p>
        </div>
        <p className="max-w-sm text-sm leading-6 text-[color:var(--obsidian)]/64 lg:justify-self-end">
          This is the handoff: Due reads the source, surfaces the date, and lets
          you decide what it remembers.
        </p>
      </div>

      <div className="due-stage-shell" aria-live="polite">
        <div className="due-stage-transition" key={stage}>
          {stage === "input" && <ExpiryInput onSubmit={handleSubmit} />}
          {stage === "processing" && <ProcessingState mode={processingMode} />}
          {stage === "result" && result && (
            <ExtractionResult result={result} onReset={handleReset} />
          )}
        </div>
      </div>
    </section>
  );
}
