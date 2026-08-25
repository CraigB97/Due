import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The basic terms for using Due to check, save, and receive reminders for expiry dates.",
};

export default function TermsPage() {
  return (
    <LegalPage eyebrow="Terms" title="Terms of Service">
      <p>
        Due helps users identify and remember expiry dates. The product is a
        reminder assistant, not a legal, financial, compliance, or professional
        advisory service.
      </p>
      <p>
        Users are responsible for reviewing extracted information before saving
        it and for taking action before an item expires.
      </p>
      <p>
        Due may send reminder emails for saved items when a user has access to
        reminder features and email delivery is configured.
      </p>
      <p>
        These terms are a launch placeholder and should be reviewed by a legal
        professional before public commercial launch.
      </p>
    </LegalPage>
  );
}
