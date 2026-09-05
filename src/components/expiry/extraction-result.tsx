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
    <div className="due-result-shell due-depth-card due-reveal overflow-hidden rounded-[1.5rem] border border-[#ead8ad]/22 bg-[#11100d] text-white shadow-2xl shadow-black/24">
      <div className="due-result-header border-b border-white/10 p-5 sm:p-7">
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
        <div className="due-result-expiry due-depth-card rounded-[1.25rem] border border-[#ead8ad]/20 bg-[#efe5d5]/10 p-5 shadow-[inset_0_1px_0_rgba(255,249,239,0.05)]">
          <div className="flex items-center gap-3 text-sm font-semibold text-white/58">
            <CalendarClock
              aria-hidden="true"
              className="h-4 w-4 text-[color:var(--gold-soft)]"
            />
            Expires
          </div>
          <p className="mt-3 text-5xl font-semibold leading-none text-[color:var(--surface)] sm:text-6xl">
            {result.expiryDate ?? "Not detected"}
          </p>
          {isExtracted && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-[color:var(--gold)]/22 bg-[color:var(--gold)]/12 px-3 py-1.5 text-sm font-semibold text-[color:var(--gold-soft)]">
              <Check aria-hidden="true" className="h-4 w-4" />
              Ready for Due to remember
            </p>
          )}
        </div>

        <div className="due-result-details mt-4 grid gap-3 md:grid-cols-3">
          {resultRows.map((row) => (
            <div
              className="rounded-2xl border border-[#ead8ad]/14 bg-[#efe5d5]/10 px-4 py-3"
              key={row.label}
            >
              <span className="text-xs font-medium text-white/52">
                {row.label}
              </span>
              <span className="mt-1 block text-sm font-semibold text-white">
                {row.value}
              </span>
            </div>
          ))}
        </div>

        {result.detectedInformation.length > 0 && (
          <div className="due-result-details mt-6 rounded-2xl border border-[#ead8ad]/14 bg-[#ead8ad]/10 p-4">
            <p className="text-sm font-semibold text-[color:var(--gold-soft)]">
              Detected information
            </p>
            <div className="mt-3 space-y-2">
              {result.detectedInformation.map((item) => (
                <div
                  className="flex flex-col gap-1 text-sm leading-6 sm:flex-row sm:justify-between sm:gap-6"
                  key={item.label}
                >
                  <span className="text-white/52">{item.label}</span>
                  <span className="font-medium text-white/82">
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
                  className="due-tactile inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[color:var(--gold)] px-6 text-sm font-semibold text-[color:var(--obsidian)] shadow-lg shadow-black/25 hover:bg-[color:var(--gold-soft)] focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.22)] sm:w-auto"
                  href="/dashboard"
                >
                  <Check aria-hidden="true" className="h-4 w-4" />
                  View dashboard
                </Link>
              ) : (
                <button
                  className="due-tactile inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[color:var(--gold)] px-6 text-sm font-semibold text-[color:var(--obsidian)] shadow-lg shadow-black/25 hover:bg-[color:var(--gold-soft)] focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.22)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  disabled={isPending}
                  onClick={handleTrack}
                  type="button"
                >
                  <Check aria-hidden="true" className="h-4 w-4" />
                  {isPending ? "Remembering..." : "Let Due remember this"}
                </button>
              )}
              <button
                className="due-tactile inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/12 bg-white/[0.06] px-6 text-sm font-semibold text-white/76 hover:border-[#ead8ad]/36 hover:text-white focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.16)] sm:w-auto"
                type="button"
              >
                <CalendarPlus aria-hidden="true" className="h-4 w-4" />
                Add to Calendar
              </button>
            </>
          )}
          <button
            className="due-tactile inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-sm font-semibold text-white/52 hover:text-white focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.16)] sm:w-auto"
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
                ? "border-[#d8a06e]/36 bg-[#7a4115]/22"
                : "border-[#ead8ad]/18 bg-[#efe5d5]/10"
            }`}
            role={trackState === "error" ? "alert" : "status"}
          >
            <p
              className={`text-sm font-semibold ${
                trackState === "error" ? "text-[#ffd9bd]" : "text-white"
              }`}
            >
              {trackMessage}
            </p>
            {trackState === "auth_required" && (
              <div className="mt-4 max-w-md rounded-2xl bg-[color:var(--surface)] p-4 text-[color:var(--obsidian)]">
                <EmailSignInForm onSignedIn={handleTrack} />
              </div>
            )}
            {trackState === "saved" && (
              <p className="mt-2 text-sm leading-6 text-white/58">
                You can return to your Due Vault later and see the reminder
                schedule whenever you need certainty.
              </p>
            )}
            {trackState === "upgrade_required" && (
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  className="due-tactile inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[color:var(--gold)] px-5 text-sm font-semibold text-[color:var(--obsidian)] hover:bg-[color:var(--gold-soft)] focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.22)]"
                  href="/pricing"
                >
                  <Crown aria-hidden="true" className="h-4 w-4" />
                  Upgrade to Pro · {pricingConfig.pro.price}{" "}
                  {pricingConfig.pro.interval}
                </Link>
                <p className="text-sm leading-6 text-white/58">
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
