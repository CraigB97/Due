import type { CheckoutSession, CreateCheckoutSessionInput } from "./types.ts";

type FetchLike = typeof fetch;

export class BillingConfigurationError extends Error {}

export class BillingProviderError extends Error {}

function buildCheckoutSessionParams({
  appUrl,
  customerEmail,
  priceId,
  userId,
}: Omit<CreateCheckoutSessionInput, "secretKey">) {
  const params = new URLSearchParams();

  params.set("mode", "subscription");
  params.set("customer_email", customerEmail);
  params.set("client_reference_id", userId);
  params.set("success_url", `${appUrl}/pricing?checkout=success`);
  params.set("cancel_url", `${appUrl}/pricing?checkout=cancelled`);
  params.set("line_items[0][price]", priceId);
  params.set("line_items[0][quantity]", "1");
  params.set("metadata[userId]", userId);
  params.set("subscription_data[metadata][userId]", userId);

  return params;
}

export async function createStripeCheckoutSession(
  input: CreateCheckoutSessionInput,
  fetchImplementation: FetchLike = fetch,
): Promise<CheckoutSession> {
  if (!input.secretKey || !input.priceId) {
    throw new BillingConfigurationError(
      "Stripe checkout is not configured for Due Pro.",
    );
  }

  const response = await fetchImplementation(
    "https://api.stripe.com/v1/checkout/sessions",
    {
      body: buildCheckoutSessionParams(input),
      headers: {
        authorization: `Bearer ${input.secretKey}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      method: "POST",
    },
  );

  const payload = (await response.json()) as {
    error?: {
      message?: string;
    };
    id?: string;
    url?: string;
  };

  if (!response.ok || !payload.id || !payload.url) {
    throw new BillingProviderError(
      payload.error?.message ?? "Stripe could not start checkout.",
    );
  }

  return {
    id: payload.id,
    url: payload.url,
  };
}
