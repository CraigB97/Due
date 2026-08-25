export type ReminderType = "90_days" | "30_days" | "7_days" | "1_day";

export type ReminderStatus = "pending" | "sent" | "skipped";

export type ReminderPreference = {
  type: ReminderType;
  daysBefore: number;
};

export type Reminder = {
  id: string;
  expiryItemId: string;
  scheduledDate: string;
  reminderType: ReminderType;
  status: ReminderStatus;
  sentAt: string | null;
  createdAt: string;
};

export type CreateReminderInput = {
  expiryItemId: string;
  scheduledDate: string;
  reminderType: ReminderType;
  status?: ReminderStatus;
};
