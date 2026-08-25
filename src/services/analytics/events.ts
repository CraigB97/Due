export type AnalyticsEventName =
  | "landing_page_visit"
  | "pricing_viewed"
  | "expiry_checked"
  | "account_created"
  | "expiry_tracked"
  | "upgrade_clicked";

export type AnalyticsEvent = {
  name: AnalyticsEventName;
  properties?: Record<string, string | number | boolean | null>;
};

const allowedEvents: AnalyticsEventName[] = [
  "landing_page_visit",
  "pricing_viewed",
  "expiry_checked",
  "account_created",
  "expiry_tracked",
  "upgrade_clicked",
];

export function isAnalyticsEventName(
  value: string,
): value is AnalyticsEventName {
  return allowedEvents.includes(value as AnalyticsEventName);
}

export function trackEvent(event: AnalyticsEvent) {
  if (process.env.ANALYTICS_DEBUG !== "true") {
    return;
  }

  console.info(
    JSON.stringify({
      event: event.name,
      properties: event.properties ?? {},
      timestamp: new Date().toISOString(),
    }),
  );
}
