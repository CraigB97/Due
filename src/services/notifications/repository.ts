import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { getDatabase } from "../database/database.ts";
import {
  asIsoString,
  queryPostgres,
  shouldUsePostgres,
} from "../database/postgres.ts";

export type NotificationDeliveryStatus = "sent" | "failed";

export type NotificationDelivery = {
  id: string;
  reminderId: string;
  userId: string;
  channel: "email";
  provider: string;
  status: NotificationDeliveryStatus;
  providerMessageId: string | null;
  errorMessage: string | null;
  createdAt: string;
  sentAt: string | null;
};

type NotificationDeliveryRow = {
  id: string;
  reminder_id: string;
  user_id: string;
  channel: "email";
  provider: string;
  status: NotificationDeliveryStatus;
  provider_message_id: string | null;
  error_message: string | null;
  created_at: string;
  sent_at: string | null;
};

function mapDelivery(row: NotificationDeliveryRow): NotificationDelivery {
  return {
    id: row.id,
    reminderId: row.reminder_id,
    userId: row.user_id,
    channel: row.channel,
    provider: row.provider,
    status: row.status,
    providerMessageId: row.provider_message_id,
    errorMessage: row.error_message,
    createdAt: asIsoString(row.created_at),
    sentAt: row.sent_at ? asIsoString(row.sent_at) : null,
  };
}

export async function createNotificationDelivery({
  reminderId,
  userId,
  provider,
  status,
  providerMessageId,
  errorMessage,
  database,
}: {
  reminderId: string;
  userId: string;
  provider: string;
  status: NotificationDeliveryStatus;
  providerMessageId?: string | null;
  errorMessage?: string | null;
  database?: DatabaseSync;
}) {
  const now = new Date().toISOString();
  const delivery: NotificationDelivery = {
    id: randomUUID(),
    reminderId,
    userId,
    channel: "email",
    provider,
    status,
    providerMessageId: providerMessageId ?? null,
    errorMessage: errorMessage ?? null,
    createdAt: now,
    sentAt: status === "sent" ? now : null,
  };

  if (shouldUsePostgres(database)) {
    await queryPostgres(
      `INSERT INTO notification_deliveries (
        id,
        reminder_id,
        user_id,
        channel,
        provider,
        status,
        provider_message_id,
        error_message,
        created_at,
        sent_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        delivery.id,
        delivery.reminderId,
        delivery.userId,
        delivery.channel,
        delivery.provider,
        delivery.status,
        delivery.providerMessageId,
        delivery.errorMessage,
        delivery.createdAt,
        delivery.sentAt,
      ],
    );

    return delivery;
  }

  const sqlite = database ?? getDatabase();
  sqlite
    .prepare(
      `INSERT INTO notification_deliveries (
        id,
        reminder_id,
        user_id,
        channel,
        provider,
        status,
        provider_message_id,
        error_message,
        created_at,
        sent_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      delivery.id,
      delivery.reminderId,
      delivery.userId,
      delivery.channel,
      delivery.provider,
      delivery.status,
      delivery.providerMessageId,
      delivery.errorMessage,
      delivery.createdAt,
      delivery.sentAt,
    );

  return delivery;
}

export async function getLastNotificationDeliveryForExpiryItem(
  expiryItemId: string,
  database?: DatabaseSync,
) {
  if (shouldUsePostgres(database)) {
    const [row] = await queryPostgres<NotificationDeliveryRow>(
      `SELECT
        notification_deliveries.id,
        notification_deliveries.reminder_id,
        notification_deliveries.user_id,
        notification_deliveries.channel,
        notification_deliveries.provider,
        notification_deliveries.status,
        notification_deliveries.provider_message_id,
        notification_deliveries.error_message,
        notification_deliveries.created_at,
        notification_deliveries.sent_at
      FROM notification_deliveries
      INNER JOIN reminders ON reminders.id = notification_deliveries.reminder_id
      WHERE reminders.expiry_item_id = $1
      ORDER BY notification_deliveries.created_at DESC
      LIMIT 1`,
      [expiryItemId],
    );

    return row ? mapDelivery(row) : null;
  }

  const sqlite = database ?? getDatabase();
  const row = sqlite
    .prepare(
      `SELECT
        notification_deliveries.id,
        notification_deliveries.reminder_id,
        notification_deliveries.user_id,
        notification_deliveries.channel,
        notification_deliveries.provider,
        notification_deliveries.status,
        notification_deliveries.provider_message_id,
        notification_deliveries.error_message,
        notification_deliveries.created_at,
        notification_deliveries.sent_at
      FROM notification_deliveries
      INNER JOIN reminders ON reminders.id = notification_deliveries.reminder_id
      WHERE reminders.expiry_item_id = ?
      ORDER BY notification_deliveries.created_at DESC
      LIMIT 1`,
    )
    .get(expiryItemId) as NotificationDeliveryRow | undefined;

  return row ? mapDelivery(row) : null;
}
