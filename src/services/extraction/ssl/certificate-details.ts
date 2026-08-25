import type { PeerCertificate } from "node:tls";
import { formatLongDate } from "../date-utils.ts";
import type { SslCertificateDetails } from "./types.ts";

function normalizeCertificateValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value.filter(Boolean).join(", ");
  }

  return value;
}

function formatCertificateName(
  value: string | Record<string, string | string[] | undefined> | undefined,
) {
  if (!value) {
    return "Unknown";
  }

  if (typeof value === "string") {
    return value;
  }

  return (
    normalizeCertificateValue(value.CN) ??
    normalizeCertificateValue(value.O) ??
    Object.values(value)
      .map((item) => normalizeCertificateValue(item))
      .filter(Boolean)
      .join(", ")
  );
}

function parseDomain(certificate: PeerCertificate, hostname: string) {
  const subjectAltName = certificate.subjectaltname;
  const firstDnsName = subjectAltName?.match(/DNS:([^,\n]+)/i)?.[1]?.trim();

  return (
    firstDnsName ??
    normalizeCertificateValue(certificate.subject?.CN) ??
    hostname
  );
}

export function calculateDaysRemaining(now: Date, validTo: Date) {
  const millisecondsRemaining = validTo.getTime() - now.getTime();
  return Math.ceil(millisecondsRemaining / 86_400_000);
}

export function parseSslCertificateDetails({
  certificate,
  hostname,
  now = new Date(),
}: {
  certificate: PeerCertificate;
  hostname: string;
  now?: Date;
}): SslCertificateDetails {
  const validFrom = new Date(certificate.valid_from);
  const validUntil = new Date(certificate.valid_to);

  return {
    domain: parseDomain(certificate, hostname),
    issuer: formatCertificateName(certificate.issuer),
    subject: formatCertificateName(certificate.subject),
    validFrom: formatLongDate(validFrom),
    validFromIso: validFrom.toISOString(),
    validUntil: formatLongDate(validUntil),
    validUntilIso: validUntil.toISOString(),
    daysRemaining: calculateDaysRemaining(now, validUntil),
  };
}
