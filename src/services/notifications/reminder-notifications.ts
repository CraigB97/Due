import { env } from "../../lib/env.ts";
import type { ExpiryItem } from "../expiry-items/types.ts";
import { buildReminderEmail } from "./email-template.ts";
import { sendEmail } from "./email-service.ts";
import type { EmailProvider } from "./types.ts";
import type { Reminder } from "../reminders/types.ts";

export type ReminderNotificationInput = {
  expiryItem: ExpiryItem;
  reminder: Reminder;
  to: string;
  provider?: EmailProvider;
};

export async function sendReminderNotification({
  expiryItem,
  reminder,
  to,
  provider,
}: ReminderNotificationInput) {
  const from = env.emailFromAddress ?? "Due <reminders@example.com>";
  const email = buildReminderEmail({
    appUrl: env.appUrl,
    assetName: expiryItem.assetName,
    assetType: expiryItem.assetType,
    expiryDate: expiryItem.expiryDate,
    sourceDetails: expiryItem.sourceDetails,
    reminder,
  });

  return sendEmail({
    message: {
      to,
      from,
      subject: email.subject,
      html: email.html,
      text: email.text,
      idempotencyKey: reminder.id,
    },
    provider,
  });
}
