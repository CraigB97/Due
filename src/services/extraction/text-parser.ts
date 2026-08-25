import { parseNaturalDate } from "./date-utils.ts";
import { createFailedResult } from "./result-factory.ts";
import type { ExtractionResult } from "./types.ts";

const markerPattern =
  /\b(renewal\s+due|valid\s+until|valid\s+through|expires?|expiry|expiration|renewal|renews?|due|ends?)\b/i;

const leadingOwnerPattern = /^(my|the|a|an|our|your)\s+/i;

const acronyms = new Set(["aws", "ssl", "tls", "api", "id", "iso"]);

function titleCaseAsset(value: string) {
  return value
    .replace(leadingOwnerPattern, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const normalized = word.replace(/[^\w-]/g, "");
      const lower = normalized.toLowerCase();

      if (acronyms.has(lower)) {
        return lower.toUpperCase();
      }

      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function inferAsset(input: string, dateIndex: number) {
  const beforeDate = input.slice(0, dateIndex).trim();
  const markerMatch = beforeDate.match(markerPattern);
  const rawAsset =
    markerMatch && markerMatch.index !== undefined
      ? beforeDate.slice(0, markerMatch.index)
      : beforeDate;

  const asset = titleCaseAsset(rawAsset);
  return asset || "Expiry Item";
}

function inferType(input: string) {
  const lower = input.toLowerCase();

  if (lower.includes("certification")) {
    return "Certification";
  }

  if (lower.includes("certificate")) {
    return "Certificate";
  }

  if (lower.includes("insurance")) {
    return "Insurance";
  }

  if (lower.includes("licence") || lower.includes("license")) {
    return "License";
  }

  if (lower.includes("passport")) {
    return "Passport";
  }

  if (lower.includes("subscription")) {
    return "Subscription";
  }

  if (lower.includes("domain")) {
    return "Domain";
  }

  if (lower.includes("warranty")) {
    return "Warranty";
  }

  return "Expiry";
}

export function extractExpiryFromText(input: string): ExtractionResult {
  const text = input.trim();

  if (!text) {
    return createFailedResult({
      source: "User text input",
      sourceKind: "text",
      summary: "Add some text that mentions what expires and when.",
    });
  }

  const date = parseNaturalDate(text);

  if (!date) {
    return createFailedResult({
      source: "User text input",
      sourceKind: "text",
      summary:
        "Due could not find a clear expiry date. Try a date like 18 February 2027.",
    });
  }

  const assetName = inferAsset(text, date.index);
  const type = inferType(text);

  return {
    status: "extracted",
    assetName,
    type,
    expiryDate: date.display,
    expiryDateIso: date.iso,
    source: "User text input",
    sourceKind: "text",
    confidence: "High",
    confidenceScore: 98,
    summary: `Due found ${assetName} and a clear expiry date of ${date.display}.`,
    detectedInformation: [
      { label: "Detected phrase", value: text },
      { label: "Date format", value: "Day Month Year" },
    ],
  };
}
