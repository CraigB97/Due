import type { ExtractionResult, ExtractionSourceKind } from "./types.ts";

export function createFailedResult({
  source,
  sourceKind,
  summary,
}: {
  source: string;
  sourceKind: ExtractionSourceKind;
  summary: string;
}): ExtractionResult {
  return {
    status: "failed",
    assetName: "No expiry found",
    type: "Unknown",
    expiryDate: null,
    expiryDateIso: null,
    source,
    sourceKind,
    confidence: "Low",
    confidenceScore: 0,
    summary,
    detectedInformation: [],
  };
}

export function createUnsupportedResult({
  assetName,
  type,
  source,
  sourceKind,
  summary,
}: {
  assetName: string;
  type: string;
  source: string;
  sourceKind: ExtractionSourceKind;
  summary: string;
}): ExtractionResult {
  return {
    status: "unsupported",
    assetName,
    type,
    expiryDate: null,
    expiryDateIso: null,
    source,
    sourceKind,
    confidence: "Low",
    confidenceScore: 0,
    summary,
    detectedInformation: [
      {
        label: "Prepared capability",
        value: "Extraction interface is ready for a future provider.",
      },
    ],
  };
}
