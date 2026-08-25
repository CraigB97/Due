import type {
  EmailDeliveryResult,
  EmailMessage,
  EmailProvider,
} from "../types.ts";

export function createDryRunEmailProvider(): EmailProvider {
  return {
    name: "dry-run",
    async sendEmail(message: EmailMessage): Promise<EmailDeliveryResult> {
      console.info(`Dry-run email: ${message.subject} -> ${message.to}`);

      return {
        ok: true,
        provider: "dry-run",
        providerMessageId: `dry_${message.idempotencyKey ?? "message"}`,
      };
    },
  };
}
