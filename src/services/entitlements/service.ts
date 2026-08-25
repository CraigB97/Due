import type { DatabaseSync } from "node:sqlite";
import { pricingConfig } from "../../config/pricing.ts";
import { getUserSubscription } from "../billing/repository.ts";
import type { ExtractionResult } from "../extraction/types.ts";
import { countExpiryItemsForUser } from "../expiry-items/repository.ts";
import { ensureUserPlan } from "./repository.ts";
import type { EntitlementDecision, FeatureKey, UserPlan } from "./types.ts";

export const freeTrackedExpiryLimit = 3;

function hasActiveProPlan(plan: UserPlan) {
  return plan.planType === "pro" && plan.status === "active";
}

export async function getEntitlementSummary(
  userId: string,
  database?: DatabaseSync,
) {
  const plan = await ensureUserPlan(userId, database);
  const subscription = await getUserSubscription(userId, database);
  const trackedExpiryCount = await countExpiryItemsForUser(userId, database);
  const isPro = subscription?.status === "active" || hasActiveProPlan(plan);

  return {
    plan,
    subscription,
    trackedExpiryCount,
    limits: {
      trackedExpiries: isPro ? null : freeTrackedExpiryLimit,
    },
    features: {
      automaticReminders: isPro,
      calendarExport: true,
      dashboard: true,
      savedSslMonitoring: isPro,
      trackExpiry: isPro || trackedExpiryCount < freeTrackedExpiryLimit,
      unlimitedTracking: isPro,
    },
  };
}

export async function checkFeatureAccess({
  userId,
  feature,
  database,
}: {
  userId: string;
  feature: FeatureKey;
  database?: DatabaseSync;
}): Promise<EntitlementDecision> {
  const entitlements = await getEntitlementSummary(userId, database);

  if (feature === "track_expiry" && !entitlements.features.trackExpiry) {
    return {
      allowed: false,
      reason: "limit_reached",
      message: `Your Free Vault holds up to ${freeTrackedExpiryLimit} tracked expiries. Upgrade to Due Pro for unlimited tracking and automatic reminders at ${pricingConfig.pro.price} ${pricingConfig.pro.interval}.`,
    };
  }

  if (
    feature === "automatic_reminders" &&
    !entitlements.features.automaticReminders
  ) {
    return {
      allowed: false,
      reason: "plan_required",
      message: "Automatic Due reminders are included with Due Pro.",
    };
  }

  if (
    feature === "saved_ssl_monitoring" &&
    !entitlements.features.savedSslMonitoring
  ) {
    return {
      allowed: false,
      reason: "plan_required",
      message: `One-time SSL checks are available for Free. Saved SSL monitoring is included with Due Pro at ${pricingConfig.pro.price} ${pricingConfig.pro.interval}.`,
    };
  }

  return { allowed: true };
}

export async function checkCanTrackExtraction({
  userId,
  result,
  database,
}: {
  userId: string;
  result: ExtractionResult;
  database?: DatabaseSync;
}): Promise<EntitlementDecision> {
  const trackingAccess = await checkFeatureAccess({
    userId,
    feature: "track_expiry",
    database,
  });

  if (!trackingAccess.allowed) {
    return trackingAccess;
  }

  if (result.sourceKind === "url") {
    return checkFeatureAccess({
      userId,
      feature: "saved_ssl_monitoring",
      database,
    });
  }

  return { allowed: true };
}
