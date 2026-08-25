export type ExtractionSourceKind =
  "text" | "url" | "certificate" | "image" | "pdf" | "unknown";

export type ExtractionStatus = "extracted" | "unsupported" | "failed";

export type ExtractionConfidence = "High" | "Medium" | "Low";

export type DetectedInformation = {
  label: string;
  value: string;
};

export type ExtractionResult = {
  status: ExtractionStatus;
  assetName: string;
  type: string;
  expiryDate: string | null;
  expiryDateIso: string | null;
  source: string;
  sourceKind: ExtractionSourceKind;
  confidence: ExtractionConfidence;
  confidenceScore: number;
  summary: string;
  detectedInformation: DetectedInformation[];
};

export type CertificateExtractionInput = {
  fileName: string;
  contents: ArrayBuffer;
};
