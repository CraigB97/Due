import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { getDatabase } from "../database/database.ts";
import {
  asIsoString,
  queryPostgres,
  shouldUsePostgres,
} from "../database/postgres.ts";
import type { Session, User } from "./types.ts";

type UserRow = {
  id: string;
  email: string;
  created_at: string;
};

type SessionRow = {
  id: string;
  user_id: string;
  token_hash: string;
  created_at: string;
  expires_at: string;
};

function mapUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    createdAt: asIsoString(row.created_at),
  };
}

function mapSession(row: SessionRow): Session {
  return {
    id: row.id,
    userId: row.user_id,
    tokenHash: row.token_hash,
    createdAt: asIsoString(row.created_at),
    expiresAt: asIsoString(row.expires_at),
  };
}

export async function getUserByEmail(email: string, database?: DatabaseSync) {
  if (shouldUsePostgres(database)) {
    const [row] = await queryPostgres<UserRow>(
      "SELECT id, email, created_at FROM users WHERE email = $1",
      [email],
    );

    return row ? mapUser(row) : null;
  }

  const sqlite = database ?? getDatabase();
  const row = sqlite
    .prepare("SELECT id, email, created_at FROM users WHERE email = ?")
    .get(email) as UserRow | undefined;

  return row ? mapUser(row) : null;
}

export async function getUserById(id: string, database?: DatabaseSync) {
  if (shouldUsePostgres(database)) {
    const [row] = await queryPostgres<UserRow>(
      "SELECT id, email, created_at FROM users WHERE id = $1",
      [id],
    );

    return row ? mapUser(row) : null;
  }

  const sqlite = database ?? getDatabase();
  const row = sqlite
    .prepare("SELECT id, email, created_at FROM users WHERE id = ?")
    .get(id) as UserRow | undefined;

  return row ? mapUser(row) : null;
}

export async function getOrCreateUser(email: string, database?: DatabaseSync) {
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await getUserByEmail(normalizedEmail, database);

  if (existingUser) {
    return existingUser;
  }

  const now = new Date().toISOString();
  const id = randomUUID();

  if (shouldUsePostgres(database)) {
    const [row] = await queryPostgres<UserRow>(
      `INSERT INTO users (id, email, created_at)
      VALUES ($1, $2, $3)
      ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email
      RETURNING id, email, created_at`,
      [id, normalizedEmail, now],
    );

    return mapUser(row);
  }

  const sqlite = database ?? getDatabase();
  sqlite
    .prepare("INSERT INTO users (id, email, created_at) VALUES (?, ?, ?)")
    .run(id, normalizedEmail, now);

  return {
    id,
    email: normalizedEmail,
    createdAt: now,
  };
}

export async function createSession({
  userId,
  tokenHash,
  expiresAt,
  database,
}: {
  userId: string;
  tokenHash: string;
  expiresAt: string;
  database?: DatabaseSync;
}) {
  const session: Session = {
    id: randomUUID(),
    userId,
    tokenHash,
    createdAt: new Date().toISOString(),
    expiresAt,
  };

  if (shouldUsePostgres(database)) {
    await queryPostgres(
      `INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at)
      VALUES ($1, $2, $3, $4, $5)`,
      [
        session.id,
        session.userId,
        session.tokenHash,
        session.createdAt,
        session.expiresAt,
      ],
    );

    return session;
  }

  const sqlite = database ?? getDatabase();
  sqlite
    .prepare(
      "INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at) VALUES (?, ?, ?, ?, ?)",
    )
    .run(
      session.id,
      session.userId,
      session.tokenHash,
      session.createdAt,
      session.expiresAt,
    );

  return session;
}

export async function getSessionByTokenHash(
  tokenHash: string,
  database?: DatabaseSync,
) {
  if (shouldUsePostgres(database)) {
    const [row] = await queryPostgres<SessionRow>(
      `SELECT id, user_id, token_hash, created_at, expires_at
      FROM sessions
      WHERE token_hash = $1`,
      [tokenHash],
    );

    return row ? mapSession(row) : null;
  }

  const sqlite = database ?? getDatabase();
  const row = sqlite
    .prepare(
      "SELECT id, user_id, token_hash, created_at, expires_at FROM sessions WHERE token_hash = ?",
    )
    .get(tokenHash) as SessionRow | undefined;

  return row ? mapSession(row) : null;
}

export async function deleteSessionByTokenHash(
  tokenHash: string,
  database?: DatabaseSync,
) {
  if (shouldUsePostgres(database)) {
    await queryPostgres("DELETE FROM sessions WHERE token_hash = $1", [
      tokenHash,
    ]);
    return;
  }

  const sqlite = database ?? getDatabase();
  sqlite.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
}
