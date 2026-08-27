import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  type RuntimeConfiguration,
  validateProductionConfiguration,
  validateReminderProcessingConfiguration,
} from "./runtime.ts";

const baseConfig: RuntimeConfiguration = {
  appUrl: "http://localhost:3000",
  databaseProvider: "sqlite",
  nodeEnv: "development",
};

describe("runtime configuration", () => {
  it("allows incomplete local development configuration", () => {
    const result = validateProductionConfiguration(baseConfig);

    assert.equal(result.ok, true);
  });

  it("requires production database, email, and cron settings", () => {
    const result = validateProductionConfiguration({
      ...baseConfig,
      nodeEnv: "production",
    });

    assert.equal(result.ok, false);

    if (!result.ok) {
      assert.deepEqual(result.missing, [
        "DUE_DATABASE_PROVIDER=supabase-postgres",
        "NEXT_PUBLIC_APP_URL",
        "SUPABASE_DATABASE_URL",
        "CRON_SECRET",
        "EMAIL_API_KEY",
        "EMAIL_FROM_ADDRESS",
        "STRIPE_SECRET_KEY",
        "STRIPE_WEBHOOK_SECRET",
        "STRIPE_PRO_PRICE_ID",
      ]);
    }
  });

  it("accepts complete production configuration", () => {
    const result = validateProductionConfiguration({
      ...baseConfig,
      appUrl: "https://due.example.com",
      cronSecret: "secret",
      databaseProvider: "supabase-postgres",
      emailApiKey: "email-key",
      emailFromAddress: "Due <reminders@example.com>",
      nodeEnv: "production",
      stripeProPriceId: "price_due_pro",
      stripeSecretKey: "sk_test_example",
      stripeWebhookSecret: "whsec_example",
      supabaseDatabaseUrl: "postgresql://example",
    });

    assert.equal(result.ok, true);
  });

  it("allows reminder processing without Stripe configuration", () => {
    const result = validateReminderProcessingConfiguration({
      ...baseConfig,
      appUrl: "https://due.example.com",
      cronSecret: "secret",
      databaseProvider: "supabase-postgres",
      emailApiKey: "email-key",
      emailFromAddress: "Due <reminders@example.com>",
      nodeEnv: "production",
      supabaseDatabaseUrl: "postgresql://example",
    });

    assert.equal(result.ok, true);
  });
});
