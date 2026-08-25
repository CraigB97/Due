import type { DatabaseSync } from "node:sqlite";
import { getUserById } from "../auth/repository.ts";
import { getExpiryItemById } from "../expiry-items/repository.ts";
import { createNotificationDelivery } from "../notifications/repository.ts";
import { sendReminderNotification } from "../notifications/reminder-notifications.ts";
import type { EmailProvider } from "../notifications/types.ts";
import { listPendingReminders, markReminderSent } from "./repository.ts";

export async function processPendingReminders({
  asOf = new Date().toISOString(),
  database,
  provider,
}: {
  asOf?: string;
  database?: DatabaseSync;
  provider?: EmailProvider;
} = {}) {
  const reminders = await listPendingReminders(asOf, database);
  let sentCount = 0;
  let failedCount = 0;

  for (const reminder of reminders) {
    const expiryItem = await getExpiryItemById(reminder.expiryItemId, database);

    if (!expiryItem) {
      continue;
    }

    const user = await getUserById(expiryItem.userId, database);

    if (!user) {
      continue;
    }

    const notification = await sendReminderNotification({
      expiryItem,
      reminder,
      to: user.email,
      provider,
    });

    if (notification.ok) {
      await createNotificationDelivery({
        reminderId: reminder.id,
        userId: user.id,
        provider: notification.provider,
        status: "sent",
        providerMessageId: notification.providerMessageId,
        database,
      });
      await markReminderSent(reminder.id, new Date().toISOString(), database);
      sentCount += 1;
    } else {
      await createNotificationDelivery({
        reminderId: reminder.id,
        userId: user.id,
        provider: notification.provider,
        status: "failed",
        errorMessage: notification.error,
        database,
      });
      failedCount += 1;
    }
  }

  return {
    checkedCount: reminders.length,
    failedCount,
    sentCount,
  };
}
