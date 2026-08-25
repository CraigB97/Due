import { connect } from "node:tls";
import { createFailedResult } from "../result-factory.ts";
import type { ExtractionResult } from "../types.ts";
import { parseSslCertificateDetails } from "./certificate-details.ts";
import {
  assertPublicDnsResolution,
  type DnsLookup,
  parsePublicHttpsHostname,
} from "./hostname.ts";
import type { CertificateConnectionResult } from "./types.ts";

const connectionTimeoutMs = 6_000;

type ExtractSslCertificateOptions = {
  connectCertificate?: (
    hostname: string,
    address: string,
  ) => Promise<CertificateConnectionResult>;
  now?: Date;
  resolve?: DnsLookup;
};

export function connectToCertificate(
  hostname: string,
  address = hostname,
): Promise<CertificateConnectionResult> {
  return new Promise((resolve) => {
    let settled = false;

    function finish(result: CertificateConnectionResult) {
      if (settled) {
        return;
      }

      settled = true;
      resolve(result);
    }

    const socket = connect({
      host: address,
      port: 443,
      servername: hostname,
      rejectUnauthorized: false,
      timeout: connectionTimeoutMs,
    });

    socket.once("secureConnect", () => {
      const certificate = socket.getPeerCertificate();
      socket.end();

      if (!certificate || Object.keys(certificate).length === 0) {
        finish({
          ok: false,
          message:
            "Due connected securely, but the site did not provide a certificate.",
        });
        return;
      }

      finish({ ok: true, certificate });
    });

    socket.once("timeout", () => {
      socket.destroy();
      finish({
        ok: false,
        message: "Due could not reach that site in time. Try again shortly.",
      });
    });

    socket.once("error", () => {
      finish({
        ok: false,
        message: "Due could not establish a secure connection to that domain.",
      });
    });
  });
}

function createSslFailure(source: string, summary: string): ExtractionResult {
  return createFailedResult({
    source,
    sourceKind: "url",
    summary,
  });
}

export async function extractSslCertificateFromUrl(
  input: string,
  options: ExtractSslCertificateOptions = {},
): Promise<ExtractionResult> {
  const parsed = parsePublicHttpsHostname(input);

  if (!parsed.ok) {
    return createSslFailure("URL input", parsed.message);
  }

  const dnsResult = await assertPublicDnsResolution(
    parsed.hostname,
    options.resolve,
  );

  if (!dnsResult.ok) {
    return createSslFailure(parsed.source, dnsResult.message);
  }

  const connectionResult = await (
    options.connectCertificate ?? connectToCertificate
  )(parsed.hostname, dnsResult.addresses[0]);

  if (!connectionResult.ok) {
    return createSslFailure(parsed.source, connectionResult.message);
  }

  const details = parseSslCertificateDetails({
    certificate: connectionResult.certificate,
    hostname: parsed.hostname,
    now: options.now,
  });
  const isExpired = details.daysRemaining < 0;
  const daysLabel =
    details.daysRemaining === 1
      ? "1 day"
      : `${Math.abs(details.daysRemaining)} days`;
  const remainingSummary = isExpired
    ? `expired ${daysLabel} ago`
    : `${daysLabel} remaining`;

  return {
    status: "extracted",
    assetName: "SSL Certificate",
    type: "SSL Certificate",
    expiryDate: details.validUntil,
    expiryDateIso: details.validUntilIso,
    source: parsed.source,
    sourceKind: "url",
    confidence: "High",
    confidenceScore: 100,
    summary: `Due read the SSL certificate for ${details.domain}. It is valid until ${details.validUntil}, with ${remainingSummary}.`,
    detectedInformation: [
      { label: "Domain", value: details.domain },
      { label: "Issuer", value: details.issuer },
      { label: "Subject", value: details.subject },
      { label: "Valid from", value: details.validFrom },
      { label: "Valid until", value: details.validUntil },
      {
        label: "Days remaining",
        value: isExpired ? `Expired ${daysLabel} ago` : `${daysLabel}`,
      },
    ],
  };
}
