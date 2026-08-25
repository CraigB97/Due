import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Due handles account, expiry, reminder, billing, and analytics data.",
};

export default function PrivacyPage() {
  return (
    <LegalPage eyebrow="Privacy" title="Privacy Policy">
      <p>
        Due is designed to remember important expiry dates for you. To provide
        the service, Due stores account details, saved expiry items, reminder
        schedules, notification delivery records, and subscription status.
      </p>
      <p>
        Due does not need passwords. Authentication is prepared around secure
        email sign-in links and HTTP-only sessions.
      </p>
      <p>
        Analytics are intentionally lightweight. The current foundation records
        product events only when explicitly enabled by configuration and avoids
        collecting personal content by default.
      </p>
      <p>
        This policy is a launch placeholder and should be reviewed by a legal
        professional before public commercial launch.
      </p>
    </LegalPage>
  );
}
