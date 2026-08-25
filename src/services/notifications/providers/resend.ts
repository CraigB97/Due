import type {
  EmailDeliveryResult,
  EmailMessage,
  EmailProvider,
} from "../types.ts";

type ResendResponse = {
  id?: string;
  message?: string;
  error?: {
    message?: string;
  };
};

export function createResendEmailProvider({
  apiKey,
  fetcher = fetch,
}: {
  apiKey: string;
  fetcher?: typeof fetch;
}): EmailProvider {
  return {
    name: "resend",
    async sendEmail(message: EmailMessage): Promise<EmailDeliveryResult> {
      try {
        const response = await fetcher("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "User-Agent": "Due/1.0",
            ...(message.idempotencyKey
              ? { "Idempotency-Key": message.idempotencyKey }
              : {}),
          },
          body: JSON.stringify({
            from: message.from,
            to: [message.to],
            subject: message.subject,
            html: message.html,
            text: message.text,
          }),
        });
        const data = (await response
          .json()
          .catch(() => ({}))) as ResendResponse;

        if (!response.ok) {
          return {
            ok: false,
            provider: "resend",
            error:
              data.error?.message ??
              data.message ??
              "Resend could not send this reminder email.",
          };
        }

        return {
          ok: true,
          provider: "resend",
          providerMessageId: data.id ?? null,
        };
      } catch {
        return {
          ok: false,
          provider: "resend",
          error: "Due could not reach the email provider.",
        };
      }
    },
  };
}
