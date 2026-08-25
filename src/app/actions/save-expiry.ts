"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/services/auth/session";
import {
  checkCanTrackExtraction,
  getEntitlementSummary,
} from "@/services/entitlements/service";
import { trackEvent } from "@/services/analytics/events";
import type { ExtractionResult } from "@/services/extraction/types";
import { saveExtractionResult } from "@/services/expiry-items/save-extraction";

export async function saveExpiryItemAction(result: ExtractionResult) {
  const user = await getCurrentUser();

  if (!user) {
    return {
      ok: false as const,
      reason: "auth_required" as const,
      message: "Sign in to track this expiry with Due.",
    };
  }

  try {
    const access = await checkCanTrackExtraction({
      userId: user.id,
      result,
    });

    if (!access.allowed) {
      return {
        ok: false as const,
        reason: access.reason ?? "plan_required",
        message:
          access.message ??
          "Upgrade to Due Pro to let Due remember and remind you automatically.",
      };
    }

    const entitlements = await getEntitlementSummary(user.id);
    const saved = await saveExtractionResult({
      userId: user.id,
      result,
      createReminders: entitlements.features.automaticReminders,
    });

    if (!saved.ok) {
      return {
        ok: false as const,
        reason: "not_trackable" as const,
        message: saved.message,
      };
    }

    revalidatePath("/dashboard");
    trackEvent({
      name: "expiry_tracked",
      properties: {
        planType: entitlements.plan.planType,
        sourceKind: result.sourceKind,
      },
    });

    return {
      ok: true as const,
      itemId: saved.item.id,
      reminderCount: saved.reminders.length,
      planType: entitlements.plan.planType,
    };
  } catch {
    return {
      ok: false as const,
      reason: "error" as const,
      message: "Due could not save this right now. Please try again.",
    };
  }
}
