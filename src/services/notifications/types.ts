export type EmailMessage = {
  to: string;
  from: string;
  subject: string;
  html: string;
  text: string;
  idempotencyKey?: string;
};

export type EmailDeliveryResult =
  | {
      ok: true;
      provider: string;
      providerMessageId: string | null;
    }
  | {
      ok: false;
      provider: string;
      error: string;
    };

export type EmailProvider = {
  name: string;
  sendEmail: (message: EmailMessage) => Promise<EmailDeliveryResult>;
};
