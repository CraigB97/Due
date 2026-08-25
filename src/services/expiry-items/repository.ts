import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { getDatabase } from "../database/database.ts";
import {
  asIsoString,
  queryPostgres,
  shouldUsePostgres,
} from "../database/postgres.ts";
import type {
  CreateExpiryItemInput,
  ExpiryItem,
  ExpiryItemWithReminder,
  ExpiryItemStatus,
} from "./types.ts";

type ExpiryItemRow = {
  id: string;
  user_id: string;
  asset_name: string;
  asset_type: string;
  expiry_date: string;
  source_type: string;
  source_details: string;
  confidence: number;
  created_at: string;
  updated_at: string;
  status: ExpiryItemStatus;
};

type ExpiryItemWithReminderRow = ExpiryItemRow & {
  last_reminder_sent_at: string | null;
  last_reminder_status: string | null;
  next_reminder_date: string | null;
  next_reminder_type: string | null;
  reminder_schedule: string | null;
};

function mapExpiryItem(row: ExpiryItemRow): ExpiryItem {
  return {
    id: row.id,
    userId: row.user_id,
    assetName: row.asset_name,
    assetType: row.asset_type,
    expiryDate: asIsoString(row.expiry_date),
    sourceType: row.source_type,
    sourceDetails: row.source_details,
    confidence: row.confidence,
    createdAt: asIsoString(row.created_at),
    updatedAt: asIsoString(row.updated_at),
    status: row.status,
  };
}

function inferStatus(expiryDate: string): ExpiryItemStatus {
  return new Date(expiryDate).getTime() < Date.now() ? "expired" : "active";
}

export async function createExpiryItem(
  input: CreateExpiryItemInput,
  database?: DatabaseSync,
) {
  const now = new Date().toISOString();
  const id = randomUUID();
  const status = inferStatus(input.expiryDate);

  if (shouldUsePostgres(database)) {
    await queryPostgres(
      `INSERT INTO expiry_items (
        id,
        user_id,
        asset_name,
        asset_type,
        expiry_date,
        source_type,
        source_details,
        confidence,
        created_at,
        updated_at,
        status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        id,
        input.userId,
        input.assetName,
        input.assetType,
        input.expiryDate,
        input.sourceType,
        input.sourceDetails,
        input.confidence,
        now,
        now,
        status,
      ],
    );
  } else {
    const sqlite = database ?? getDatabase();
    sqlite
      .prepare(
        `INSERT INTO expiry_items (
        id,
        user_id,
        asset_name,
        asset_type,
        expiry_date,
        source_type,
        source_details,
        confidence,
        created_at,
        updated_at,
        status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        id,
        input.userId,
        input.assetName,
        input.assetType,
        input.expiryDate,
        input.sourceType,
        input.sourceDetails,
        input.confidence,
        now,
        now,
        status,
      );
  }

  return {
    id,
    userId: input.userId,
    assetName: input.assetName,
    assetType: input.assetType,
    expiryDate: input.expiryDate,
    sourceType: input.sourceType,
    sourceDetails: input.sourceDetails,
    confidence: input.confidence,
    createdAt: now,
    updatedAt: now,
    status,
  };
}

export async function listExpiryItemsForUser(
  userId: string,
  database?: DatabaseSync,
) {
  if (shouldUsePostgres(database)) {
    const rows = await queryPostgres<ExpiryItemRow>(
      `SELECT
        id,
        user_id,
        asset_name,
        asset_type,
        expiry_date,
        source_type,
        source_details,
        confidence,
        created_at,
        updated_at,
        status
      FROM expiry_items
      WHERE user_id = $1
      ORDER BY expiry_date ASC, created_at DESC`,
      [userId],
    );

    return rows.map(mapExpiryItem);
  }

  const sqlite = database ?? getDatabase();
  const rows = sqlite
    .prepare(
      `SELECT
        id,
        user_id,
        asset_name,
        asset_type,
        expiry_date,
        source_type,
        source_details,
        confidence,
        created_at,
        updated_at,
        status
      FROM expiry_items
      WHERE user_id = ?
      ORDER BY expiry_date ASC, created_at DESC`,
    )
    .all(userId) as ExpiryItemRow[];

  return rows.map(mapExpiryItem);
}

export async function countExpiryItemsForUser(
  userId: string,
  database?: DatabaseSync,
) {
  if (shouldUsePostgres(database)) {
    const [row] = await queryPostgres<{ count: string }>(
      "SELECT COUNT(*) AS count FROM expiry_items WHERE user_id = $1",
      [userId],
    );

    return Number(row?.count ?? 0);
  }

  const sqlite = database ?? getDatabase();
  const row = sqlite
    .prepare("SELECT COUNT(*) AS count FROM expiry_items WHERE user_id = ?")
    .get(userId) as { count: number };

  return row.count;
}

export async function getExpiryItemById(id: string, database?: DatabaseSync) {
  if (shouldUsePostgres(database)) {
    const [row] = await queryPostgres<ExpiryItemRow>(
      `SELECT
        id,
        user_id,
        asset_name,
        asset_type,
        expiry_date,
        source_type,
        source_details,
        confidence,
        created_at,
        updated_at,
        status
      FROM expiry_items
      WHERE id = $1`,
      [id],
    );

    return row ? mapExpiryItem(row) : null;
  }

  const sqlite = database ?? getDatabase();
  const row = sqlite
    .prepare(
      `SELECT
        id,
        user_id,
        asset_name,
        asset_type,
        expiry_date,
        source_type,
        source_details,
        confidence,
        created_at,
        updated_at,
        status
      FROM expiry_items
      WHERE id = ?`,
    )
    .get(id) as ExpiryItemRow | undefined;

  return row ? mapExpiryItem(row) : null;
}

export async function listExpiryItemsWithRemindersForUser(
  userId: string,
  database?: DatabaseSync,
) {
  if (shouldUsePostgres(database)) {
    const rows = await queryPostgres<ExpiryItemWithReminderRow>(
      `SELECT
        expiry_items.id,
        expiry_items.user_id,
        expiry_items.asset_name,
        expiry_items.asset_type,
        expiry_items.expiry_date,
        expiry_items.source_type,
        expiry_items.source_details,
        expiry_items.confidence,
        expiry_items.created_at,
        expiry_items.updated_at,
        expiry_items.status,
        (
          SELECT reminders.scheduled_date
          FROM reminders
          WHERE reminders.expiry_item_id = expiry_items.id
            AND reminders.status = 'pending'
          ORDER BY reminders.scheduled_date ASC
          LIMIT 1
        ) AS next_reminder_date,
        (
          SELECT reminders.reminder_type
          FROM reminders
          WHERE reminders.expiry_item_id = expiry_items.id
            AND reminders.status = 'pending'
          ORDER BY reminders.scheduled_date ASC
          LIMIT 1
        ) AS next_reminder_type,
        (
          SELECT reminders.sent_at
          FROM reminders
          WHERE reminders.expiry_item_id = expiry_items.id
            AND reminders.status = 'sent'
          ORDER BY reminders.sent_at DESC
          LIMIT 1
        ) AS last_reminder_sent_at,
        (
          SELECT reminders.reminder_type
          FROM reminders
          WHERE reminders.expiry_item_id = expiry_items.id
            AND reminders.status = 'sent'
          ORDER BY reminders.sent_at DESC
          LIMIT 1
        ) AS last_reminder_status,
        (
          SELECT string_agg(reminders.reminder_type, ',' ORDER BY reminders.scheduled_date ASC)
          FROM reminders
          WHERE reminders.expiry_item_id = expiry_items.id
        ) AS reminder_schedule
      FROM expiry_items
      WHERE expiry_items.user_id = $1
      ORDER BY expiry_items.expiry_date ASC, expiry_items.created_at DESC`,
      [userId],
    );

    return rows.map(mapExpiryItemWithReminder);
  }

  const sqlite = database ?? getDatabase();
  const rows = sqlite
    .prepare(
      `SELECT
        expiry_items.id,
        expiry_items.user_id,
        expiry_items.asset_name,
        expiry_items.asset_type,
        expiry_items.expiry_date,
        expiry_items.source_type,
        expiry_items.source_details,
        expiry_items.confidence,
        expiry_items.created_at,
        expiry_items.updated_at,
        expiry_items.status,
        (
          SELECT reminders.scheduled_date
          FROM reminders
          WHERE reminders.expiry_item_id = expiry_items.id
            AND reminders.status = 'pending'
          ORDER BY reminders.scheduled_date ASC
          LIMIT 1
        ) AS next_reminder_date,
        (
          SELECT reminders.reminder_type
          FROM reminders
          WHERE reminders.expiry_item_id = expiry_items.id
            AND reminders.status = 'pending'
          ORDER BY reminders.scheduled_date ASC
          LIMIT 1
        ) AS next_reminder_type,
        (
          SELECT reminders.sent_at
          FROM reminders
          WHERE reminders.expiry_item_id = expiry_items.id
            AND reminders.status = 'sent'
          ORDER BY reminders.sent_at DESC
          LIMIT 1
        ) AS last_reminder_sent_at,
        (
          SELECT reminders.reminder_type
          FROM reminders
          WHERE reminders.expiry_item_id = expiry_items.id
            AND reminders.status = 'sent'
          ORDER BY reminders.sent_at DESC
          LIMIT 1
        ) AS last_reminder_status,
        (
          SELECT group_concat(reminders.reminder_type, ',')
          FROM reminders
          WHERE reminders.expiry_item_id = expiry_items.id
          ORDER BY reminders.scheduled_date ASC
        ) AS reminder_schedule
      FROM expiry_items
      WHERE expiry_items.user_id = ?
      ORDER BY expiry_items.expiry_date ASC, expiry_items.created_at DESC`,
    )
    .all(userId) as ExpiryItemWithReminderRow[];

  return rows.map(mapExpiryItemWithReminder);
}

function mapExpiryItemWithReminder(
  row: ExpiryItemWithReminderRow,
): ExpiryItemWithReminder {
  return {
    ...mapExpiryItem(row),
    lastReminderSentAt: row.last_reminder_sent_at
      ? asIsoString(row.last_reminder_sent_at)
      : null,
    lastReminderStatus: row.last_reminder_status,
    nextReminderDate: row.next_reminder_date
      ? asIsoString(row.next_reminder_date)
      : null,
    nextReminderType: row.next_reminder_type,
    reminderSchedule: row.reminder_schedule
      ? row.reminder_schedule.split(",")
      : [],
  };
}
