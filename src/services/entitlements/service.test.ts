import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { getOrCreateUser } from "../auth/repository.ts";
import { createDatabase } from "../database/database.ts";
import type { ExtractionResult } from "../extraction/types.ts";
import { createExpiryItem } from "../expiry-items/repository.ts";
import { setUserPlan } from "./repository.ts";
import {
  checkCanTrackExtraction,
  checkFeatureAccess,
  freeTrackedExpiryLimit,
  getEntitlementSummary,
} from "./service.ts";

function createTestDatabase() {
  const directory = mkdtempSync(join(tmpdir(), "due-entitlements-"));
  const databasePath = join(directory, "due.sqlite");
  const database = createDatabase(databasePath);

  return {
    database,
    cleanup: () => {
      database.close();
      rmSync(directory, { recursive: true, force: true });
    },
  };
}

async function createTrackedExpiry(
  userId: string,
  database: ReturnType<typeof createDatabase>,
) {
  return createExpiryItem(
    {
      userId,
      assetName: "AWS Certification",
      assetType: "Certification",
      expiryDate: "2027-02-18T00:00:00.000Z",
      sourceType: "text",
      sourceDetails: "User text input",
      confidence: 98,
    },
    database,
  );
}

const sslResult: ExtractionResult = {
  status: "extracted",
  assetName: "SSL Certificate",
  type: "SSL Certificate",
  expiryDate: "12 October 2026",
  expiryDateIso: "2026-10-12T00:00:00.000Z",
  source: "example.com",
  sourceKind: "url",
  confidence: "High",
  confidenceScore: 100,
  summary: "Due found a valid SSL certificate expiry date.",
  detectedInformation: [],
};

test("new users receive free plan entitlements by default", async () => {
  const { database, cleanup } = createTestDatabase();

  try {
    const user = await getOrCreateUser("free@example.com", database);
    const entitlements = await getEntitlementSummary(user.id, database);

    assert.equal(entitlements.plan.planType, "free");
    assert.equal(entitlements.plan.status, "active");
    assert.equal(entitlements.features.calendarExport, true);
    assert.equal(entitlements.features.automaticReminders, false);
    assert.equal(entitlements.features.savedSslMonitoring, false);
    assert.equal(entitlements.limits.trackedExpiries, freeTrackedExpiryLimit);
  } finally {
    cleanup();
  }
});

test("free users cannot exceed the tracked expiry limit", async () => {
  const { database, cleanup } = createTestDatabase();

  try {
    const user = await getOrCreateUser("limit@example.com", database);

    for (let index = 0; index < freeTrackedExpiryLimit; index += 1) {
      await createTrackedExpiry(user.id, database);
    }

    const decision = await checkFeatureAccess({
      userId: user.id,
      feature: "track_expiry",
      database,
    });

    assert.equal(decision.allowed, false);
    assert.equal(decision.reason, "limit_reached");
  } finally {
    cleanup();
  }
});

test("pro users receive unlimited tracking and automatic reminders", async () => {
  const { database, cleanup } = createTestDatabase();

  try {
    const user = await getOrCreateUser("pro@example.com", database);
    await setUserPlan({ userId: user.id, planType: "pro" }, database);

    for (let index = 0; index < freeTrackedExpiryLimit + 1; index += 1) {
      await createTrackedExpiry(user.id, database);
    }

    const entitlements = await getEntitlementSummary(user.id, database);

    assert.equal(entitlements.features.trackExpiry, true);
    assert.equal(entitlements.features.unlimitedTracking, true);
    assert.equal(entitlements.features.automaticReminders, true);
    assert.equal(entitlements.features.savedSslMonitoring, true);
    assert.equal(entitlements.limits.trackedExpiries, null);
  } finally {
    cleanup();
  }
});

test("saved SSL monitoring is a pro entitlement", async () => {
  const { database, cleanup } = createTestDatabase();

  try {
    const freeUser = await getOrCreateUser("ssl-free@example.com", database);
    const proUser = await getOrCreateUser("ssl-pro@example.com", database);
    await setUserPlan({ userId: proUser.id, planType: "pro" }, database);

    const freeDecision = await checkCanTrackExtraction({
      userId: freeUser.id,
      result: sslResult,
      database,
    });
    const proDecision = await checkCanTrackExtraction({
      userId: proUser.id,
      result: sslResult,
      database,
    });

    assert.equal(freeDecision.allowed, false);
    assert.equal(freeDecision.reason, "plan_required");
    assert.equal(proDecision.allowed, true);
  } finally {
    cleanup();
  }
});
