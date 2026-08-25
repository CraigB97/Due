import assert from "node:assert/strict";
import test from "node:test";
import { createStripeCheckoutSession } from "./stripe-client.ts";

test("creates a Stripe Checkout session for Due Pro", async () => {
  let requestBody = "";
  let authorization = "";

  const session = await createStripeCheckoutSession(
    {
      appUrl: "https://due.example",
      customerEmail: "person@example.com",
      priceId: "price_due_pro",
      secretKey: "sk_test_example",
      userId: "user_123",
    },
    async (_url, init) => {
      const headers = init?.headers as Record<string, string>;

      requestBody = String(init?.body);
      authorization = headers.authorization;

      return Response.json({
        id: "cs_test_123",
        url: "https://checkout.stripe.com/c/pay/cs_test_123",
      });
    },
  );

  const params = new URLSearchParams(requestBody);

  assert.equal(session.id, "cs_test_123");
  assert.equal(session.url, "https://checkout.stripe.com/c/pay/cs_test_123");
  assert.equal(authorization, "Bearer sk_test_example");
  assert.equal(params.get("mode"), "subscription");
  assert.equal(params.get("customer_email"), "person@example.com");
  assert.equal(params.get("client_reference_id"), "user_123");
  assert.equal(params.get("line_items[0][price]"), "price_due_pro");
  assert.equal(params.get("metadata[userId]"), "user_123");
  assert.equal(params.get("subscription_data[metadata][userId]"), "user_123");
});
