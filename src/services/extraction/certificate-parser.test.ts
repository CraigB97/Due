import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { extractExpiryFromCertificate } from "./certificate-parser.ts";

test("extracts expiry details from a PEM certificate", () => {
  const directory = mkdtempSync(join(tmpdir(), "due-cert-"));
  const keyPath = join(directory, "key.pem");
  const certPath = join(directory, "certificate.pem");

  try {
    execFileSync(
      "openssl",
      [
        "req",
        "-x509",
        "-newkey",
        "rsa:2048",
        "-nodes",
        "-days",
        "365",
        "-subj",
        "/CN=example.com/O=Due Test",
        "-addext",
        "subjectAltName=DNS:example.com,DNS:www.example.com",
        "-keyout",
        keyPath,
        "-out",
        certPath,
      ],
      { stdio: "ignore" },
    );

    const certificate = readFileSync(certPath);
    const result = extractExpiryFromCertificate({
      fileName: "certificate.pem",
      contents: new Uint8Array(certificate).buffer,
    });

    assert.equal(result.status, "extracted");
    assert.equal(result.assetName, "SSL Certificate");
    assert.equal(result.type, "Certificate");
    assert.equal(result.confidence, "High");
    assert.ok(result.expiryDate);
    assert.ok(
      result.detectedInformation.some(
        (item) => item.label === "Domain" && item.value === "example.com",
      ),
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("returns a failed result for an invalid certificate", () => {
  const result = extractExpiryFromCertificate({
    fileName: "broken.pem",
    contents: new TextEncoder().encode("not a certificate").buffer,
  });

  assert.equal(result.status, "failed");
  assert.equal(result.expiryDate, null);
});
