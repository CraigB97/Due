"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  CalendarClock,
  Check,
  Crown,
  Info,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import { saveExpiryItemAction } from "@/app/actions/save-expiry";
import { EmailSignInForm } from "@/components/auth/email-sign-in-form";
import {
  clearPendingExpiry,
  storePendingExpiry,
} from "@/components/expiry/pending-expiry-saver";
import { pricingConfig } from "@/config/pricing";
import type { ExtractionResult as ExtractionResultModel } from "@/services/extraction/types";

type ExtractionResultProps = {
  result: ExtractionResultModel;
  onReset: () => void;
};

export function ExtractionResult({ result, onReset }: ExtractionResultProps) {
  const [isPending, startTransition] = useTransition();
  const [trackState, setTrackState] = useState<
    "idle" | "auth_required" | "saved" | "upgrade_required" | "error"
  >("idle");
  const [trackMessage, setTrackMessage] = useState("");
  const isExtracted = result.status === "extracted";
  const statusLabel = isExtracted
    ? "Extraction ready"
    : result.status === "unsupported"
      ? "Extractor prepared"
      : "Needs a clearer source";
  const StatusIcon = isExtracted
    ? Check
    : result.status === "unsupported"
      ? Info
      : ShieldAlert;
  const confidenceLabel =
    result.confidenceScore > 0
      ? `${result.confidenceScore}% confidence`
      : `${result.confidence} confidence`;
  const upgradeExplanation =
    result.sourceKind === "url"
      ? "Free includes one-time SSL checks. Due Pro adds saved SSL monitoring, unlimited tracking, and automatic reminders."
      : "Your Free Vault holds up to 3 tracked expiries. Due Pro adds unlimited tracking and automatic reminders.";
  const resultRows = [
    { label: "Type", value: result.type },
    { label: "Source", value: result.source },
    { label: "Confidence", value: confidenceLabel },
  ];

  function handleTrack() {
    setTrackMessage("");

    startTransition(async () => {
      const saveResult = await saveExpiryItemAction(result);

      if (saveResult.ok) {
        clearPendingExpiry();
        setTrackState("saved");
        setTrackMessage("Due has this now.");
        return;
      }

      if (saveResult.reason === "auth_required") {
        storePendingExpiry(result);
        setTrackState("auth_required");
        setTrackMessage(saveResult.message);
        return;
      }

      if (
        saveResult.reason === "plan_required" ||
        saveResult.reason === "limit_reached"
      ) {
        setTrackState("upgrade_required");
        setTrackMessage(saveResult.message);
        return;
      }

      setTrackState("error");
      setTrackMessage(saveResult.message);
    });
  }

  return (
    <div className="due-depth-card due-reveal overflow-hidden rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--surface)] shadow-2xl shadow-black/10">
      <div className="due-result-header bg-[color:var(--obsidian)] p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium text-[color:var(--gold-soft)]">
              {statusLabel}
            </p>
            <h2 className="mt-2 text-3xl font-semibold leading-tight text-white">
              {result.assetName}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/58">
              {result.summary}
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[color:var(--gold)]/30 bg-[color:var(--gold)]/12 px-4 py-2 text-sm font-semibold text-[color:var(--gold-soft)]">
            <StatusIcon aria-hidden="true" className="h-4 w-4" />
            {confidenceLabel}
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-7">
        <div className="due-result-expiry due-depth-card rounded-[1.25rem] border border-[#d9c6a5] bg-[#f7efe2] p-5">
          <div className="flex items-center gap-3 text-sm font-semibold text-[color:var(--muted)]">
            <CalendarClock
              aria-hidden="true"
              className="h-4 w-4 text-[color:var(--accent)]"
            />
            Expires
          </div>
          <p className="mt-3 text-5xl font-semibold leading-none text-[color:var(--obsidian)] sm:text-6xl">
            {result.expiryDate ?? "Not detected"}
          </p>
          {isExtracted && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-[color:var(--surface)] px-3 py-1.5 text-sm font-semibold text-[color:var(--accent-strong)]">
              <Check aria-hidden="true" className="h-4 w-4" />
              Ready for Due to remember
            </p>
          )}
        </div>

        <div className="due-result-details mt-4 grid gap-3 md:grid-cols-3">
          {resultRows.map((row) => (
            <div
              className="rounded-2xl border border-[#e4d3b8] bg-[color:var(--surface-soft)] px-4 py-3"
              key={row.label}
            >
              <span className="text-xs font-medium text-[color:var(--muted)]">
                {row.label}
              </span>
              <span className="mt-1 block text-sm font-semibold text-[#161513]">
                {row.value}
              </span>
            </div>
          ))}
        </div>

        {result.detectedInformation.length > 0 && (
          <div className="due-result-details mt-6 rounded-2xl bg-[rgba(239,215,157,0.36)] p-4">
            <p className="text-sm font-semibold text-[#5b421d]">
              Detected information
            </p>
            <div className="mt-3 space-y-2">
              {result.detectedInformation.map((item) => (
                <div
                  className="flex flex-col gap-1 text-sm leading-6 sm:flex-row sm:justify-between sm:gap-6"
                  key={item.label}
                >
                  <span className="text-[#7b6133]">{item.label}</span>
                  <span className="font-medium text-[#4d3718]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="due-result-actions mt-8 flex flex-col gap-3 sm:flex-row">
          {isExtracted && (
            <>
              {trackState === "saved" ? (
                <Link
                  className="due-tactile inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[color:var(--obsidian)] px-6 text-sm font-semibold text-white shadow-lg shadow-black/15 hover:bg-[color:var(--charcoal)] focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.18)] sm:w-auto"
                  href="/dashboard"
                >
                  <Check aria-hidden="true" className="h-4 w-4" />
                  View dashboard
                </Link>
              ) : (
                <button
                  className="due-tactile inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[color:var(--obsidian)] px-6 text-sm font-semibold text-white shadow-lg shadow-black/15 hover:bg-[color:var(--charcoal)] focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.18)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  disabled={isPending}
                  onClick={handleTrack}
                  type="button"
                >
                  <Check aria-hidden="true" className="h-4 w-4" />
                  {isPending ? "Remembering..." : "Let Due remember this"}
                </button>
              )}
              <button
                className="due-tactile inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[color:var(--line)] bg-[color:var(--surface-soft)] px-6 text-sm font-semibold text-[#161513] hover:border-[#d2bf9f] hover:bg-[#f7eddf] focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.16)] sm:w-auto"
                type="button"
              >
                <CalendarPlus aria-hidden="true" className="h-4 w-4" />
                Add to Calendar
              </button>
            </>
          )}
          <button
            className="due-tactile inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-[color:var(--muted)] hover:text-[#161513] focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.16)] sm:w-auto"
            onClick={onReset}
            type="button"
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4" />
            Check another
          </button>
        </div>

        {trackMessage && (
          <div
            aria-live="polite"
            className={`mt-5 rounded-2xl border p-4 ${
              trackState === "error"
                ? "border-[#d8a06e] bg-[#fff2df]"
                : "border-[#d9c6a5] bg-[#f7efe2]"
            }`}
            role={trackState === "error" ? "alert" : "status"}
          >
            <p className="text-sm font-semibold text-[#161513]">
              {trackMessage}
            </p>
            {trackState === "auth_required" && (
              <div className="mt-4 max-w-md">
                <EmailSignInForm onSignedIn={handleTrack} />
              </div>
            )}
            {trackState === "saved" && (
              <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">
                You can return to your Due Vault later and see the reminder
                schedule whenever you need certainty.
              </p>
            )}
            {trackState === "upgrade_required" && (
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  className="due-tactile inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[color:var(--obsidian)] px-5 text-sm font-semibold text-white hover:bg-[color:var(--charcoal)] focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.18)]"
                  href="/pricing"
                >
                  <Crown aria-hidden="true" className="h-4 w-4" />
                  Upgrade to Pro · {pricingConfig.pro.price}{" "}
                  {pricingConfig.pro.interval}
                </Link>
                <p className="text-sm leading-6 text-[color:var(--muted)]">
                  {upgradeExplanation}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
