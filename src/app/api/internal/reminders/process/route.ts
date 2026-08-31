import { NextRequest } from "next/server";
import {
  getRuntimeConfiguration,
  validateReminderProcessingConfiguration,
} from "@/services/config/runtime";
import { queryPostgres } from "@/services/database/postgres";
import { processPendingReminders } from "@/services/reminders/processor";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function isAuthorized(request: NextRequest, cronSecret?: string) {
  if (!cronSecret) {
    return process.env.NODE_ENV !== "production";
  }

  return request.headers.get("authorization") === `Bearer ${cronSecret}`;
}

const expectedTables = [
  "users",
  "sessions",
  "expiry_items",
  "reminders",
  "notification_deliveries",
  "user_plans",
  "user_subscriptions",
];

function sanitizeLogMessage(error: unknown) {
  if (!(error instanceof Error)) {
    return "Unknown error";
  }

  return error.message
    .replace(/postgres(?:ql)?:\/\/\S+/gi, "[redacted-database-url]")
    .replace(/Bearer\s+\S+/gi, "Bearer [redacted-token]")
    .replace(/(?:sk|rk|whsec|re)_[A-Za-z0-9_]+/g, "[redacted-secret]")
    .slice(0, 240);
}

function classifyRuntimeError(error: unknown) {
  const code =
    typeof error === "object" && error && "code" in error
      ? String(error.code)
      : "";
  const message = error instanceof Error ? error.message.toLowerCase() : "";

  if (code === "28P01" || message.includes("sasl")) {
    return "database_authentication_failed";
  }

  if (code === "42P01") {
    return "database_schema_missing";
  }

  if (code === "3D000") {
    return "database_name_missing";
  }

  if (
    code === "ENOTFOUND" ||
    code === "ECONNREFUSED" ||
    code === "ETIMEDOUT" ||
    message.includes("timeout") ||
    message.includes("getaddrinfo")
  ) {
    return "database_connection_failed";
  }

  if (
    message.includes("certificate") ||
    message.includes("self-signed") ||
    message.includes("tls") ||
    message.includes("ssl")
  ) {
    return "database_tls_failed";
  }

  return "reminder_processing_failed";
}

function logCronFailure(error: unknown) {
  console.error("Reminder cron failed", {
    category: classifyRuntimeError(error),
    code:
      typeof error === "object" && error && "code" in error
        ? String(error.code)
        : undefined,
    message: sanitizeLogMessage(error),
    name: error instanceof Error ? error.name : "UnknownError",
  });
}

async function runDatabaseDiagnostic() {
  const pingRows = await queryPostgres<{ ok: number }>("SELECT 1 AS ok");
  const tableRows = await queryPostgres<{ table_name: string }>(
    `SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = ANY($1::text[])
      ORDER BY table_name ASC`,
    [expectedTables],
  );
  const reachableTables = tableRows.map((row) => row.table_name);

  return {
    database: "supabase-postgres",
    ok: pingRows[0]?.ok === 1,
    reachableTables,
    missingTables: expectedTables.filter(
      (table) => !reachableTables.includes(table),
    ),
  };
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

  if (request.nextUrl.searchParams.get("diagnostic") === "database") {
    try {
      const diagnostic = await runDatabaseDiagnostic();

      return Response.json({
        ok: diagnostic.ok && diagnostic.missingTables.length === 0,
        diagnostic,
      });
    } catch (error) {
      logCronFailure(error);

      return Response.json(
        {
          ok: false,
          error: "Due could not complete the database diagnostic.",
          category: classifyRuntimeError(error),
        },
        { status: 500 },
      );
    }
  }

  const asOf = request.nextUrl.searchParams.get("asOf") ?? undefined;

  try {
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
  } catch (error) {
    logCronFailure(error);

    return Response.json(
      {
        ok: false,
        error: "Due could not complete reminder processing.",
        category: classifyRuntimeError(error),
      },
      { status: 500 },
    );
  }
}
