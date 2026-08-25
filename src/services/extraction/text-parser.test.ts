import assert from "node:assert/strict";
import test from "node:test";
import { extractExpiryFromText } from "./text-parser.ts";

test("extracts an AWS certification expiry from text", () => {
  const result = extractExpiryFromText(
    "My AWS certification expires on 18 February 2027",
  );

  assert.equal(result.status, "extracted");
  assert.equal(result.assetName, "AWS Certification");
  assert.equal(result.type, "Certification");
  assert.equal(result.expiryDate, "18 February 2027");
  assert.equal(result.confidence, "High");
});

test("extracts a vehicle insurance renewal due date from text", () => {
  const result = extractExpiryFromText(
    "Vehicle insurance renewal due 31 January 2027",
  );

  assert.equal(result.status, "extracted");
  assert.equal(result.assetName, "Vehicle Insurance");
  assert.equal(result.type, "Insurance");
  assert.equal(result.expiryDate, "31 January 2027");
});

test("returns a failed result for empty text", () => {
  const result = extractExpiryFromText("   ");

  assert.equal(result.status, "failed");
  assert.equal(result.expiryDate, null);
});

test("returns a failed result when no recognizable date is present", () => {
  const result = extractExpiryFromText("My certification expires soon");

  assert.equal(result.status, "failed");
  assert.equal(result.expiryDate, null);
});
