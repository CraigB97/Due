import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "How to contact Due for support, billing, privacy, or launch questions.",
};

export default function ContactPage() {
  return (
    <LegalPage eyebrow="Contact" title="Contact Due">
      <p>
        For support, billing, privacy, or launch questions, contact the Due team
        at the support address configured for the production deployment.
      </p>
      <p>
        Before launch, replace this placeholder with a monitored support email,
        such as support@yourdomain.com.
      </p>
      <p>
        If you are reporting an issue, include what you were checking, the time
        it happened, and the email address connected to your Due account.
      </p>
    </LegalPage>
  );
}
