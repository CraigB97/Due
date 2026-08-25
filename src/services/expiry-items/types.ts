export type ExpiryItemStatus = "active" | "expired";

export type ExpiryItem = {
  id: string;
  userId: string;
  assetName: string;
  assetType: string;
  expiryDate: string;
  sourceType: string;
  sourceDetails: string;
  confidence: number;
  createdAt: string;
  updatedAt: string;
  status: ExpiryItemStatus;
};

export type ExpiryItemWithReminder = ExpiryItem & {
  lastReminderSentAt: string | null;
  lastReminderStatus: string | null;
  nextReminderDate: string | null;
  nextReminderType: string | null;
  reminderSchedule: string[];
};

export type CreateExpiryItemInput = {
  userId: string;
  assetName: string;
  assetType: string;
  expiryDate: string;
  sourceType: string;
  sourceDetails: string;
  confidence: number;
};
