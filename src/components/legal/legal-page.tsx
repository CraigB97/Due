import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function LegalPage({
  children,
  eyebrow,
  title,
}: {
  children: React.ReactNode;
  eyebrow: string;
  title: string;
}) {
  return (
    <main className="due-page-enter min-h-screen px-5 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-3xl">
        <Link
          className="due-nav-link inline-flex items-center gap-2 text-sm font-semibold text-white/58 transition hover:text-white"
          href="/"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to Due
        </Link>
        <section className="due-depth-card due-reveal mt-12 rounded-[1.75rem] border border-[color:var(--line)] bg-[color:var(--surface)] p-6 shadow-2xl shadow-black/10 sm:p-8">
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
      </div>
    </main>
  );
}
