import Link from "next/link";
import { DueLogoLink } from "@/components/brand/due-logo";

export function LandingHeader() {
  return (
    <header className="due-reveal mx-auto flex min-h-[4.5rem] w-full max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:min-h-24 sm:px-8 lg:px-12">
      <DueLogoLink
        logoClassName="h-12 w-12 sm:h-16 sm:w-16 lg:h-[4.75rem] lg:w-[4.75rem]"
        priority
      />

      <nav className="flex items-center gap-3 sm:gap-5">
        <Link
          className="due-nav-link text-sm font-semibold text-white/60 transition hover:text-[color:var(--gold-soft)]"
          href="/pricing"
        >
          Upgrade
        </Link>
        <Link
          className="due-nav-link text-sm font-semibold text-white/60 transition hover:text-[color:var(--gold-soft)]"
          href="/dashboard"
        >
          Sign in
        </Link>
      </nav>
    </header>
  );
}
