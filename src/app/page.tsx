import Link from "next/link";
import { PageVisit } from "@/components/analytics/page-visit";
import { DueEnvironment } from "@/components/brand/due-environment";
import { DueLogoLink } from "@/components/brand/due-logo";
import { ExpiryExperience } from "@/components/expiry/expiry-experience";
import { LandingHeader } from "@/components/landing/header";
import {
  LandingHero,
  ProductProcess,
  ProtectedItemShowcase,
} from "@/components/landing/landing-motion";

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
    <DueEnvironment
      className="due-page-enter min-h-screen overflow-hidden"
      variant="home"
    >
      <PageVisit name="landing_page_visit" />
      <LandingHeader />
      <LandingHero />
      <ProtectedItemShowcase />
      <ProductProcess />
      <ExpiryExperience />
      <SiteFooter />
    </DueEnvironment>
  );
}
