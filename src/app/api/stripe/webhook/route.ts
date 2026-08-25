import { getRuntimeConfiguration } from "@/services/config/runtime";
import { handleStripeWebhookEvent } from "@/services/billing/service";
import { constructStripeWebhookEvent } from "@/services/billing/stripe-webhook";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const webhookSecret = getRuntimeConfiguration().stripeWebhookSecret;

  if (!webhookSecret) {
    return Response.json(
      { ok: false, error: "Stripe webhook is not configured." },
      { status: 500 },
    );
  }

  const payload = await request.text();
  const signatureHeader = request.headers.get("stripe-signature");

  try {
    const event = constructStripeWebhookEvent({
      payload,
      secret: webhookSecret,
      signatureHeader,
    });

    await handleStripeWebhookEvent({
      event,
    });

    return Response.json({ received: true });
  } catch {
    return Response.json(
      { ok: false, error: "Invalid Stripe webhook signature." },
      { status: 400 },
    );
  }
}
