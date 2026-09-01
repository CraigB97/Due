import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { DueEnvironment } from "@/components/brand/due-environment";
import { DueLogoLink } from "@/components/brand/due-logo";

export function LegalPage({
  children,
  eyebrow,
  title,
}: {
  children: React.ReactNode;
  eyebrow: string;
  title: string;
}) {
  const footerLinks = [
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <DueEnvironment
      className="due-page-enter min-h-screen px-5 py-8 sm:px-8 lg:px-12"
      variant="quiet"
    >
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between gap-4">
          <DueLogoLink logoClassName="h-12 w-12 rounded-[1.2rem] sm:h-14 sm:w-14" />
          <Link
            className="due-nav-link inline-flex items-center gap-2 text-sm font-semibold text-white/62 transition hover:text-white"
            href="/"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to Due
          </Link>
        </div>
        <section className="due-depth-card due-reveal mt-12 rounded-[1.75rem] border border-[color:var(--line)] bg-[color:var(--surface)] p-6 shadow-2xl shadow-black/18 sm:p-8 lg:p-10">
          <p className="text-sm font-semibold text-[color:var(--accent-strong)]">
            {eyebrow}
          </p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight text-[color:var(--obsidian)] sm:text-5xl">
            {title}
          </h1>
          <div className="mt-8 space-y-6 text-sm leading-7 text-[color:var(--muted)]">
            {children}
          </div>
        </section>
        <div className="mt-8 flex flex-col gap-4 border-t border-[#ead8ad]/18 pt-6 text-sm text-white/64 sm:flex-row sm:items-center sm:justify-between">
          <p>When something matters, Due remembers.</p>
          <nav className="flex flex-wrap gap-x-5 gap-y-3">
            {footerLinks.map((link) => (
              <Link
                className="due-nav-link transition hover:text-[color:var(--gold-soft)]"
                href={link.href}
                key={link.href}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </DueEnvironment>
  );
}
