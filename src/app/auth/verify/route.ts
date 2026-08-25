import { redirect } from "next/navigation";
import { verifyEmailSessionToken } from "@/services/auth/session";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");

  if (!token) {
    redirect("/dashboard?auth=invalid");
  }

  const result = await verifyEmailSessionToken(token);

  if (!result.ok) {
    redirect("/dashboard?auth=invalid");
  }

  redirect("/dashboard?auth=verified");
}
