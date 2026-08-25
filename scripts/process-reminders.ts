import { processPendingReminders } from "../src/services/reminders/processor.ts";

const asOf = process.env.DUE_REMINDERS_AS_OF ?? process.argv[2];

const result = await processPendingReminders({
  asOf,
});

console.log(
  JSON.stringify(
    {
      asOf: asOf ?? "now",
      checked: result.checkedCount,
      failed: result.failedCount,
      sent: result.sentCount,
    },
    null,
    2,
  ),
);
