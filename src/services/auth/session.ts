import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { env } from "../../lib/env.ts";
import { sendEmail } from "../notifications/email-service.ts";
import { escapeHtml } from "../notifications/html.ts";
import {
  createSession,
  deleteSessionByTokenHash,
  getUserByEmail,
  getOrCreateUser,
  getSessionByTokenHash,
  getUserById,
} from "./repository.ts";
import type { User } from "./types.ts";
import { trackEvent } from "../analytics/events.ts";

export const sessionCookieName = "due_session";

const sessionDurationDays = 30;

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function shouldUseMagicLink() {
  return process.env.NODE_ENV === "production";
}

function buildMagicLinkEmail({
  email,
  token,
}: {
  email: string;
  token: string;
}) {
  const verifyUrl = new URL("/auth/verify", env.appUrl);
  verifyUrl.searchParams.set("token", token);
  const escapedEmail = escapeHtml(email);
  const escapedVerifyUrl = escapeHtml(verifyUrl.toString());

  const text = [
    "Due",
    "",
    "Use this secure link to open your Due account:",
    verifyUrl.toString(),
    "",
    "If you did not request this, you can ignore this email.",
  ].join("\n");
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f4eee3; color: #15130f; padding: 32px;">
      <div style="max-width: 520px; margin: 0 auto; background: #fff9ef; border: 1px solid #dfd2bf; border-radius: 24px; padding: 28px;">
        <p style="margin: 0 0 20px; color: #6f511f; font-weight: 700;">Due</p>
        <h1 style="margin: 0; font-size: 28px; line-height: 1.15;">Open your Due account.</h1>
        <p style="margin: 16px 0 24px; color: #6d665b; line-height: 1.6;">Use this secure link to continue as ${escapedEmail}.</p>
        <a href="${escapedVerifyUrl}" style="display: inline-block; background: #11100d; color: #ffffff; text-decoration: none; border-radius: 999px; padding: 13px 20px; font-weight: 700;">Open Due</a>
        <p style="margin: 24px 0 0; color: #6d665b; font-size: 14px; line-height: 1.6;">If you did not request this, you can ignore this email.</p>
      </div>
    </div>
  `;

  return {
    subject: "Your secure link to Due",
    html,
    text,
  };
}

export async function createEmailSession(email: string): Promise<
  | {
      ok: true;
      user: User;
      magicLinkSent?: boolean;
    }
  | {
      ok: false;
      message: string;
    }
> {
  const normalizedEmail = email.trim().toLowerCase();

  if (!isValidEmail(normalizedEmail)) {
    return {
      ok: false,
      message: "Use a valid email address to continue.",
    };
  }

  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(token);
  const expiresAtDate = new Date();
  expiresAtDate.setDate(expiresAtDate.getDate() + sessionDurationDays);

  const existingUser = await getUserByEmail(normalizedEmail);
  const user = existingUser ?? (await getOrCreateUser(normalizedEmail));
  if (!existingUser) {
    trackEvent({
      name: "account_created",
    });
  }
  await createSession({
    userId: user.id,
    tokenHash,
    expiresAt: expiresAtDate.toISOString(),
  });

  if (shouldUseMagicLink()) {
    const email = buildMagicLinkEmail({
      email: normalizedEmail,
      token,
    });
    const delivery = await sendEmail({
      message: {
        to: normalizedEmail,
        from: env.emailFromAddress ?? "Due <reminders@example.com>",
        subject: email.subject,
        html: email.html,
        text: email.text,
        idempotencyKey: tokenHash,
      },
    });

    if (!delivery.ok) {
      await deleteSessionByTokenHash(tokenHash);
      return {
        ok: false,
        message:
          "Due could not send your sign-in link right now. Please try again.",
      };
    }

    return { ok: true, user, magicLinkSent: true };
  }

  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAtDate,
  });

  return { ok: true, user };
}

export async function verifyEmailSessionToken(token: string) {
  const tokenHash = hashSessionToken(token);
  const session = await getSessionByTokenHash(tokenHash);

  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
    if (session) {
      await deleteSessionByTokenHash(session.tokenHash);
    }

    return {
      ok: false as const,
      message:
        "This sign-in link is no longer valid. Please request a new one.",
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(session.expiresAt),
  });

  return { ok: true as const };
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;

  if (!token) {
    return null;
  }

  const session = await getSessionByTokenHash(hashSessionToken(token));

  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
    cookieStore.delete(sessionCookieName);

    if (session) {
      await deleteSessionByTokenHash(session.tokenHash);
    }

    return null;
  }

  return getUserById(session.userId);
}

export async function destroyCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;

  if (token) {
    await deleteSessionByTokenHash(hashSessionToken(token));
  }

  cookieStore.delete(sessionCookieName);
}
