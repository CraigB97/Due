"use client";

import { useEffect } from "react";
import type { AnalyticsEventName } from "@/services/analytics/events";

export function PageVisit({ name }: { name: AnalyticsEventName }) {
  useEffect(() => {
    const payload = JSON.stringify({ name });

    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/analytics/events", payload);
      return;
    }

    void fetch("/api/analytics/events", {
      body: payload,
      headers: {
        "content-type": "application/json",
      },
      method: "POST",
      keepalive: true,
    });
  }, [name]);

  return null;
}
