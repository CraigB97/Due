"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/services/auth/session";
import { trackEvent } from "@/services/analytics/events";
import { createProCheckoutSession } from "@/services/billing/service";
import { BillingConfigurationError } from "@/services/billing/stripe-client";

export async function startProCheckoutAction() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/dashboard");
  }

  trackEvent({
    name: "upgrade_clicked",
  });

  let checkoutUrl: string;

  try {
    const session = await createProCheckoutSession({
      user,
    });
    checkoutUrl = session.url;
  } catch (error) {
    if (error instanceof BillingConfigurationError) {
      redirect("/pricing?billing=configuration");
    }

    redirect("/pricing?billing=failed");
  }

  redirect(checkoutUrl);
}
