import { NextRequest } from "next/server";
import {
  getRuntimeConfiguration,
  validateReminderProcessingConfiguration,
} from "@/services/config/runtime";
import { processPendingReminders } from "@/services/reminders/processor";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function isAuthorized(request: NextRequest, cronSecret?: string) {
  if (!cronSecret) {
    return process.env.NODE_ENV !== "production";
  }

  return request.headers.get("authorization") === `Bearer ${cronSecret}`;
}

export async function GET(request: NextRequest) {
  const config = getRuntimeConfiguration();
  const productionConfiguration =
    validateReminderProcessingConfiguration(config);

  if (!isAuthorized(request, config.cronSecret)) {
    return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  if (!productionConfiguration.ok) {
    return Response.json(
      {
        ok: false,
        error: "Reminder processing is not configured for production.",
        missing: productionConfiguration.missing,
      },
      { status: 500 },
    );
  }

  const asOf = request.nextUrl.searchParams.get("asOf") ?? undefined;
  const result = await processPendingReminders({
    asOf,
  });

  return Response.json({
    ok: true,
    asOf: asOf ?? "now",
    checked: result.checkedCount,
    failed: result.failedCount,
    sent: result.sentCount,
  });
}
