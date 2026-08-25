import { getDefaultReminderPreferences } from "./preferences.ts";
import type { ReminderPreference, ReminderType } from "./types.ts";

export type CalculatedReminder = {
  reminderType: ReminderType;
  scheduledDate: string;
  daysBefore: number;
};

function atUtcStartOfDay(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;

  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

export function calculateReminderDate(expiryDate: string, daysBefore: number) {
  const scheduledDate = atUtcStartOfDay(expiryDate);
  scheduledDate.setUTCDate(scheduledDate.getUTCDate() - daysBefore);

  return scheduledDate.toISOString();
}

export function calculateReminderSchedule({
  expiryDate,
  preferences = getDefaultReminderPreferences(),
  now = new Date(),
}: {
  expiryDate: string;
  preferences?: ReminderPreference[];
  now?: Date;
}) {
  const today = atUtcStartOfDay(now);

  return preferences
    .map((preference): CalculatedReminder => {
      return {
        reminderType: preference.type,
        scheduledDate: calculateReminderDate(expiryDate, preference.daysBefore),
        daysBefore: preference.daysBefore,
      };
    })
    .filter((reminder) => new Date(reminder.scheduledDate) >= today)
    .sort(
      (first, second) =>
        new Date(first.scheduledDate).getTime() -
        new Date(second.scheduledDate).getTime(),
    );
}
