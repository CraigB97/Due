import assert from "node:assert/strict";
import test from "node:test";
import {
  constructStripeWebhookEvent,
  createStripeSignature,
} from "./stripe-webhook.ts";

test("constructs a Stripe webhook event from a valid signature", () => {
  const payload = JSON.stringify({
    id: "evt_123",
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_123",
      },
    },
  });
  const timestamp = 1_800_000_000;
  const signature = createStripeSignature({
    payload,
    secret: "whsec_test",
    timestamp,
  });

  const event = constructStripeWebhookEvent({
    payload,
    secret: "whsec_test",
    signatureHeader: `t=${timestamp},v1=${signature}`,
    now: timestamp * 1000,
  });

  assert.equal(event.id, "evt_123");
  assert.equal(event.type, "checkout.session.completed");
});

test("rejects a Stripe webhook event with an invalid signature", () => {
  assert.throws(() =>
    constructStripeWebhookEvent({
      payload: JSON.stringify({ id: "evt_123" }),
      secret: "whsec_test",
      signatureHeader: "t=1800000000,v1=invalid",
      now: 1_800_000_000_000,
    }),
  );
});
