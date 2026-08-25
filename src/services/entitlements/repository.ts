import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { getDatabase } from "../database/database.ts";
import {
  asIsoString,
  queryPostgres,
  shouldUsePostgres,
} from "../database/postgres.ts";
import type { PlanStatus, PlanType, UserPlan } from "./types.ts";

type UserPlanRow = {
  id: string;
  user_id: string;
  plan_type: PlanType;
  status: PlanStatus;
  created_at: string;
  updated_at: string;
};

function mapUserPlan(row: UserPlanRow): UserPlan {
  return {
    id: row.id,
    userId: row.user_id,
    planType: row.plan_type,
    status: row.status,
    createdAt: asIsoString(row.created_at),
    updatedAt: asIsoString(row.updated_at),
  };
}

export async function getUserPlan(userId: string, database?: DatabaseSync) {
  if (shouldUsePostgres(database)) {
    const [row] = await queryPostgres<UserPlanRow>(
      `SELECT id, user_id, plan_type, status, created_at, updated_at
      FROM user_plans
      WHERE user_id = $1`,
      [userId],
    );

    return row ? mapUserPlan(row) : null;
  }

  const sqlite = database ?? getDatabase();
  const row = sqlite
    .prepare(
      `SELECT id, user_id, plan_type, status, created_at, updated_at
      FROM user_plans
      WHERE user_id = ?`,
    )
    .get(userId) as UserPlanRow | undefined;

  return row ? mapUserPlan(row) : null;
}

export async function createUserPlan(
  {
    userId,
    planType = "free",
    status = "active",
  }: {
    userId: string;
    planType?: PlanType;
    status?: PlanStatus;
  },
  database?: DatabaseSync,
) {
  const existingPlan = await getUserPlan(userId, database);

  if (existingPlan) {
    return existingPlan;
  }

  const now = new Date().toISOString();
  const plan: UserPlan = {
    id: randomUUID(),
    userId,
    planType,
    status,
    createdAt: now,
    updatedAt: now,
  };

  if (shouldUsePostgres(database)) {
    const [row] = await queryPostgres<UserPlanRow>(
      `INSERT INTO user_plans (
        id,
        user_id,
        plan_type,
        status,
        created_at,
        updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (user_id) DO UPDATE SET user_id = EXCLUDED.user_id
      RETURNING id, user_id, plan_type, status, created_at, updated_at`,
      [
        plan.id,
        plan.userId,
        plan.planType,
        plan.status,
        plan.createdAt,
        plan.updatedAt,
      ],
    );

    return mapUserPlan(row);
  }

  const sqlite = database ?? getDatabase();
  sqlite
    .prepare(
      `INSERT INTO user_plans (
        id,
        user_id,
        plan_type,
        status,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(
      plan.id,
      plan.userId,
      plan.planType,
      plan.status,
      plan.createdAt,
      plan.updatedAt,
    );

  return plan;
}

export async function ensureUserPlan(userId: string, database?: DatabaseSync) {
  return (
    (await getUserPlan(userId, database)) ??
    createUserPlan({ userId }, database)
  );
}

export async function setUserPlan(
  {
    userId,
    planType,
    status = "active",
  }: {
    userId: string;
    planType: PlanType;
    status?: PlanStatus;
  },
  database?: DatabaseSync,
) {
  const existingPlan = await getUserPlan(userId, database);
  const now = new Date().toISOString();

  if (!existingPlan) {
    return createUserPlan({ userId, planType, status }, database);
  }

  if (shouldUsePostgres(database)) {
    await queryPostgres(
      `UPDATE user_plans
      SET plan_type = $1, status = $2, updated_at = $3
      WHERE user_id = $4`,
      [planType, status, now, userId],
    );
  } else {
    const sqlite = database ?? getDatabase();
    sqlite
      .prepare(
        `UPDATE user_plans
      SET plan_type = ?, status = ?, updated_at = ?
      WHERE user_id = ?`,
      )
      .run(planType, status, now, userId);
  }

  return {
    ...existingPlan,
    planType,
    status,
    updatedAt: now,
  };
}
