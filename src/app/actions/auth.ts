"use server";

import { revalidatePath } from "next/cache";
import {
  createEmailSession,
  destroyCurrentSession,
} from "@/services/auth/session";

export async function signInWithEmailAction(email: string) {
  const result = await createEmailSession(email).catch(() => ({
    ok: false as const,
    message: "Due could not start sign-in right now. Please try again.",
  }));

  if (!result.ok) {
    return result;
  }

  revalidatePath("/");
  revalidatePath("/dashboard");

  return {
    ok: true as const,
    email: result.user.email,
    signedIn: !result.magicLinkSent,
    message: result.magicLinkSent
      ? "Check your email for a secure sign-in link."
      : `Signed in as ${result.user.email}.`,
  };
}

export async function signOutAction() {
  await destroyCurrentSession();
  revalidatePath("/");
  revalidatePath("/dashboard");
}
