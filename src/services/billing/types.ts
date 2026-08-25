export type BillingProvider = "stripe";

export type SubscriptionStatus =
  "active" | "cancelled" | "past_due" | "inactive";

export type UserSubscription = {
  id: string;
  userId: string;
  provider: BillingProvider;
  customerId: string;
  subscriptionId: string;
  status: SubscriptionStatus;
  createdAt: string;
  updatedAt: string;
};

export type CreateCheckoutSessionInput = {
  appUrl: string;
  customerEmail: string;
  priceId: string;
  secretKey: string;
  userId: string;
};

export type CheckoutSession = {
  id: string;
  url: string;
};

export type StripeEvent<TData = unknown> = {
  id: string;
  type: string;
  data: {
    object: TData;
  };
};

export type StripeCheckoutSessionCompleted = {
  id: string;
  mode?: string;
  status?: string;
  customer?: string;
  subscription?: string;
  client_reference_id?: string;
  metadata?: {
    userId?: string;
  };
};

export type StripeSubscription = {
  id: string;
  customer?: string;
  status?: string;
  metadata?: {
    userId?: string;
  };
};
