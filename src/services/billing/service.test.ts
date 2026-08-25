import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { getOrCreateUser } from "../auth/repository.ts";
import { createDatabase } from "../database/database.ts";
import { getEntitlementSummary } from "../entitlements/service.ts";
import { getUserSubscription } from "./repository.ts";
import { handleStripeWebhookEvent } from "./service.ts";

function createTestDatabase() {
  const directory = mkdtempSync(join(tmpdir(), "due-billing-"));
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

test("checkout completion activates Due Pro entitlements", async () => {
  const { database, cleanup } = createTestDatabase();

  try {
    const user = await getOrCreateUser("pro-billing@example.com", database);

    await handleStripeWebhookEvent({
      database,
      event: {
        id: "evt_checkout",
        type: "checkout.session.completed",
        data: {
          object: {
            id: "cs_test",
            mode: "subscription",
            status: "complete",
            customer: "cus_123",
            subscription: "sub_123",
            metadata: {
              userId: user.id,
            },
          },
        },
      },
    });

    const subscription = await getUserSubscription(user.id, database);
    const entitlements = await getEntitlementSummary(user.id, database);

    assert.equal(subscription?.customerId, "cus_123");
    assert.equal(subscription?.subscriptionId, "sub_123");
    assert.equal(subscription?.status, "active");
    assert.equal(entitlements.features.unlimitedTracking, true);
    assert.equal(entitlements.features.automaticReminders, true);
  } finally {
    cleanup();
  }
});

test("subscription cancellation returns the user to Free", async () => {
  const { database, cleanup } = createTestDatabase();

  try {
    const user = await getOrCreateUser("cancelled@example.com", database);

    await handleStripeWebhookEvent({
      database,
      event: {
        id: "evt_checkout",
        type: "checkout.session.completed",
        data: {
          object: {
            id: "cs_test",
            mode: "subscription",
            customer: "cus_456",
            subscription: "sub_456",
            metadata: {
              userId: user.id,
            },
          },
        },
      },
    });
    await handleStripeWebhookEvent({
      database,
      event: {
        id: "evt_cancelled",
        type: "customer.subscription.deleted",
        data: {
          object: {
            id: "sub_456",
            customer: "cus_456",
            status: "canceled",
          },
        },
      },
    });

    const subscription = await getUserSubscription(user.id, database);
    const entitlements = await getEntitlementSummary(user.id, database);

    assert.equal(subscription?.status, "cancelled");
    assert.equal(entitlements.features.unlimitedTracking, false);
    assert.equal(entitlements.features.automaticReminders, false);
  } finally {
    cleanup();
  }
});
