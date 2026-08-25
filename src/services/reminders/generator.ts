import type { DatabaseSync } from "node:sqlite";
import { calculateReminderSchedule } from "./scheduler.ts";
import { createReminder, listRemindersForExpiryItem } from "./repository.ts";
import type { ReminderPreference } from "./types.ts";

export async function generateDefaultRemindersForExpiryItem({
  expiryItemId,
  expiryDate,
  database,
  now,
  preferences,
}: {
  expiryItemId: string;
  expiryDate: string;
  database?: DatabaseSync;
  now?: Date;
  preferences?: ReminderPreference[];
}) {
  const schedule = calculateReminderSchedule({
    expiryDate,
    now,
    preferences,
  });

  return Promise.all(
    schedule.map((reminder) =>
      createReminder(
        {
          expiryItemId,
          scheduledDate: reminder.scheduledDate,
          reminderType: reminder.reminderType,
        },
        database,
      ),
    ),
  );
}

export async function ensureDefaultRemindersForExpiryItem({
  expiryItemId,
  expiryDate,
  database,
}: {
  expiryItemId: string;
  expiryDate: string;
  database?: DatabaseSync;
}) {
  const existingReminders = await listRemindersForExpiryItem(
    expiryItemId,
    database,
  );

  if (existingReminders.length > 0) {
    return existingReminders;
  }

  return generateDefaultRemindersForExpiryItem({
    expiryItemId,
    expiryDate,
    database,
  });
}
