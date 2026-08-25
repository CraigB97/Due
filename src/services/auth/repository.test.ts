import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createDatabase } from "../database/database.ts";
import {
  createSession,
  deleteSessionByTokenHash,
  getOrCreateUser,
  getSessionByTokenHash,
} from "./repository.ts";

function createTestDatabase() {
  const directory = mkdtempSync(join(tmpdir(), "due-auth-"));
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

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

test("creates and deletes email sessions", async () => {
  const { database, cleanup } = createTestDatabase();

  try {
    const user = await getOrCreateUser("person@example.com", database);
    const tokenHash = hashToken("session-token");
    const expiresAt = new Date("2027-01-01T00:00:00.000Z").toISOString();

    const session = await createSession({
      userId: user.id,
      tokenHash,
      expiresAt,
      database,
    });

    assert.equal(session.userId, user.id);
    assert.equal(
      (await getSessionByTokenHash(tokenHash, database))?.id,
      session.id,
    );

    await deleteSessionByTokenHash(tokenHash, database);

    assert.equal(await getSessionByTokenHash(tokenHash, database), null);
  } finally {
    cleanup();
  }
});
