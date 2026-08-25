import type { DatabaseSync } from "node:sqlite";
import { getUserById } from "../auth/repository.ts";
import type { User } from "../auth/types.ts";
import { getRuntimeConfiguration } from "../config/runtime.ts";
import { setUserPlan } from "../entitlements/repository.ts";
import {
  getUserSubscriptionByStripeCustomerId,
  getUserSubscriptionByStripeSubscriptionId,
  upsertUserSubscription,
} from "./repository.ts";
import { createStripeCheckoutSession } from "./stripe-client.ts";
import type {
  CheckoutSession,
  StripeCheckoutSessionCompleted,
  StripeEvent,
  StripeSubscription,
  SubscriptionStatus,
} from "./types.ts";

function mapStripeSubscriptionStatus(
  status: string | undefined,
): SubscriptionStatus {
  if (status === "active" || status === "trialing") {
    return "active";
  }

  if (status === "past_due") {
    return "past_due";
  }

  if (status === "canceled") {
    return "cancelled";
  }

  return "inactive";
}

async function applyPlanFromSubscriptionStatus({
  database,
  status,
  userId,
}: {
  database?: DatabaseSync;
  status: SubscriptionStatus;
  userId: string;
}) {
  await setUserPlan(
    {
      planType: status === "active" ? "pro" : "free",
      status: "active",
      userId,
    },
    database,
  );
}

export async function createProCheckoutSession({
  user,
}: {
  user: User;
}): Promise<CheckoutSession> {
  const config = getRuntimeConfiguration();

  return createStripeCheckoutSession({
    appUrl: config.appUrl,
    customerEmail: user.email,
    priceId: config.stripeProPriceId ?? "",
    secretKey: config.stripeSecretKey ?? "",
    userId: user.id,
  });
}

export async function handleCheckoutSessionCompleted({
  database,
  session,
}: {
  database?: DatabaseSync;
  session: StripeCheckoutSessionCompleted;
}) {
  if (session.mode !== "subscription") {
    return null;
  }

  const userId = session.metadata?.userId ?? session.client_reference_id;

  if (!userId || !session.customer || !session.subscription) {
    return null;
  }

  const user = await getUserById(userId, database);

  if (!user) {
    return null;
  }

  const subscription = await upsertUserSubscription(
    {
      customerId: session.customer,
      status: "active",
      subscriptionId: session.subscription,
      userId,
    },
    database,
  );

  await applyPlanFromSubscriptionStatus({
    database,
    status: subscription.status,
    userId,
  });

  return subscription;
}

export async function handleCustomerSubscriptionChanged({
  database,
  subscription,
}: {
  database?: DatabaseSync;
  subscription: StripeSubscription;
}) {
  const customerId = subscription.customer;
  const subscriptionById = await getUserSubscriptionByStripeSubscriptionId(
    subscription.id,
    database,
  );
  const subscriptionByCustomer =
    customerId && !subscriptionById
      ? await getUserSubscriptionByStripeCustomerId(customerId, database)
      : null;
  const userId =
    subscription.metadata?.userId ??
    subscriptionById?.userId ??
    subscriptionByCustomer?.userId;

  if (!userId || !customerId) {
    return null;
  }

  const status = mapStripeSubscriptionStatus(subscription.status);
  const updatedSubscription = await upsertUserSubscription(
    {
      customerId,
      status,
      subscriptionId: subscription.id,
      userId,
    },
    database,
  );

  await applyPlanFromSubscriptionStatus({
    database,
    status,
    userId,
  });

  return updatedSubscription;
}

export async function handleStripeWebhookEvent({
  database,
  event,
}: {
  database?: DatabaseSync;
  event: StripeEvent;
}) {
  if (event.type === "checkout.session.completed") {
    return handleCheckoutSessionCompleted({
      database,
      session: event.data.object as StripeCheckoutSessionCompleted,
    });
  }

  if (
    event.type === "customer.subscription.created" ||
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.deleted"
  ) {
    return handleCustomerSubscriptionChanged({
      database,
      subscription: event.data.object as StripeSubscription,
    });
  }

  return null;
}
