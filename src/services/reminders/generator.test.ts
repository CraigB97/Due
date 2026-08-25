import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createDatabase } from "../database/database.ts";
import { createExpiryItem } from "../expiry-items/repository.ts";
import { getOrCreateUser } from "../auth/repository.ts";
import { generateDefaultRemindersForExpiryItem } from "./generator.ts";
import { listRemindersForExpiryItem } from "./repository.ts";

function createTestDatabase() {
  const directory = mkdtempSync(join(tmpdir(), "due-reminders-"));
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

test("generates default reminders for a tracked expiry item", async () => {
  const { database, cleanup } = createTestDatabase();

  try {
    const user = await getOrCreateUser("reminders@example.com", database);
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

    const reminders = await generateDefaultRemindersForExpiryItem({
      expiryItemId: item.id,
      expiryDate: item.expiryDate,
      database,
      now: new Date("2026-08-22T00:00:00.000Z"),
    });

    assert.equal(reminders.length, 4);
    assert.deepEqual(
      reminders.map((reminder) => reminder.reminderType),
      ["90_days", "30_days", "7_days", "1_day"],
    );
  } finally {
    cleanup();
  }
});

test("prevents duplicate reminders for the same expiry item", async () => {
  const { database, cleanup } = createTestDatabase();

  try {
    const user = await getOrCreateUser("duplicate@example.com", database);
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

    await generateDefaultRemindersForExpiryItem({
      expiryItemId: item.id,
      expiryDate: item.expiryDate,
      database,
      now: new Date("2026-08-22T00:00:00.000Z"),
    });
    await generateDefaultRemindersForExpiryItem({
      expiryItemId: item.id,
      expiryDate: item.expiryDate,
      database,
      now: new Date("2026-08-22T00:00:00.000Z"),
    });

    const reminders = await listRemindersForExpiryItem(item.id, database);

    assert.equal(reminders.length, 4);
  } finally {
    cleanup();
  }
});

test("does not create reminders for already expired items", async () => {
  const { database, cleanup } = createTestDatabase();

  try {
    const user = await getOrCreateUser("expired@example.com", database);
    const item = await createExpiryItem(
      {
        userId: user.id,
        assetName: "Expired Certificate",
        assetType: "Certificate",
        expiryDate: "2026-01-01T00:00:00.000Z",
        sourceType: "certificate",
        sourceDetails: "certificate.pem",
        confidence: 98,
      },
      database,
    );

    const reminders = await generateDefaultRemindersForExpiryItem({
      expiryItemId: item.id,
      expiryDate: item.expiryDate,
      database,
      now: new Date("2026-08-22T00:00:00.000Z"),
    });

    assert.equal(reminders.length, 0);
    assert.equal(
      (await listRemindersForExpiryItem(item.id, database)).length,
      0,
    );
  } finally {
    cleanup();
  }
});
