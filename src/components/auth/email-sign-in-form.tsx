"use client";

import { FormEvent, useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Mail } from "lucide-react";
import { signInWithEmailAction } from "@/app/actions/auth";

type EmailSignInFormProps = {
  onSignedIn?: () => void;
  redirectTo?: string;
};

export function EmailSignInForm({
  onSignedIn,
  redirectTo,
}: EmailSignInFormProps) {
  const router = useRouter();
  const emailInputId = useId();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState<"success" | "error">(
    "success",
  );
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    startTransition(async () => {
      const result = await signInWithEmailAction(email);

      if (!result.ok) {
        setMessageTone("error");
        setMessage(result.message);
        return;
      }

      setMessageTone("success");
      setMessage(result.message);

      if (result.signedIn) {
        onSignedIn?.();
      }

      if (redirectTo && result.signedIn) {
        router.push(redirectTo);
        router.refresh();
      }
    });
  }

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <label className="block">
        <span className="text-sm font-semibold text-[#161513]">Email</span>
        <input
          className="mt-2 h-12 w-full rounded-2xl border border-[#e4dccf] bg-[color:var(--surface-soft)] px-4 text-base text-[#161513] outline-none transition placeholder:text-[#9a958d] focus:border-[color:var(--accent)] focus:bg-[color:var(--surface)] focus:ring-4 focus:ring-[rgba(185,147,74,0.16)]"
          autoComplete="email"
          id={emailInputId}
          inputMode="email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          required
          type="email"
          value={email}
        />
      </label>

      {message && (
        <p
          aria-live="polite"
          className={`rounded-2xl px-4 py-3 text-sm font-medium ${
            messageTone === "error"
              ? "bg-[#fff2df] text-[#7a4115]"
              : "bg-[color:var(--surface-soft)] text-[color:var(--muted)]"
          }`}
          role={messageTone === "error" ? "alert" : "status"}
        >
          {message}
        </p>
      )}

      <button
        className="due-tactile inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[color:var(--obsidian)] px-6 text-sm font-semibold text-white shadow-lg shadow-black/15 hover:bg-[color:var(--charcoal)] focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.18)] disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        <Mail aria-hidden="true" className="h-4 w-4" />
        {isPending ? "Opening Due..." : "Continue with email"}
      </button>
    </form>
  );
}
