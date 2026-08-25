"use server";

import { extractExpiryFromFormData } from "@/services/extraction/extraction-service";
import type { ExtractionResult } from "@/services/extraction/types";
import { trackEvent } from "@/services/analytics/events";

export async function extractExpiryAction(
  formData: FormData,
): Promise<ExtractionResult> {
  try {
    const result = await extractExpiryFromFormData(formData);

    trackEvent({
      name: "expiry_checked",
      properties: {
        sourceKind: result.sourceKind,
        status: result.status,
      },
    });

    return result;
  } catch {
    return {
      status: "failed",
      assetName: "Expiry check incomplete",
      type: "Unknown",
      expiryDate: null,
      expiryDateIso: null,
      source: "Current submission",
      sourceKind: "unknown",
      confidence: "Low",
      confidenceScore: 0,
      summary: "Due could not complete this right now. Please try again.",
      detectedInformation: [],
    };
  }
}
