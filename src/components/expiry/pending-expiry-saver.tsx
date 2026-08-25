"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Check, Crown } from "lucide-react";
import { saveExpiryItemAction } from "@/app/actions/save-expiry";
import { pricingConfig } from "@/config/pricing";
import type { ExtractionResult } from "@/services/extraction/types";

export const pendingExpiryStorageKey = "due_pending_expiry";

type PendingSaveState = "idle" | "saving" | "saved" | "upgrade" | "error";

type PendingExpirySaverState = {
  message: string;
  pendingExpiry: ExtractionResult | null;
  state: PendingSaveState;
};

function readPendingExpiry() {
  try {
    const stored = window.localStorage.getItem(pendingExpiryStorageKey);

    if (!stored) {
      return null;
    }

    return JSON.parse(stored) as ExtractionResult;
  } catch {
    clearPendingExpiry();
    return null;
  }
}

export function storePendingExpiry(result: ExtractionResult) {
  try {
    window.localStorage.setItem(
      pendingExpiryStorageKey,
      JSON.stringify(result),
    );
  } catch {
    // If local storage is unavailable, the sign-in prompt still works normally.
  }
}

export function clearPendingExpiry() {
  try {
    window.localStorage.removeItem(pendingExpiryStorageKey);
  } catch {
    // Nothing to clear when the browser blocks local storage access.
  }
}

export function PendingExpirySaver() {
  const hasStartedSave = useRef(false);
  const [saveState, setSaveState] = useState<PendingExpirySaverState>(() => {
    if (typeof window === "undefined") {
      return {
        message: "",
        pendingExpiry: null,
        state: "idle",
      };
    }

    const pendingExpiry = readPendingExpiry();

    return {
      message: pendingExpiry
        ? "Due is saving the expiry you asked it to remember."
        : "",
      pendingExpiry,
      state: pendingExpiry ? "saving" : "idle",
    };
  });
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const pendingExpiry = saveState.pendingExpiry;

    if (!pendingExpiry || hasStartedSave.current) {
      return;
    }

    hasStartedSave.current = true;

    startTransition(async () => {
      const result = await saveExpiryItemAction(pendingExpiry);

      if (result.ok) {
        clearPendingExpiry();
        setSaveState({
          message: "Your expiry is now protected in Due.",
          pendingExpiry: null,
          state: "saved",
        });
        return;
      }

      if (
        result.reason === "plan_required" ||
        result.reason === "limit_reached"
      ) {
        setSaveState({
          message: result.message,
          pendingExpiry,
          state: "upgrade",
        });
        return;
      }

      setSaveState({
        message: result.message,
        pendingExpiry,
        state: "error",
      });
    });
  }, [saveState.pendingExpiry]);

  if (saveState.state === "idle") {
    return null;
  }

  return (
    <section className="due-depth-card due-reveal mt-8 rounded-[1.35rem] border border-[color:var(--gold)]/30 bg-[color:var(--surface)] p-5 text-[color:var(--obsidian)] shadow-xl shadow-black/12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-[color:var(--accent-strong)]">
            <Check aria-hidden="true" className="h-4 w-4" />
            {saveState.state === "saving" || isPending
              ? "Finishing handoff"
              : saveState.state === "saved"
                ? "Protected by Due"
                : "Action needed"}
          </p>
          <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">
            {saveState.message}
          </p>
        </div>
        {saveState.state === "upgrade" && (
          <Link
            className="due-tactile inline-flex h-11 w-fit items-center justify-center gap-2 rounded-full bg-[color:var(--obsidian)] px-5 text-sm font-semibold text-white hover:bg-[color:var(--charcoal)]"
            href="/pricing"
          >
            <Crown aria-hidden="true" className="h-4 w-4" />
            Upgrade · {pricingConfig.pro.price} {pricingConfig.pro.interval}
          </Link>
        )}
      </div>
    </section>
  );
}
