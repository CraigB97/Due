import { isAnalyticsEventName, trackEvent } from "@/services/analytics/events";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      properties?: Record<string, string | number | boolean | null>;
    };

    if (!body.name || !isAnalyticsEventName(body.name)) {
      return Response.json({ ok: false }, { status: 400 });
    }

    trackEvent({
      name: body.name,
      properties: body.properties,
    });

    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
}
