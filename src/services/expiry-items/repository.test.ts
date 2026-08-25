import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { getOrCreateUser } from "../auth/repository.ts";
import { createDatabase } from "../database/database.ts";
import { saveExtractionResult } from "./save-extraction.ts";
import { listExpiryItemsForUser } from "./repository.ts";
import { listRemindersForExpiryItem } from "../reminders/repository.ts";
import type { ExtractionResult } from "../extraction/types.ts";

function createTestDatabase() {
  const directory = mkdtempSync(join(tmpdir(), "due-db-"));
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

const extractionResult: ExtractionResult = {
  status: "extracted",
  assetName: "AWS Certification",
  type: "Certification",
  expiryDate: "18 February 2027",
  expiryDateIso: "2027-02-18T00:00:00.000Z",
  source: "User text input",
  sourceKind: "text",
  confidence: "High",
  confidenceScore: 98,
  summary: "Due found AWS Certification and a clear expiry date.",
  detectedInformation: [],
};

test("creates an account once for a normalized email address", async () => {
  const { database, cleanup } = createTestDatabase();

  try {
    const firstUser = await getOrCreateUser("USER@example.com", database);
    const secondUser = await getOrCreateUser("user@example.com", database);

    assert.equal(firstUser.id, secondUser.id);
    assert.equal(firstUser.email, "user@example.com");
  } finally {
    cleanup();
  }
});

test("saves extracted expiry items for a user", async () => {
  const { database, cleanup } = createTestDatabase();

  try {
    const user = await getOrCreateUser("one@example.com", database);
    const saved = await saveExtractionResult({
      userId: user.id,
      result: extractionResult,
      database,
    });

    assert.equal(saved.ok, true);

    const items = await listExpiryItemsForUser(user.id, database);

    assert.equal(items.length, 1);
    assert.equal(items[0].assetName, "AWS Certification");
    assert.equal(items[0].assetType, "Certification");
    assert.equal(items[0].confidence, 98);
  } finally {
    cleanup();
  }
});

test("can save extracted expiry items without automatic reminders", async () => {
  const { database, cleanup } = createTestDatabase();

  try {
    const user = await getOrCreateUser("free-reminders@example.com", database);
    const saved = await saveExtractionResult({
      userId: user.id,
      result: extractionResult,
      database,
      createReminders: false,
    });

    assert.equal(saved.ok, true);

    if (saved.ok) {
      assert.equal(saved.reminders.length, 0);
      assert.equal(
        (await listRemindersForExpiryItem(saved.item.id, database)).length,
        0,
      );
    }
  } finally {
    cleanup();
  }
});

test("lists only the signed-in user's expiry items", async () => {
  const { database, cleanup } = createTestDatabase();

  try {
    const firstUser = await getOrCreateUser("one@example.com", database);
    const secondUser = await getOrCreateUser("two@example.com", database);

    await saveExtractionResult({
      userId: firstUser.id,
      result: extractionResult,
      database,
    });
    await saveExtractionResult({
      userId: secondUser.id,
      result: {
        ...extractionResult,
        assetName: "SSL Certificate",
        sourceKind: "url",
        source: "example.com",
      },
      database,
    });

    const firstUserItems = await listExpiryItemsForUser(firstUser.id, database);

    assert.equal(firstUserItems.length, 1);
    assert.equal(firstUserItems[0].assetName, "AWS Certification");
  } finally {
    cleanup();
  }
});
