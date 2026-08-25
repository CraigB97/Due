import { X509Certificate } from "node:crypto";
import { formatLongDate } from "./date-utils.ts";
import { createFailedResult } from "./result-factory.ts";
import type { CertificateExtractionInput, ExtractionResult } from "./types.ts";

function parseDistinguishedNameValue(value: string, key: string) {
  const match = value.match(
    new RegExp(`(?:^|[\\n,])\\s*${key}=([^,\\n]+)`, "i"),
  );
  return match?.[1]?.trim() ?? null;
}

function parseFirstDnsName(subjectAltName?: string) {
  const match = subjectAltName?.match(/DNS:([^,\n]+)/i);
  return match?.[1]?.trim() ?? null;
}

function formatIssuer(issuer: string) {
  return (
    parseDistinguishedNameValue(issuer, "CN") ??
    parseDistinguishedNameValue(issuer, "O") ??
    issuer.replace(/\n/g, ", ")
  );
}

export function extractExpiryFromCertificate({
  fileName,
  contents,
}: CertificateExtractionInput): ExtractionResult {
  try {
    const certificate = new X509Certificate(Buffer.from(contents));
    const expiry = new Date(certificate.validTo);
    const domain =
      parseFirstDnsName(certificate.subjectAltName) ??
      parseDistinguishedNameValue(certificate.subject, "CN") ??
      "Certificate subject";
    const issuer = formatIssuer(certificate.issuer);
    const expiryDate = formatLongDate(expiry);

    return {
      status: "extracted",
      assetName: "SSL Certificate",
      type: "Certificate",
      expiryDate,
      expiryDateIso: expiry.toISOString(),
      source: fileName,
      sourceKind: "certificate",
      confidence: "High",
      confidenceScore: 98,
      summary: `Due read the certificate for ${domain} and found it expires on ${expiryDate}.`,
      detectedInformation: [
        { label: "Domain", value: domain },
        { label: "Issuer", value: issuer },
        { label: "Subject", value: certificate.subject.replace(/\n/g, ", ") },
      ],
    };
  } catch {
    return createFailedResult({
      source: fileName,
      sourceKind: "certificate",
      summary:
        "Due could not read this certificate. Try a valid PEM, CRT, or CER certificate file.",
    });
  }
}
