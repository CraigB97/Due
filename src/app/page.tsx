import { ArrowRight, CheckCircle2, CalendarClock } from "lucide-react";
import Link from "next/link";
import { PageVisit } from "@/components/analytics/page-visit";
import { DueLogoLink } from "@/components/brand/due-logo";
import { ExpiryExperience } from "@/components/expiry/expiry-experience";
import { LandingHeader } from "@/components/landing/header";
import { siteConfig } from "@/config/site";

const proofItems = ["Protected by Due", "90 day reminder", "98% confidence"];

function DueProtectionCard() {
  return (
    <div className="due-hero-object due-luxury-lift mx-auto w-full min-w-0 max-w-[calc(100vw-2.5rem)] rounded-[2rem] border border-[color:var(--gold)]/34 bg-[#d9c392] p-3 shadow-[0_34px_90px_rgba(0,0,0,0.42)] sm:max-w-xl">
      <div className="relative z-10 rounded-[1.65rem] border border-[#d8c29a] bg-[color:var(--surface)] p-6 text-[color:var(--obsidian)] shadow-[inset_0_1px_0_rgba(255,255,255,0.58)] sm:p-7">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:justify-between sm:gap-6">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--accent-strong)]">
              Protected item
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight sm:text-4xl">
              AWS Certification
            </h2>
          </div>
          <span className="shrink-0 rounded-full border border-[#d6bd82] bg-[#f1e3c4] px-3 py-1.5 text-sm font-semibold text-[color:var(--accent-strong)] shadow-sm shadow-black/[0.03]">
            Due is watching
          </span>
        </div>

        <div className="my-8 h-px bg-[#e4d3b8]" />

        <div>
          <p className="text-sm font-medium text-[color:var(--muted)]">
            Expires
          </p>
          <p className="mt-3 text-7xl font-semibold leading-none tracking-normal sm:text-8xl">
            18
          </p>
          <p className="mt-2 text-2xl font-semibold">February 2027</p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-[color:var(--surface-soft)] px-4 py-3">
            <p className="text-xs font-medium text-[color:var(--muted)]">
              Next reminder
            </p>
            <p className="mt-1 text-sm font-semibold">90 days before</p>
          </div>
          <div className="rounded-2xl bg-[color:var(--surface-soft)] px-4 py-3">
            <p className="text-xs font-medium text-[color:var(--muted)]">
              Confidence
            </p>
            <p className="mt-1 text-sm font-semibold">98%</p>
          </div>
        </div>

        <div className="mt-6 flex min-w-0 items-start gap-3 rounded-2xl bg-[color:var(--obsidian)] px-4 py-3 text-white shadow-lg shadow-black/10 sm:items-center">
          <CalendarClock
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-[color:var(--gold-soft)] sm:mt-0"
          />
          <p className="min-w-0 text-sm font-semibold leading-5">
            When something matters, Due remembers.
          </p>
        </div>
      </div>
    </div>
  );
}

function ProductFlow() {
  const steps = [
    {
      title: "Give Due the source",
      body: "Text, certificates, and public HTTPS URLs can be checked without turning the moment into a task.",
    },
    {
      title: "Due finds the date",
      body: "The important expiry detail rises to the surface, with the context kept close enough to trust.",
    },
    {
      title: "Choose what stays",
      body: "You decide whether Due should remember it, keeping control with you and the burden off your mind.",
    },
    {
      title: "Due reminds you",
      body: "Tracked dates move into your Vault so the next important moment is ready before it becomes urgent.",
    },
  ];

  return (
    <section
      aria-label="How Due works"
      className="due-story-stage due-scroll-depth mx-auto w-full max-w-7xl px-5 pb-10 pt-2 sm:px-8 lg:px-12"
    >
      <div className="due-product-flow grid gap-4 lg:grid-cols-4">
        {steps.map((step, index) => (
          <div
            className={`due-flow-card due-reveal due-delay-${Math.min(index + 1, 3)} rounded-[1.35rem] border border-[#d6bd82]/36 bg-[rgba(17,16,13,0.82)] p-5 text-white shadow-[0_24px_70px_rgba(0,0,0,0.22)] backdrop-blur-sm`}
            key={step.title}
          >
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--gold-soft)]">
              0{index + 1}
            </span>
            <h2 className="mt-4 text-xl font-semibold tracking-normal">
              {step.title}
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/64">{step.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function SiteFooter() {
  const footerLinkClassName =
    "due-nav-link w-fit transition hover:text-[color:var(--gold-soft)]";

  return (
    <footer
      className="due-footer-room w-full pb-12 pt-8 sm:pt-10 lg:pt-12"
      id="due-footer"
    >
      <div className="relative mx-auto max-w-5xl px-5 py-6 sm:px-8 sm:py-8 lg:px-0 lg:py-10">
        <div className="grid gap-10 md:grid-cols-[1.25fr_0.7fr_0.7fr]">
          <div>
            <DueLogoLink
              className="rounded-[1.35rem]"
              logoClassName="h-16 w-16"
            />
            <p className="mt-4 max-w-sm text-sm leading-6 text-[#f7eddf]/88">
              Never miss an expiry. Due keeps important dates close, calm, and
              ready when you need them.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-[color:var(--gold-soft)]">
              Product
            </p>
            <div className="mt-4 grid gap-3 text-sm font-medium text-[#f7eddf]/84">
              <Link className={footerLinkClassName} href="/#check-expiry">
                Check an expiry
              </Link>
              <Link className={footerLinkClassName} href="/pricing">
                Upgrade
              </Link>
              <Link className={footerLinkClassName} href="/dashboard">
                Vault
              </Link>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-[color:var(--gold-soft)]">
              Trust
            </p>
            <div className="mt-4 grid gap-3 text-sm font-medium text-[#f7eddf]/84">
              <Link className={footerLinkClassName} href="/privacy">
                Privacy
              </Link>
              <Link className={footerLinkClassName} href="/terms">
                Terms
              </Link>
              <Link className={footerLinkClassName} href="/contact">
                Contact
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-12 border-t border-[#ead8ad]/22 pt-6 text-sm text-[#f7eddf]/82">
          <p>When something matters, Due remembers.</p>
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <main className="due-continuous-environment due-page-enter min-h-screen overflow-hidden">
      <PageVisit name="landing_page_visit" />
      <LandingHeader />

      <section className="mx-auto grid min-h-[calc(100vh-88px)] w-full min-w-0 max-w-7xl items-center gap-12 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:px-12 lg:pb-24 xl:gap-16">
        <div className="w-full min-w-0 max-w-3xl">
          <p className="due-hero-kicker text-sm font-semibold text-[color:var(--gold-soft)]">
            Due protects important dates
          </p>

          <h1 className="due-hero-title mt-5 max-w-full text-4xl font-semibold leading-[0.98] tracking-normal text-white sm:text-6xl lg:text-7xl">
            {siteConfig.tagline}
          </h1>

          <p className="due-hero-copy mt-7 max-w-full text-lg leading-8 text-white/66 sm:max-w-2xl sm:text-xl">
            Give Due anything that carries an important date. Check it now, and
            when it matters, let Due remember it for you.
          </p>

          <div className="due-hero-cta mt-10 flex w-full max-w-full flex-col gap-4 sm:max-w-2xl sm:flex-row sm:items-center sm:gap-6">
            <a
              className="due-tactile inline-flex h-12 w-full max-w-full min-w-0 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[color:var(--gold)] px-7 text-sm font-semibold text-[color:var(--obsidian)] shadow-lg shadow-black/20 hover:bg-[color:var(--gold-soft)] focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.22)] sm:w-auto sm:min-w-[11.75rem]"
              href="#check-expiry"
            >
              Check an expiry
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
            <p className="min-w-0 max-w-md text-sm leading-6 text-white/58">
              The moment Due has it, you can stop carrying it in your head.
            </p>
          </div>

          <div className="due-hero-proof mt-12 grid max-w-2xl gap-3 sm:grid-cols-3">
            {proofItems.map((item, index) => (
              <div
                className={`due-reveal due-delay-${index + 1} flex items-center gap-2 text-sm text-white/72`}
                key={item}
              >
                <CheckCircle2
                  aria-hidden="true"
                  className="h-4 w-4 text-[color:var(--gold-soft)]"
                />
                {item}
              </div>
            ))}
          </div>
        </div>

        <DueProtectionCard />
      </section>

      <ProductFlow />
      <ExpiryExperience />
      <SiteFooter />
    </main>
  );
}
