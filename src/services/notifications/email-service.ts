import { env } from "../../lib/env.ts";
import { createDryRunEmailProvider } from "./providers/dry-run.ts";
import { createResendEmailProvider } from "./providers/resend.ts";
import type {
  EmailDeliveryResult,
  EmailMessage,
  EmailProvider,
} from "./types.ts";

export function createEmailProviderFromEnvironment(): EmailProvider {
  if (env.emailApiKey && env.emailFromAddress) {
    return createResendEmailProvider({
      apiKey: env.emailApiKey,
    });
  }

  return createDryRunEmailProvider();
}

export async function sendEmail({
  message,
  provider = createEmailProviderFromEnvironment(),
}: {
  message: EmailMessage;
  provider?: EmailProvider;
}): Promise<EmailDeliveryResult> {
  return provider.sendEmail(message);
}
