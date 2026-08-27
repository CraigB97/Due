export type DatabaseProvider = "sqlite" | "supabase-postgres";

export type RuntimeConfiguration = {
  appUrl: string;
  cronSecret?: string;
  databaseProvider: DatabaseProvider;
  dueDatabasePath?: string;
  emailApiKey?: string;
  emailFromAddress?: string;
  nodeEnv: string;
  stripeProPriceId?: string;
  stripeSecretKey?: string;
  stripeWebhookSecret?: string;
  supabaseDatabaseUrl?: string;
};

export function getRuntimeConfiguration(): RuntimeConfiguration {
  const databaseProvider =
    process.env.DUE_DATABASE_PROVIDER === "supabase-postgres"
      ? "supabase-postgres"
      : "sqlite";

  return {
    appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    cronSecret: process.env.CRON_SECRET,
    databaseProvider,
    dueDatabasePath: process.env.DUE_DATABASE_PATH,
    emailApiKey: process.env.EMAIL_API_KEY,
    emailFromAddress: process.env.EMAIL_FROM_ADDRESS,
    nodeEnv: process.env.NODE_ENV ?? "development",
    stripeProPriceId: process.env.STRIPE_PRO_PRICE_ID,
    stripeSecretKey: process.env.STRIPE_SECRET_KEY,
    stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
    supabaseDatabaseUrl: process.env.SUPABASE_DATABASE_URL,
  };
}

export function validateProductionConfiguration(
  config = getRuntimeConfiguration(),
) {
  const missing: string[] = [];

  if (config.nodeEnv !== "production") {
    return {
      ok: true as const,
      warnings: [] as string[],
    };
  }

  if (config.databaseProvider !== "supabase-postgres") {
    missing.push("DUE_DATABASE_PROVIDER=supabase-postgres");
  }

  if (!config.appUrl || config.appUrl.includes("localhost")) {
    missing.push("NEXT_PUBLIC_APP_URL");
  }

  if (!config.supabaseDatabaseUrl) {
    missing.push("SUPABASE_DATABASE_URL");
  }

  if (!config.cronSecret) {
    missing.push("CRON_SECRET");
  }

  if (!config.emailApiKey) {
    missing.push("EMAIL_API_KEY");
  }

  if (!config.emailFromAddress) {
    missing.push("EMAIL_FROM_ADDRESS");
  }

  if (!config.stripeSecretKey) {
    missing.push("STRIPE_SECRET_KEY");
  }

  if (!config.stripeWebhookSecret) {
    missing.push("STRIPE_WEBHOOK_SECRET");
  }

  if (!config.stripeProPriceId) {
    missing.push("STRIPE_PRO_PRICE_ID");
  }

  if (missing.length > 0) {
    return {
      ok: false as const,
      missing,
    };
  }

  return {
    ok: true as const,
    warnings: [] as string[],
  };
}

export function validateReminderProcessingConfiguration(
  config = getRuntimeConfiguration(),
) {
  const missing: string[] = [];

  if (config.nodeEnv !== "production") {
    return {
      ok: true as const,
      warnings: [] as string[],
    };
  }

  if (config.databaseProvider !== "supabase-postgres") {
    missing.push("DUE_DATABASE_PROVIDER=supabase-postgres");
  }

  if (!config.appUrl || config.appUrl.includes("localhost")) {
    missing.push("NEXT_PUBLIC_APP_URL");
  }

  if (!config.supabaseDatabaseUrl) {
    missing.push("SUPABASE_DATABASE_URL");
  }

  if (!config.cronSecret) {
    missing.push("CRON_SECRET");
  }

  if (!config.emailApiKey) {
    missing.push("EMAIL_API_KEY");
  }

  if (!config.emailFromAddress) {
    missing.push("EMAIL_FROM_ADDRESS");
  }

  if (missing.length > 0) {
    return {
      ok: false as const,
      missing,
    };
  }

  return {
    ok: true as const,
    warnings: [] as string[],
  };
}
