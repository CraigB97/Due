import assert from "node:assert/strict";
import type { PeerCertificate } from "node:tls";
import test from "node:test";
import type { DnsLookup } from "./hostname.ts";
import { extractSslCertificateFromUrl } from "./ssl-certificate-service.ts";

const certificate = {
  issuer: { O: "Let's Encrypt" },
  subject: { CN: "example.com" },
  subjectaltname: "DNS:example.com",
  valid_from: "Aug 22 00:00:00 2026 GMT",
  valid_to: "Oct 12 00:00:00 2026 GMT",
} as PeerCertificate;

const resolvePublic: DnsLookup = async () => [
  { address: "93.184.216.34", family: 4 },
];

test("extracts SSL certificate expiry from a valid public hostname", async () => {
  const result = await extractSslCertificateFromUrl("example.com", {
    connectCertificate: async () => ({ ok: true, certificate }),
    now: new Date("2026-08-22T00:00:00.000Z"),
    resolve: resolvePublic,
  });

  assert.equal(result.status, "extracted");
  assert.equal(result.assetName, "SSL Certificate");
  assert.equal(result.type, "SSL Certificate");
  assert.equal(result.expiryDate, "12 October 2026");
  assert.equal(result.confidenceScore, 100);
  assert.ok(
    result.detectedInformation.some(
      (item) => item.label === "Days remaining" && item.value === "51 days",
    ),
  );
});

test("returns a friendly failed result for invalid URLs", async () => {
  const result = await extractSslCertificateFromUrl("not-a-url");

  assert.equal(result.status, "failed");
  assert.equal(result.source, "URL input");
  assert.equal(result.expiryDate, null);
});

test("returns a friendly failed result for certificate connection failures", async () => {
  const result = await extractSslCertificateFromUrl("example.com", {
    connectCertificate: async () => ({
      ok: false,
      message: "Due could not establish a secure connection to that domain.",
    }),
    resolve: resolvePublic,
  });

  assert.equal(result.status, "failed");
  assert.equal(
    result.summary,
    "Due could not establish a secure connection to that domain.",
  );
});
