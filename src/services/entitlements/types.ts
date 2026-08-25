export type PlanType = "free" | "pro";

export type PlanStatus = "active" | "cancelled" | "inactive";

export type UserPlan = {
  id: string;
  userId: string;
  planType: PlanType;
  status: PlanStatus;
  createdAt: string;
  updatedAt: string;
};

export type FeatureKey =
  | "track_expiry"
  | "automatic_reminders"
  | "saved_ssl_monitoring"
  | "calendar_export"
  | "dashboard";

export type EntitlementDecision = {
  allowed: boolean;
  reason?: "limit_reached" | "plan_required";
  message?: string;
};
