import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type {
  HostnameValidationResult,
  PublicDnsResolutionResult,
} from "./types.ts";

export type DnsLookup = (
  hostname: string,
  options: { all: true; verbatim: false },
) => Promise<Array<{ address: string; family: number }>>;

const blockedSuffixes = [
  ".local",
  ".localhost",
  ".internal",
  ".test",
  ".invalid",
];

function isPrivateIpv4(address: string) {
  const parts = address.split(".").map(Number);

  if (parts.length !== 4 || parts.some((part) => Number.isNaN(part))) {
    return true;
  }

  const [first, second] = parts;

  return (
    first === 0 ||
    first === 10 ||
    first === 127 ||
    (first === 169 && second === 254) ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 168) ||
    first >= 224
  );
}

function isRestrictedIpv6(address: string) {
  const normalized = address.toLowerCase();

  return (
    normalized === "::1" ||
    normalized === "::" ||
    normalized.startsWith("fc") ||
    normalized.startsWith("fd") ||
    normalized.startsWith("fe80:")
  );
}

export function isRestrictedIpAddress(address: string) {
  const family = isIP(address);

  if (family === 4) {
    return isPrivateIpv4(address);
  }

  if (family === 6) {
    return isRestrictedIpv6(address);
  }

  return true;
}

export function parsePublicHttpsHostname(
  input: string,
): HostnameValidationResult {
  const trimmed = input.trim();

  if (!trimmed) {
    return { ok: false, message: "Add a URL so Due knows where to look." };
  }

  if (/[\s\\]/.test(trimmed)) {
    return {
      ok: false,
      message: "That URL has characters Due cannot safely check.",
    };
  }

  const hasScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed);
  const normalized = hasScheme ? trimmed : `https://${trimmed}`;

  let url: URL;

  try {
    url = new URL(normalized);
  } catch {
    return {
      ok: false,
      message:
        "That URL does not look quite right. Try something like example.com.",
    };
  }

  if (url.protocol !== "https:") {
    return {
      ok: false,
      message:
        "Due checks public HTTPS URLs only. Try a secure URL like example.com.",
    };
  }

  if (url.username || url.password) {
    return {
      ok: false,
      message: "For security, Due cannot check URLs that include credentials.",
    };
  }

  if (url.port && url.port !== "443") {
    return {
      ok: false,
      message: "Due checks standard HTTPS certificates on port 443 only.",
    };
  }

  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");

  if (
    hostname.length < 4 ||
    hostname.length > 253 ||
    !hostname.includes(".") ||
    isIP(hostname)
  ) {
    return {
      ok: false,
      message: "Due needs a public hostname like example.com.",
    };
  }

  if (
    blockedSuffixes.some((suffix) => hostname.endsWith(suffix)) ||
    hostname === "localhost"
  ) {
    return {
      ok: false,
      message: "Due can only check public HTTPS hostnames.",
    };
  }

  const labels = hostname.split(".");
  const hasInvalidLabel = labels.some(
    (label) =>
      label.length === 0 ||
      label.length > 63 ||
      label.startsWith("-") ||
      label.endsWith("-") ||
      !/^[a-z\d-]+$/.test(label),
  );

  if (hasInvalidLabel) {
    return {
      ok: false,
      message: "That hostname is malformed. Try something like example.com.",
    };
  }

  return { ok: true, hostname, source: hostname };
}

export async function assertPublicDnsResolution(
  hostname: string,
  resolve: DnsLookup = lookup as DnsLookup,
): Promise<PublicDnsResolutionResult> {
  try {
    const records = await resolve(hostname, { all: true, verbatim: false });

    if (records.length === 0) {
      return {
        ok: false,
        message:
          "Due could not find that domain. Check the spelling and try again.",
      };
    }

    if (records.some((record) => isRestrictedIpAddress(record.address))) {
      return {
        ok: false,
        message: "Due can only check domains that resolve to public addresses.",
      };
    }

    return {
      ok: true,
      addresses: records.map((record) => record.address),
      hostname,
      source: hostname,
    };
  } catch {
    return {
      ok: false,
      message:
        "Due could not find that domain. Check the spelling and try again.",
    };
  }
}
