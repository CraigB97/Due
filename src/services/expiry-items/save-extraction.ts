import type { ExtractionResult } from "../extraction/types.ts";
import type { DatabaseSync } from "node:sqlite";
import { generateDefaultRemindersForExpiryItem } from "../reminders/generator.ts";
import { createExpiryItem } from "./repository.ts";

export async function saveExtractionResult({
  userId,
  result,
  database,
  createReminders = true,
}: {
  userId: string;
  result: ExtractionResult;
  database?: DatabaseSync;
  createReminders?: boolean;
}) {
  if (result.status !== "extracted" || !result.expiryDateIso) {
    return {
      ok: false as const,
      message: "Due can only track extracted expiry items.",
    };
  }

  const item = await createExpiryItem(
    {
      userId,
      assetName: result.assetName,
      assetType: result.type,
      expiryDate: result.expiryDateIso,
      sourceType: result.sourceKind,
      sourceDetails: result.source,
      confidence: result.confidenceScore,
    },
    database,
  );
  const reminders = createReminders
    ? await generateDefaultRemindersForExpiryItem({
        expiryItemId: item.id,
        expiryDate: item.expiryDate,
        database,
      })
    : [];

  return {
    ok: true as const,
    item,
    reminders,
  };
}
