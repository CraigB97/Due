import assert from "node:assert/strict";
import type { PeerCertificate } from "node:tls";
import test from "node:test";
import {
  calculateDaysRemaining,
  parseSslCertificateDetails,
} from "./certificate-details.ts";

const certificate = {
  issuer: { O: "Let's Encrypt" },
  subject: { CN: "example.com" },
  subjectaltname: "DNS:example.com, DNS:www.example.com",
  valid_from: "Aug 22 00:00:00 2026 GMT",
  valid_to: "Oct 12 00:00:00 2026 GMT",
} as PeerCertificate;

test("parses display-ready SSL certificate details", () => {
  const details = parseSslCertificateDetails({
    certificate,
    hostname: "example.com",
    now: new Date("2026-08-22T00:00:00.000Z"),
  });

  assert.equal(details.domain, "example.com");
  assert.equal(details.issuer, "Let's Encrypt");
  assert.equal(details.subject, "example.com");
  assert.equal(details.validFrom, "22 August 2026");
  assert.equal(details.validUntil, "12 October 2026");
  assert.equal(details.daysRemaining, 51);
});

test("calculates negative remaining days for expired certificates", () => {
  assert.equal(
    calculateDaysRemaining(
      new Date("2026-10-14T00:00:00.000Z"),
      new Date("2026-10-12T00:00:00.000Z"),
    ),
    -2,
  );
});
