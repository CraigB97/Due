import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { getDatabase } from "../database/database.ts";
import {
  asIsoString,
  queryPostgres,
  shouldUsePostgres,
} from "../database/postgres.ts";
import type {
  BillingProvider,
  SubscriptionStatus,
  UserSubscription,
} from "./types.ts";

type UserSubscriptionRow = {
  id: string;
  user_id: string;
  provider: BillingProvider;
  customer_id: string;
  subscription_id: string;
  status: SubscriptionStatus;
  created_at: string;
  updated_at: string;
};

function mapUserSubscription(row: UserSubscriptionRow): UserSubscription {
  return {
    id: row.id,
    userId: row.user_id,
    provider: row.provider,
    customerId: row.customer_id,
    subscriptionId: row.subscription_id,
    status: row.status,
    createdAt: asIsoString(row.created_at),
    updatedAt: asIsoString(row.updated_at),
  };
}

export async function getUserSubscription(
  userId: string,
  database?: DatabaseSync,
) {
  if (shouldUsePostgres(database)) {
    const [row] = await queryPostgres<UserSubscriptionRow>(
      `SELECT id, user_id, provider, customer_id, subscription_id, status, created_at, updated_at
      FROM user_subscriptions
      WHERE user_id = $1`,
      [userId],
    );

    return row ? mapUserSubscription(row) : null;
  }

  const sqlite = database ?? getDatabase();
  const row = sqlite
    .prepare(
      `SELECT id, user_id, provider, customer_id, subscription_id, status, created_at, updated_at
      FROM user_subscriptions
      WHERE user_id = ?`,
    )
    .get(userId) as UserSubscriptionRow | undefined;

  return row ? mapUserSubscription(row) : null;
}

export async function getUserSubscriptionByStripeSubscriptionId(
  subscriptionId: string,
  database?: DatabaseSync,
) {
  if (shouldUsePostgres(database)) {
    const [row] = await queryPostgres<UserSubscriptionRow>(
      `SELECT id, user_id, provider, customer_id, subscription_id, status, created_at, updated_at
      FROM user_subscriptions
      WHERE provider = 'stripe' AND subscription_id = $1`,
      [subscriptionId],
    );

    return row ? mapUserSubscription(row) : null;
  }

  const sqlite = database ?? getDatabase();
  const row = sqlite
    .prepare(
      `SELECT id, user_id, provider, customer_id, subscription_id, status, created_at, updated_at
      FROM user_subscriptions
      WHERE provider = 'stripe' AND subscription_id = ?`,
    )
    .get(subscriptionId) as UserSubscriptionRow | undefined;

  return row ? mapUserSubscription(row) : null;
}

export async function getUserSubscriptionByStripeCustomerId(
  customerId: string,
  database?: DatabaseSync,
) {
  if (shouldUsePostgres(database)) {
    const [row] = await queryPostgres<UserSubscriptionRow>(
      `SELECT id, user_id, provider, customer_id, subscription_id, status, created_at, updated_at
      FROM user_subscriptions
      WHERE provider = 'stripe' AND customer_id = $1`,
      [customerId],
    );

    return row ? mapUserSubscription(row) : null;
  }

  const sqlite = database ?? getDatabase();
  const row = sqlite
    .prepare(
      `SELECT id, user_id, provider, customer_id, subscription_id, status, created_at, updated_at
      FROM user_subscriptions
      WHERE provider = 'stripe' AND customer_id = ?`,
    )
    .get(customerId) as UserSubscriptionRow | undefined;

  return row ? mapUserSubscription(row) : null;
}

export async function upsertUserSubscription(
  {
    customerId,
    status,
    subscriptionId,
    userId,
  }: {
    customerId: string;
    status: SubscriptionStatus;
    subscriptionId: string;
    userId: string;
  },
  database?: DatabaseSync,
) {
  const existingSubscription =
    (await getUserSubscriptionByStripeSubscriptionId(
      subscriptionId,
      database,
    )) ?? (await getUserSubscription(userId, database));
  const now = new Date().toISOString();

  if (existingSubscription) {
    if (shouldUsePostgres(database)) {
      await queryPostgres(
        `UPDATE user_subscriptions
        SET customer_id = $1, subscription_id = $2, status = $3, updated_at = $4
        WHERE id = $5`,
        [customerId, subscriptionId, status, now, existingSubscription.id],
      );
    } else {
      const sqlite = database ?? getDatabase();
      sqlite
        .prepare(
          `UPDATE user_subscriptions
        SET customer_id = ?, subscription_id = ?, status = ?, updated_at = ?
        WHERE id = ?`,
        )
        .run(customerId, subscriptionId, status, now, existingSubscription.id);
    }

    return {
      ...existingSubscription,
      customerId,
      subscriptionId,
      status,
      updatedAt: now,
    };
  }

  const subscription: UserSubscription = {
    id: randomUUID(),
    userId,
    provider: "stripe",
    customerId,
    subscriptionId,
    status,
    createdAt: now,
    updatedAt: now,
  };

  if (shouldUsePostgres(database)) {
    await queryPostgres(
      `INSERT INTO user_subscriptions (
        id,
        user_id,
        provider,
        customer_id,
        subscription_id,
        status,
        created_at,
        updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (subscription_id) DO UPDATE SET
        customer_id = EXCLUDED.customer_id,
        status = EXCLUDED.status,
        updated_at = EXCLUDED.updated_at`,
      [
        subscription.id,
        subscription.userId,
        subscription.provider,
        subscription.customerId,
        subscription.subscriptionId,
        subscription.status,
        subscription.createdAt,
        subscription.updatedAt,
      ],
    );
  } else {
    const sqlite = database ?? getDatabase();
    sqlite
      .prepare(
        `INSERT INTO user_subscriptions (
        id,
        user_id,
        provider,
        customer_id,
        subscription_id,
        status,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        subscription.id,
        subscription.userId,
        subscription.provider,
        subscription.customerId,
        subscription.subscriptionId,
        subscription.status,
        subscription.createdAt,
        subscription.updatedAt,
      );
  }

  return subscription;
}
