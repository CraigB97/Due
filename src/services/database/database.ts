import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { schema } from "./schema.ts";

const databases = new Map<string, DatabaseSync>();

export function getDatabasePath() {
  return (
    process.env.DUE_DATABASE_PATH ?? join(process.cwd(), "data", "due.sqlite")
  );
}

export function createDatabase(databasePath: string) {
  mkdirSync(dirname(databasePath), { recursive: true });

  const database = new DatabaseSync(databasePath);
  database.exec("PRAGMA foreign_keys = ON;");
  database.exec(schema);

  return database;
}

export function getDatabase() {
  const databasePath = getDatabasePath();
  const existingDatabase = databases.get(databasePath);

  if (existingDatabase) {
    existingDatabase.exec(schema);
    return existingDatabase;
  }

  const database = createDatabase(databasePath);
  databases.set(databasePath, database);

  return database;
}
