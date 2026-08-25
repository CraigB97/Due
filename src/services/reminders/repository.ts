import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { getDatabase } from "../database/database.ts";
import {
  asIsoString,
  queryPostgres,
  shouldUsePostgres,
} from "../database/postgres.ts";
import type {
  CreateReminderInput,
  Reminder,
  ReminderStatus,
  ReminderType,
} from "./types.ts";

type ReminderRow = {
  id: string;
  expiry_item_id: string;
  scheduled_date: string;
  reminder_type: ReminderType;
  status: ReminderStatus;
  sent_at: string | null;
  created_at: string;
};

function mapReminder(row: ReminderRow): Reminder {
  return {
    id: row.id,
    expiryItemId: row.expiry_item_id,
    scheduledDate: asIsoString(row.scheduled_date),
    reminderType: row.reminder_type,
    status: row.status,
    sentAt: row.sent_at ? asIsoString(row.sent_at) : null,
    createdAt: asIsoString(row.created_at),
  };
}

export async function createReminder(
  input: CreateReminderInput,
  database?: DatabaseSync,
) {
  if (shouldUsePostgres(database)) {
    const [existingReminder] = await queryPostgres<ReminderRow>(
      `SELECT id, expiry_item_id, scheduled_date, reminder_type, status, sent_at, created_at
      FROM reminders
      WHERE expiry_item_id = $1 AND reminder_type = $2`,
      [input.expiryItemId, input.reminderType],
    );

    if (existingReminder) {
      return mapReminder(existingReminder);
    }
  } else {
    const sqlite = database ?? getDatabase();
    const existingReminder = sqlite
      .prepare(
        `SELECT id, expiry_item_id, scheduled_date, reminder_type, status, sent_at, created_at
      FROM reminders
      WHERE expiry_item_id = ? AND reminder_type = ?`,
      )
      .get(input.expiryItemId, input.reminderType) as ReminderRow | undefined;

    if (existingReminder) {
      return mapReminder(existingReminder);
    }
  }

  const now = new Date().toISOString();
  const id = randomUUID();
  const status = input.status ?? "pending";

  if (shouldUsePostgres(database)) {
    await queryPostgres(
      `INSERT INTO reminders (
        id,
        expiry_item_id,
        scheduled_date,
        reminder_type,
        status,
        sent_at,
        created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (expiry_item_id, reminder_type) DO NOTHING`,
      [
        id,
        input.expiryItemId,
        input.scheduledDate,
        input.reminderType,
        status,
        null,
        now,
      ],
    );
  } else {
    const sqlite = database ?? getDatabase();
    sqlite
      .prepare(
        `INSERT INTO reminders (
        id,
        expiry_item_id,
        scheduled_date,
        reminder_type,
        status,
        sent_at,
        created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        id,
        input.expiryItemId,
        input.scheduledDate,
        input.reminderType,
        status,
        null,
        now,
      );
  }

  return {
    id,
    expiryItemId: input.expiryItemId,
    scheduledDate: input.scheduledDate,
    reminderType: input.reminderType,
    status,
    sentAt: null,
    createdAt: now,
  };
}

export async function listRemindersForExpiryItem(
  expiryItemId: string,
  database?: DatabaseSync,
) {
  if (shouldUsePostgres(database)) {
    const rows = await queryPostgres<ReminderRow>(
      `SELECT id, expiry_item_id, scheduled_date, reminder_type, status, sent_at, created_at
      FROM reminders
      WHERE expiry_item_id = $1
      ORDER BY scheduled_date ASC`,
      [expiryItemId],
    );

    return rows.map(mapReminder);
  }

  const sqlite = database ?? getDatabase();
  const rows = sqlite
    .prepare(
      `SELECT id, expiry_item_id, scheduled_date, reminder_type, status, sent_at, created_at
      FROM reminders
      WHERE expiry_item_id = ?
      ORDER BY scheduled_date ASC`,
    )
    .all(expiryItemId) as ReminderRow[];

  return rows.map(mapReminder);
}

export async function getNextReminderForExpiryItem(
  expiryItemId: string,
  database?: DatabaseSync,
) {
  if (shouldUsePostgres(database)) {
    const [row] = await queryPostgres<ReminderRow>(
      `SELECT id, expiry_item_id, scheduled_date, reminder_type, status, sent_at, created_at
      FROM reminders
      WHERE expiry_item_id = $1 AND status = 'pending'
      ORDER BY scheduled_date ASC
      LIMIT 1`,
      [expiryItemId],
    );

    return row ? mapReminder(row) : null;
  }

  const sqlite = database ?? getDatabase();
  const row = sqlite
    .prepare(
      `SELECT id, expiry_item_id, scheduled_date, reminder_type, status, sent_at, created_at
      FROM reminders
      WHERE expiry_item_id = ? AND status = 'pending'
      ORDER BY scheduled_date ASC
      LIMIT 1`,
    )
    .get(expiryItemId) as ReminderRow | undefined;

  return row ? mapReminder(row) : null;
}

export async function listPendingReminders(
  asOf: string = new Date().toISOString(),
  database?: DatabaseSync,
) {
  if (shouldUsePostgres(database)) {
    const rows = await queryPostgres<ReminderRow>(
      `SELECT id, expiry_item_id, scheduled_date, reminder_type, status, sent_at, created_at
      FROM reminders
      WHERE status = 'pending' AND scheduled_date <= $1
      ORDER BY scheduled_date ASC`,
      [asOf],
    );

    return rows.map(mapReminder);
  }

  const sqlite = database ?? getDatabase();
  const rows = sqlite
    .prepare(
      `SELECT id, expiry_item_id, scheduled_date, reminder_type, status, sent_at, created_at
      FROM reminders
      WHERE status = 'pending' AND scheduled_date <= ?
      ORDER BY scheduled_date ASC`,
    )
    .all(asOf) as ReminderRow[];

  return rows.map(mapReminder);
}

export async function markReminderSent(
  reminderId: string,
  sentAt: string = new Date().toISOString(),
  database?: DatabaseSync,
) {
  if (shouldUsePostgres(database)) {
    await queryPostgres(
      "UPDATE reminders SET status = 'sent', sent_at = $1 WHERE id = $2",
      [sentAt, reminderId],
    );
    return;
  }

  const sqlite = database ?? getDatabase();
  sqlite
    .prepare("UPDATE reminders SET status = 'sent', sent_at = ? WHERE id = ?")
    .run(sentAt, reminderId);
}
