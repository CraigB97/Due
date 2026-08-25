import assert from "node:assert/strict";
import test from "node:test";
import {
  assertPublicDnsResolution,
  type DnsLookup,
  isRestrictedIpAddress,
  parsePublicHttpsHostname,
} from "./hostname.ts";

test("accepts a bare public hostname as an HTTPS URL", () => {
  const result = parsePublicHttpsHostname("example.com");

  assert.equal(result.ok, true);

  if (result.ok) {
    assert.equal(result.hostname, "example.com");
    assert.equal(result.source, "example.com");
  }
});

test("rejects non-HTTPS URLs", () => {
  const result = parsePublicHttpsHostname("http://example.com");

  assert.equal(result.ok, false);
});

test("rejects malformed hostnames", () => {
  const result = parsePublicHttpsHostname("not-a-url");

  assert.equal(result.ok, false);
});

test("rejects local and IP hostnames", () => {
  assert.equal(parsePublicHttpsHostname("localhost").ok, false);
  assert.equal(parsePublicHttpsHostname("https://127.0.0.1").ok, false);
});

test("detects restricted IP address ranges", () => {
  assert.equal(isRestrictedIpAddress("10.0.0.1"), true);
  assert.equal(isRestrictedIpAddress("192.168.1.10"), true);
  assert.equal(isRestrictedIpAddress("127.0.0.1"), true);
  assert.equal(isRestrictedIpAddress("93.184.216.34"), false);
});

test("rejects hostnames that resolve to private addresses", async () => {
  const resolvePrivate: DnsLookup = async () => [
    { address: "192.168.1.10", family: 4 },
  ];
  const result = await assertPublicDnsResolution("example.com", resolvePrivate);

  assert.equal(result.ok, false);
});
