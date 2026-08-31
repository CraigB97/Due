import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Check, Crown } from "lucide-react";
import { startProCheckoutAction } from "@/app/actions/billing";
import { PageVisit } from "@/components/analytics/page-visit";
import { DueLogoLink } from "@/components/brand/due-logo";
import { pricingConfig } from "@/config/pricing";
import { siteConfig } from "@/config/site";
import { getCurrentUser } from "@/services/auth/session";
import { getEntitlementSummary } from "@/services/entitlements/service";

const freeFeatures = [
  "Check expiries",
  "Review extracted dates",
  "Track up to 3 eligible expiries",
  "Use accountless checks where supported",
];

const proFeatures = [
  "Unlimited tracked expiries",
  "Automatic reminders",
  "Saved expiry history",
  "Saved SSL monitoring",
];

export const metadata: Metadata = {
  title: "Upgrade",
  description:
    "Start with free expiry checks, then let Due Pro remember important dates and send automatic reminders.",
  openGraph: {
    title: "Upgrade to Due Pro",
    description:
      "Start with free expiry checks, then let Due Pro remember important dates and send automatic reminders.",
    url: "/pricing",
  },
};

function PlanCard({
  action,
  cta,
  description,
  disabled = false,
  featured = false,
  features,
  name,
  price,
  priceSuffix,
}: {
  action?: () => Promise<void>;
  cta: string;
  description: string;
  disabled?: boolean;
  featured?: boolean;
  features: string[];
  name: string;
  price: string;
  priceSuffix?: string;
}) {
  const buttonClassName = `due-tactile inline-flex h-12 w-full items-center justify-center rounded-full px-6 text-sm font-semibold focus:outline-none focus:ring-4 disabled:cursor-not-allowed disabled:opacity-70 ${
    featured
      ? "bg-[color:var(--obsidian)] text-white shadow-lg shadow-black/18 hover:bg-[color:var(--charcoal)] focus:ring-[rgba(185,147,74,0.22)]"
      : "border border-[color:var(--line)] bg-[color:var(--surface-soft)] text-[#161513] hover:border-[#d2bf9f] hover:bg-[#f7eddf] focus:ring-[rgba(185,147,74,0.16)]"
  }`;

  return (
    <article
      className={`due-depth-card due-reveal flex h-full min-w-0 flex-col rounded-[1.75rem] border p-6 shadow-xl sm:p-8 lg:min-h-[34rem] ${
        featured
          ? "due-delay-2 border-[color:var(--gold)]/55 bg-[color:var(--surface)] text-[color:var(--obsidian)] shadow-black/12 hover:shadow-2xl hover:shadow-black/14"
          : "due-delay-1 border-[color:var(--line)] bg-[color:var(--surface)] shadow-black/5 hover:border-[#d5bf9b] hover:shadow-2xl hover:shadow-black/8"
      }`}
    >
      <div className="flex min-w-0 items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-2xl font-semibold text-[color:var(--obsidian)]">
            {name}
          </h2>
          <p className="mt-3 text-sm leading-6 text-[color:var(--muted)]">
            {description}
          </p>
        </div>
        {featured && (
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#d6bd82] bg-[#f1e3c4] px-3 py-1.5 text-sm font-semibold text-[color:var(--accent-strong)]">
            <Crown aria-hidden="true" className="h-4 w-4" />
            Pro
          </span>
        )}
      </div>

      <div className="mt-7 border-t border-[color:var(--line)] pt-6">
        <div className="flex items-end gap-2">
          <p className="text-5xl font-semibold leading-none tracking-normal text-[color:var(--obsidian)]">
            {price}
          </p>
          {priceSuffix && (
            <p className="pb-1.5 text-sm font-semibold text-[color:var(--muted)]">
              {priceSuffix}
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 grow space-y-3">
        {features.map((feature) => (
          <div className="flex items-start gap-3" key={feature}>
            <span
              className={`mt-0.5 grid h-5 w-5 place-items-center rounded-full ${
                featured
                  ? "bg-[color:var(--gold)]/18 text-[color:var(--accent-strong)]"
                  : "bg-[color:var(--gold)]/14 text-[color:var(--accent-strong)]"
              }`}
            >
              <Check aria-hidden="true" className="h-3.5 w-3.5" />
            </span>
            <span className="text-sm leading-6 text-[#25231f]">{feature}</span>
          </div>
        ))}
      </div>

      {action ? (
        <form action={action} className="mt-8">
          <button className={buttonClassName} disabled={disabled} type="submit">
            {cta}
          </button>
        </form>
      ) : (
        <Link className={`${buttonClassName} mt-8`} href="/#check-expiry">
          {cta}
        </Link>
      )}
    </article>
  );
}

export default async function PricingPage({
  searchParams,
}: {
  searchParams?: Promise<{
    billing?: string;
    checkout?: string;
  }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const entitlements = user ? await getEntitlementSummary(user.id) : null;
  const isPro = entitlements?.features.unlimitedTracking ?? false;
  const showCheckoutSuccess = params?.checkout === "success";
  const showCheckoutCancelled = params?.checkout === "cancelled";
  const showBillingConfiguration = params?.billing === "configuration";
  const showBillingFailure = params?.billing === "failed";

  return (
    <main className="due-page-enter min-h-screen overflow-hidden px-5 py-8 sm:px-8 lg:px-12">
      <PageVisit name="pricing_viewed" />
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between gap-4">
          <DueLogoLink logoClassName="h-12 w-12 sm:h-14 sm:w-14" />
          <Link
            className="due-nav-link inline-flex items-center gap-2 text-sm font-semibold text-white/58 transition hover:text-white"
            href="/"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to Due
          </Link>
        </div>

        <section className="due-reveal py-16 sm:py-20">
          <p className="text-sm font-semibold text-[color:var(--gold-soft)]">
            {siteConfig.name}
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight text-white sm:text-6xl">
            Check for free. Let Due take responsibility with Pro.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/60 sm:text-lg">
            Free is for discovering what Due can understand. Pro is for handing
            important dates over and knowing Due will remember them.
          </p>

          {(showCheckoutSuccess ||
            showCheckoutCancelled ||
            showBillingConfiguration ||
            showBillingFailure) && (
            <div className="due-reveal mt-8 rounded-[1.25rem] border border-white/12 bg-white/[0.07] p-4 shadow-lg shadow-black/12">
              <p className="text-sm font-semibold text-white">
                {showCheckoutSuccess
                  ? isPro
                    ? "Welcome to Due Pro."
                    : "Stripe is confirming your subscription."
                  : showCheckoutCancelled
                    ? "Checkout was cancelled."
                    : showBillingConfiguration
                      ? "Due Pro upgrades are not available in this beta yet."
                      : "Due could not open the upgrade flow right now."}
              </p>
              <p className="mt-2 text-sm leading-6 text-white/58">
                {showCheckoutSuccess
                  ? isPro
                    ? "Unlimited tracking, automatic reminders, and saved SSL monitoring are unlocked."
                    : "Due Pro unlocks after Due receives Stripe's verified webhook."
                  : showCheckoutCancelled
                    ? "Your Free plan is unchanged."
                    : "You can keep checking expiries on Free while payment setup is deferred."}
              </p>
            </div>
          )}

          <div className="mt-12 grid items-stretch gap-5 lg:grid-cols-2">
            <PlanCard
              cta="Start checking"
              description="For someone who wants Due to help check important dates."
              features={freeFeatures}
              name={pricingConfig.free.label}
              price={pricingConfig.free.price}
            />
            <PlanCard
              action={startProCheckoutAction}
              cta={isPro ? "Due Pro is active" : "Upgrade to Pro"}
              description="For someone who wants Due to remember and actively remind them."
              disabled={isPro}
              featured
              features={proFeatures}
              name={pricingConfig.pro.label}
              price={pricingConfig.pro.price}
              priceSuffix={pricingConfig.pro.interval}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
