import { createHmac, timingSafeEqual } from "node:crypto";
import type { StripeEvent } from "./types.ts";

const defaultToleranceSeconds = 300;

export class StripeWebhookSignatureError extends Error {}

function parseStripeSignatureHeader(header: string) {
  const parts = header.split(",");
  const timestamp = parts
    .map((part) => part.split("="))
    .find(([key]) => key === "t")?.[1];
  const signatures = parts
    .map((part) => part.split("="))
    .filter(([key]) => key === "v1")
    .map(([, value]) => value)
    .filter(Boolean);

  return {
    signatures,
    timestamp,
  };
}

function secureCompare(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function createStripeSignature({
  payload,
  secret,
  timestamp,
}: {
  payload: string;
  secret: string;
  timestamp: number;
}) {
  return createHmac("sha256", secret)
    .update(`${timestamp}.${payload}`)
    .digest("hex");
}

export function constructStripeWebhookEvent<TData = unknown>({
  payload,
  secret,
  signatureHeader,
  toleranceSeconds = defaultToleranceSeconds,
  now = Date.now(),
}: {
  payload: string;
  secret: string;
  signatureHeader: string | null;
  toleranceSeconds?: number;
  now?: number;
}) {
  if (!signatureHeader) {
    throw new StripeWebhookSignatureError("Missing Stripe signature.");
  }

  const { signatures, timestamp } = parseStripeSignatureHeader(signatureHeader);
  const timestampNumber = Number(timestamp);

  if (!timestamp || !Number.isFinite(timestampNumber)) {
    throw new StripeWebhookSignatureError(
      "Invalid Stripe signature timestamp.",
    );
  }

  const ageSeconds = Math.abs(now / 1000 - timestampNumber);

  if (ageSeconds > toleranceSeconds) {
    throw new StripeWebhookSignatureError(
      "Stripe signature timestamp expired.",
    );
  }

  const expectedSignature = createStripeSignature({
    payload,
    secret,
    timestamp: timestampNumber,
  });
  const matches = signatures.some((signature) =>
    secureCompare(signature, expectedSignature),
  );

  if (!matches) {
    throw new StripeWebhookSignatureError(
      "Stripe signature verification failed.",
    );
  }

  return JSON.parse(payload) as StripeEvent<TData>;
}
