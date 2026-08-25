import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { getOrCreateUser } from "../auth/repository.ts";
import { createDatabase } from "../database/database.ts";
import { createExpiryItem } from "../expiry-items/repository.ts";
import type { EmailProvider } from "../notifications/types.ts";
import { processPendingReminders } from "./processor.ts";
import { createReminder, listRemindersForExpiryItem } from "./repository.ts";

function createTestDatabase() {
  const directory = mkdtempSync(join(tmpdir(), "due-reminder-processor-"));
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

test("processes pending reminders and marks them as sent", async () => {
  const { database, cleanup } = createTestDatabase();
  let sendCount = 0;
  const provider: EmailProvider = {
    name: "test",
    async sendEmail() {
      sendCount += 1;

      return {
        ok: true,
        provider: "test",
        providerMessageId: "message-id",
      };
    },
  };

  try {
    const user = await getOrCreateUser("processor@example.com", database);
    const item = await createExpiryItem(
      {
        userId: user.id,
        assetName: "AWS Certification",
        assetType: "Certification",
        expiryDate: "2027-02-18T00:00:00.000Z",
        sourceType: "text",
        sourceDetails: "User text input",
        confidence: 98,
      },
      database,
    );
    await createReminder(
      {
        expiryItemId: item.id,
        scheduledDate: "2026-11-20T00:00:00.000Z",
        reminderType: "90_days",
      },
      database,
    );

    const result = await processPendingReminders({
      asOf: "2026-11-20T00:00:00.000Z",
      database,
      provider,
    });
    const reminders = await listRemindersForExpiryItem(item.id, database);
    const secondResult = await processPendingReminders({
      asOf: "2026-11-20T00:00:00.000Z",
      database,
      provider,
    });

    assert.equal(result.checkedCount, 1);
    assert.equal(result.sentCount, 1);
    assert.equal(result.failedCount, 0);
    assert.equal(secondResult.checkedCount, 0);
    assert.equal(sendCount, 1);
    assert.equal(reminders[0].status, "sent");
    assert.ok(reminders[0].sentAt);
  } finally {
    cleanup();
  }
});

test("keeps failed reminders pending and records the failure", async () => {
  const { database, cleanup } = createTestDatabase();
  const provider: EmailProvider = {
    name: "test",
    async sendEmail() {
      return {
        ok: false,
        provider: "test",
        error: "provider unavailable",
      };
    },
  };

  try {
    const user = await getOrCreateUser("failed@example.com", database);
    const item = await createExpiryItem(
      {
        userId: user.id,
        assetName: "Vehicle Insurance",
        assetType: "Insurance",
        expiryDate: "2027-01-31T00:00:00.000Z",
        sourceType: "text",
        sourceDetails: "User text input",
        confidence: 98,
      },
      database,
    );
    await createReminder(
      {
        expiryItemId: item.id,
        scheduledDate: "2027-01-01T00:00:00.000Z",
        reminderType: "30_days",
      },
      database,
    );

    const result = await processPendingReminders({
      asOf: "2027-01-01T00:00:00.000Z",
      database,
      provider,
    });
    const reminders = await listRemindersForExpiryItem(item.id, database);

    assert.equal(result.checkedCount, 1);
    assert.equal(result.sentCount, 0);
    assert.equal(result.failedCount, 1);
    assert.equal(reminders[0].status, "pending");
    assert.equal(reminders[0].sentAt, null);
  } finally {
    cleanup();
  }
});
