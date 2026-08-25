import Link from "next/link";
import { ArrowLeft, ArrowRight, Crown, ShieldCheck } from "lucide-react";
import { EmailSignInForm } from "@/components/auth/email-sign-in-form";
import { DueLogo, DueLogoLink } from "@/components/brand/due-logo";
import { PendingExpirySaver } from "@/components/expiry/pending-expiry-saver";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { pricingConfig } from "@/config/pricing";
import { getCurrentUser } from "@/services/auth/session";
import { getEntitlementSummary } from "@/services/entitlements/service";
import { listExpiryItemsWithRemindersForUser } from "@/services/expiry-items/repository";
import type { ExpiryItemWithReminder } from "@/services/expiry-items/types";
import { formatReminderType } from "@/services/reminders/preferences";

export const dynamic = "force-dynamic";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

function getDaysRemaining(value: string) {
  const now = new Date();
  const expiryDate = new Date(value);
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const expiryUtc = Date.UTC(
    expiryDate.getUTCFullYear(),
    expiryDate.getUTCMonth(),
    expiryDate.getUTCDate(),
  );

  return Math.ceil((expiryUtc - todayUtc) / 86_400_000);
}

function urgencyLabel(item: ExpiryItemWithReminder) {
  const daysRemaining = getDaysRemaining(item.expiryDate);

  if (daysRemaining < 0) {
    return "Expired";
  }

  if (daysRemaining === 0) {
    return "Due today";
  }

  if (daysRemaining <= 30) {
    return `${daysRemaining} days left`;
  }

  return "Upcoming";
}

function urgencyState(item: ExpiryItemWithReminder) {
  const daysRemaining = getDaysRemaining(item.expiryDate);

  if (daysRemaining < 0) {
    return "expired";
  }

  if (daysRemaining <= 7) {
    return "urgent";
  }

  if (daysRemaining <= 30) {
    return "approaching";
  }

  return "safe";
}

function protectionStatus(item: ExpiryItemWithReminder) {
  const daysRemaining = getDaysRemaining(item.expiryDate);

  if (daysRemaining < 0) {
    return "Needs review";
  }

  if (daysRemaining <= 30) {
    return "Attention soon";
  }

  return "Healthy";
}

function daysRemainingLabel(item: ExpiryItemWithReminder) {
  const daysRemaining = getDaysRemaining(item.expiryDate);

  if (daysRemaining < 0) {
    return `${Math.abs(daysRemaining)} days ago`;
  }

  if (daysRemaining === 0) {
    return "Today";
  }

  if (daysRemaining === 1) {
    return "1 day";
  }

  return `${daysRemaining} days`;
}

function EmptyDashboard() {
  return (
    <div className="due-depth-card due-reveal rounded-[1.5rem] border border-[color:var(--line)] bg-[color:var(--surface)] p-8 text-center shadow-2xl shadow-black/8">
      <DueLogo className="mx-auto h-14 w-14 rounded-2xl" decorative />
      <h2 className="mt-5 text-2xl font-semibold text-[#111111] sm:text-3xl">
        Nothing is protected yet.
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[color:var(--muted)]">
        Give Due something important to remember. Once it is saved, this becomes
        the calm place where your important dates are watched.
      </p>
      <Link
        className="due-tactile mt-6 inline-flex h-12 items-center justify-center rounded-full bg-[color:var(--obsidian)] px-6 text-sm font-semibold text-white shadow-lg shadow-black/15 hover:bg-[color:var(--charcoal)]"
        href="/#check-expiry"
      >
        Protect your first expiry
      </Link>
    </div>
  );
}

function formatSchedule(item: ExpiryItemWithReminder) {
  if (item.reminderSchedule.length === 0) {
    return "No reminders scheduled";
  }

  return item.reminderSchedule.map(formatReminderType).join(", ");
}

function ExpiryCard({ item }: { item: ExpiryItemWithReminder }) {
  const state = urgencyState(item);
  const lastSentLabel =
    item.lastReminderSentAt && item.lastReminderStatus
      ? `${formatReminderType(item.lastReminderStatus)} sent ${formatDate(item.lastReminderSentAt)}`
      : "No reminders sent yet";
  const nextReminderLabel = item.nextReminderDate
    ? formatDate(item.nextReminderDate)
    : "No pending reminder";
  const sourceLabel =
    item.sourceType === "url"
      ? "Saved SSL monitoring"
      : item.sourceType === "text"
        ? "Text capture"
        : `${item.assetType} capture`;
  const urgencyClasses = {
    safe: "border-[color:var(--gold)]/20 bg-[color:var(--surface)]",
    approaching: "border-[color:var(--gold)]/45 bg-[#fff7e8]",
    urgent: "border-[color:var(--gold)]/70 bg-[#fbedd2]",
    expired: "border-[#b89b62]/55 bg-[#efe5d5]",
  }[state];
  const timeClasses = {
    safe: "bg-[color:var(--obsidian)] text-white",
    approaching: "bg-[#2b2519] text-white",
    urgent: "bg-[#201914] text-white",
    expired: "bg-[#efe5d5] text-[color:var(--obsidian)]",
  }[state];

  return (
    <article
      className={`due-depth-card due-reveal rounded-[1.5rem] border p-5 shadow-2xl shadow-black/[0.08] hover:border-[#d5bf9b] hover:shadow-black/[0.12] sm:p-6 ${urgencyClasses}`}
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-[color:var(--accent-strong)]">
            <ShieldCheck aria-hidden="true" className="h-4 w-4" />
            Protected by Due
          </p>
          <h2 className="mt-3 text-2xl font-semibold leading-tight text-[color:var(--obsidian)] sm:text-3xl">
            {item.assetName}
          </h2>
          <p className="mt-2 text-sm font-medium text-[color:var(--muted)]">
            {sourceLabel} · {item.sourceDetails}
          </p>
        </div>
        <div
          className={`rounded-[1.15rem] border border-[color:var(--gold)]/24 px-5 py-4 shadow-xl shadow-black/12 lg:min-w-48 lg:text-right ${timeClasses}`}
        >
          <p className="text-xs font-medium opacity-65">Time remaining</p>
          <p className="mt-1 text-2xl font-semibold leading-none">
            {daysRemainingLabel(item)}
          </p>
        </div>
      </div>

      <div className="mt-7 rounded-[1.25rem] border border-[#e4d3b8] bg-[#f7efe2] p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[color:var(--muted)]">
          Expires
        </p>
        <p className="mt-3 break-words text-4xl font-semibold leading-none tracking-normal text-[color:var(--obsidian)] sm:text-5xl">
          {formatDate(item.expiryDate)}
        </p>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-[color:var(--surface-soft)] px-4 py-3">
          <p className="text-xs font-medium text-[color:var(--muted)]">
            Urgency
          </p>
          <p className="mt-1 text-sm font-semibold text-[#161513]">
            {urgencyLabel(item)}
          </p>
        </div>
        <div className="rounded-2xl bg-[color:var(--surface-soft)] px-4 py-3">
          <p className="text-xs font-medium text-[color:var(--muted)]">
            Next reminder
          </p>
          <p className="mt-1 text-sm font-semibold text-[#161513]">
            {nextReminderLabel}
          </p>
        </div>
        <div className="rounded-2xl bg-[color:var(--surface-soft)] px-4 py-3">
          <p className="text-xs font-medium text-[color:var(--muted)]">
            Status
          </p>
          <p className="mt-1 text-sm font-semibold text-[#161513]">
            {protectionStatus(item)}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-[1fr_0.8fr_0.7fr]">
        <div className="rounded-2xl bg-[color:var(--surface-soft)] px-4 py-3">
          <p className="text-xs font-medium text-[color:var(--muted)]">
            Reminder schedule
          </p>
          <p className="mt-1 text-sm font-semibold text-[#161513]">
            {formatSchedule(item)}
          </p>
        </div>
        <div className="rounded-2xl bg-[color:var(--surface-soft)] px-4 py-3">
          <p className="text-xs font-medium text-[color:var(--muted)]">
            Confidence
          </p>
          <p className="mt-1 text-sm font-semibold text-[#161513]">
            {item.confidence}%
          </p>
        </div>
        <div className="rounded-2xl bg-[color:var(--surface-soft)] px-4 py-3">
          <p className="text-xs font-medium text-[color:var(--muted)]">
            Last reminder
          </p>
          <p className="mt-1 text-sm font-semibold text-[#161513]">
            {lastSentLabel}
          </p>
        </div>
      </div>
    </article>
  );
}

function PlanStatusCard({
  isPro,
  trackedExpiryCount,
  trackedExpiryLimit,
}: {
  isPro: boolean;
  trackedExpiryCount: number;
  trackedExpiryLimit: number | null;
}) {
  if (isPro) {
    return (
      <section className="due-depth-card due-reveal due-delay-1 mt-8 rounded-[1.35rem] border border-[color:var(--gold)]/35 bg-[rgba(255,249,239,0.08)] p-5 shadow-xl shadow-black/14 backdrop-blur">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-[color:var(--gold-soft)]">
              <Crown aria-hidden="true" className="h-4 w-4" />
              Due Pro active
            </p>
            <h2 className="mt-2 text-xl font-semibold text-white">
              Due is taking responsibility.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/62">
              Unlimited tracking, automatic reminders, and saved SSL monitoring
              are available in your Vault.
            </p>
          </div>
          <div className="grid gap-2 text-sm font-semibold text-white/78 sm:text-right">
            <span>Unlimited tracking</span>
            <span>Automatic reminders on</span>
            <span>SSL monitoring saved</span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="due-depth-card due-reveal due-delay-1 mt-8 rounded-[1.35rem] border border-[color:var(--gold)]/30 bg-[color:var(--obsidian-soft)] p-5 shadow-xl shadow-black/12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-[color:var(--gold)]">
            <Crown aria-hidden="true" className="h-4 w-4" />
            Free Vault
          </p>
          <h2 className="mt-2 text-xl font-semibold text-white">
            {trackedExpiryCount} of {trackedExpiryLimit} tracked expiries used.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/62">
            Your Free Vault holds up to {trackedExpiryLimit} tracked expiries.
            Upgrade to Due Pro for unlimited tracking, automatic reminders, and
            saved SSL monitoring.
          </p>
        </div>
        <Link
          className="due-tactile inline-flex h-11 w-fit items-center justify-center gap-2 rounded-full bg-[color:var(--gold)] px-5 text-sm font-semibold text-[color:var(--obsidian)] hover:bg-[color:var(--gold-soft)]"
          href="/pricing"
        >
          Upgrade · {pricingConfig.pro.price} {pricingConfig.pro.interval}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: Promise<{ auth?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const authMessage =
    params?.auth === "invalid"
      ? "That sign-in link is no longer valid. Request a fresh one to continue."
      : params?.auth === "verified"
        ? "You are signed in. Due is ready."
        : null;

  if (!user) {
    return (
      <main className="due-auth-environment due-page-enter grid min-h-screen place-items-center px-5 py-10 sm:px-8 lg:px-12">
        <div className="w-full max-w-md">
          <Link
            className="due-nav-link mb-5 inline-flex items-center gap-2 text-sm font-semibold text-white/62 transition hover:text-white"
            href="/"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to Due
          </Link>
          <section className="due-auth-card due-depth-card rounded-[1.75rem] border border-[color:var(--gold)]/20 bg-[color:var(--surface)] p-6 text-center shadow-2xl shadow-black/28 sm:p-8">
            <div className="flex flex-col items-center">
              <DueLogo
                className="h-20 w-20 rounded-[1.55rem] sm:h-24 sm:w-24"
                decorative
              />
              <p className="mt-6 text-sm font-semibold text-[color:var(--accent-strong)]">
                Due Vault
              </p>
              <h1 className="mt-3 text-3xl font-semibold leading-tight text-[color:var(--obsidian)]">
                Sign in to open your Due Vault.
              </h1>
              <p className="mt-3 max-w-sm text-sm leading-6 text-[color:var(--muted)]">
                Use your email to return to the dates Due is remembering for
                you.
              </p>
            </div>
            {authMessage && (
              <p className="mt-6 rounded-2xl bg-[color:var(--surface-soft)] px-4 py-3 text-sm font-medium text-[color:var(--muted)]">
                {authMessage}
              </p>
            )}
            <div className="mt-7 text-left">
              <EmailSignInForm redirectTo="/dashboard" />
            </div>
            <p className="mx-auto mt-5 max-w-xs text-center text-xs leading-5 text-[color:var(--muted)]">
              No password. Due sends a secure sign-in link when you need it.
            </p>
          </section>
        </div>
      </main>
    );
  }

  const items = await listExpiryItemsWithRemindersForUser(user.id);
  const entitlements = await getEntitlementSummary(user.id);
  const isPro = entitlements.features.unlimitedTracking;

  return (
    <main className="due-vault-environment due-page-enter min-h-screen px-5 py-5 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <header className="due-reveal">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <DueLogoLink
              logoClassName="h-12 w-12 rounded-[1.2rem] sm:h-14 sm:w-14"
              priority
            />
            <div className="flex flex-wrap items-center gap-3">
              <Link
                className="due-nav-link text-sm font-semibold text-white/68 transition hover:text-[color:var(--gold-soft)]"
                href="/dashboard"
              >
                Vault
              </Link>
              {!isPro && (
                <Link
                  className="due-nav-link text-sm font-semibold text-white/68 transition hover:text-[color:var(--gold-soft)]"
                  href="/pricing"
                >
                  Upgrade
                </Link>
              )}
              <SignOutButton />
            </div>
          </div>

          <section className="mt-10 rounded-[2rem] border border-[color:var(--gold)]/20 bg-[rgba(255,249,239,0.08)] p-6 shadow-2xl shadow-black/18 backdrop-blur sm:p-8 lg:p-10">
            <Link
              className="due-nav-link inline-flex items-center gap-2 text-sm font-semibold text-white/58 transition hover:text-white"
              href="/"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              Back to Due
            </Link>
            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <p className="text-sm font-semibold text-[color:var(--gold-soft)]">
                  Due Vault
                </p>
                <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight text-white sm:text-5xl">
                  Your important dates are protected.
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-7 text-white/62">
                  Everything saved to Due lives here: expiry dates, upcoming
                  reminders, and the items Due is watching.
                </p>
              </div>
              <div className="rounded-[1.35rem] border border-white/12 bg-[#11100d]/70 p-4 text-left shadow-xl shadow-black/16 lg:min-w-72">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/42">
                  Signed in
                </p>
                <p className="mt-2 break-all text-sm font-semibold text-white">
                  {user.email}
                </p>
                <div className="mt-3 inline-flex rounded-full border border-[color:var(--gold)]/28 bg-[color:var(--gold)]/12 px-3 py-1 text-sm font-semibold text-[color:var(--gold-soft)]">
                  {isPro ? "Due Pro" : "Free"}
                </div>
              </div>
            </div>
            {authMessage && (
              <p className="mt-6 inline-flex rounded-full border border-[color:var(--gold)]/24 bg-white/8 px-4 py-2 text-sm font-semibold text-[color:var(--gold-soft)]">
                {authMessage}
              </p>
            )}
          </section>
        </header>

        <PlanStatusCard
          isPro={isPro}
          trackedExpiryCount={entitlements.trackedExpiryCount}
          trackedExpiryLimit={entitlements.limits.trackedExpiries}
        />
        <PendingExpirySaver />

        <section className="mt-8 space-y-4">
          {items.length > 0 ? (
            items.map((item) => <ExpiryCard item={item} key={item.id} />)
          ) : (
            <EmptyDashboard />
          )}
        </section>
      </div>
    </main>
  );
}
