import type { ReminderPreference } from "./types.ts";

export const defaultReminderPreferences = [
  { type: "90_days", daysBefore: 90 },
  { type: "30_days", daysBefore: 30 },
  { type: "7_days", daysBefore: 7 },
  { type: "1_day", daysBefore: 1 },
] as const satisfies ReminderPreference[];

export function getDefaultReminderPreferences() {
  return [...defaultReminderPreferences];
}

export function formatReminderType(type: string) {
  return type.replace("_", " ");
}
