"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  CalendarClock,
  CalendarPlus,
  Check,
  CheckCircle2,
  FileUp,
  Link2,
  RotateCcw,
  Send,
  ShieldCheck,
  TextCursorInput,
} from "lucide-react";
import { DueLogo } from "@/components/brand/due-logo";

const proofItems = ["Protected by Due", "90 day reminder", "98% confidence"];

const processSteps = [
  {
    title: "Give Due the source",
    body: "Text, certificate, or public HTTPS URL.",
  },
  {
    title: "Due finds the date",
    body: "The expiry rises to the surface.",
  },
  {
    title: "Choose what stays",
    body: "Keep only what matters.",
  },
  {
    title: "Due reminds you",
    body: "The next important moment is ready before you need it.",
  },
];

const dueEase = [0.19, 1, 0.22, 1] as const;
const dueEaseSoft = [0.2, 0.8, 0.2, 1] as const;

const softTransition = {
  duration: 0.76,
  ease: dueEase,
};

export function LandingHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -64]);
  const contentOpacity = useTransform(
    scrollYProgress,
    [0, 0.68, 1],
    [1, 0.9, 0.38],
  );

  return (
    <section
      className="due-hero-stage mx-auto flex min-h-[calc(100vh-88px)] w-full max-w-7xl items-center justify-center px-5 pb-24 pt-16 text-center sm:px-8 lg:px-12"
      ref={sectionRef}
    >
      <motion.div
        className="relative z-10 mx-auto w-full min-w-0 max-w-[calc(100vw-2.5rem)] sm:max-w-4xl"
        style={
          shouldReduceMotion
            ? undefined
            : { y: contentY, opacity: contentOpacity }
        }
      >
        <p className="due-hero-kicker text-sm font-semibold text-[color:var(--gold-soft)]">
          Due protects important dates
        </p>

        <h1 className="due-hero-title mx-auto mt-6 max-w-[19rem] text-5xl font-semibold leading-[0.95] tracking-normal text-white sm:max-w-none sm:text-7xl lg:text-8xl">
          <span className="block sm:inline">Never miss</span>{" "}
          <span className="block sm:inline">an expiry.</span>
        </h1>

        <p className="due-hero-copy mx-auto mt-8 max-w-[20rem] text-lg leading-8 text-white/66 sm:max-w-2xl sm:text-xl">
          Give Due anything that carries an important date. Check it now, and
          when it matters, let Due remember it for you.
        </p>

        <div className="due-hero-cta mx-auto mt-11 flex w-full max-w-[20rem] flex-col items-center justify-center gap-4 sm:max-w-none sm:flex-row sm:gap-6">
          <a
            className="due-tactile inline-flex h-12 w-full max-w-xs items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[color:var(--gold)] px-7 text-sm font-semibold text-[color:var(--obsidian)] shadow-lg shadow-black/20 hover:bg-[color:var(--gold-soft)] focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.22)] sm:w-auto sm:min-w-[11.75rem]"
            href="#check-expiry"
          >
            Check an expiry
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </a>
          <p className="max-w-[19rem] text-sm leading-6 text-white/54 sm:max-w-sm sm:text-left">
            The moment Due has it, you can stop carrying it in your head.
          </p>
        </div>

        <div className="due-hero-proof mx-auto mt-12 grid max-w-[20rem] gap-3 sm:max-w-2xl sm:grid-cols-3">
          {proofItems.map((item) => (
            <div
              className="flex items-center justify-center gap-2 text-sm text-white/72 sm:justify-start"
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
      </motion.div>
    </section>
  );
}

export function ProtectedItemShowcase() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      aria-label="Protected item showcase"
      className="due-product-reveal mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pb-20 pt-4 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:px-12 lg:pb-28"
    >
      <motion.div
        className="due-reveal max-w-xl text-white"
        initial={false}
        transition={softTransition}
        viewport={{ once: true, amount: 0.48 }}
        whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      >
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[color:var(--gold-soft)]">
          Product reveal
        </p>
        <h2 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
          This is where the worry becomes something Due holds.
        </h2>
        <p className="mt-6 text-base leading-7 text-white/62 sm:text-lg">
          A checked date becomes a protected item: the expiry is clear, the
          confidence is visible, and the next reminder is already understood.
        </p>
      </motion.div>

      <motion.div
        className="due-showcase-object due-reveal relative mx-auto w-full min-w-0 max-w-4xl rounded-[2.25rem] border border-[color:var(--gold)]/42 bg-[#d9c392] p-3 shadow-[0_46px_140px_rgba(0,0,0,0.5)]"
        initial={false}
        transition={{ ...softTransition, duration: 0.9 }}
        viewport={{ once: true, amount: 0.42 }}
        whileHover={
          shouldReduceMotion
            ? undefined
            : {
                y: -7,
                rotateX: 0.9,
                rotateY: -1,
                transition: { duration: 0.28, ease: dueEaseSoft },
              }
        }
        whileInView={
          shouldReduceMotion
            ? undefined
            : { opacity: 1, y: 0, rotateX: 0, scale: 1 }
        }
      >
        <div className="due-protected-object relative z-10 rounded-[1.8rem] border border-[#d8c29a] bg-[color:var(--surface)] p-6 text-[color:var(--obsidian)] shadow-[inset_0_1px_0_rgba(255,255,255,0.58)] sm:p-8 lg:p-10">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--accent-strong)]">
                Protected item
              </p>
              <h3 className="mt-3 text-3xl font-semibold leading-tight sm:text-5xl">
                AWS Certification
              </h3>
            </div>
            <motion.span
              className="shrink-0 rounded-full border border-[#d6bd82] bg-[#f1e3c4] px-3 py-1.5 text-sm font-semibold text-[color:var(--accent-strong)] shadow-sm shadow-black/[0.03]"
              initial={false}
              transition={{ ...softTransition, delay: 0.22 }}
              viewport={{ once: true }}
              whileInView={
                shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
              }
            >
              Due is watching
            </motion.span>
          </div>

          <div className="my-8 h-px bg-[#e4d3b8]" />

          <div className="grid gap-8 lg:grid-cols-[0.85fr_1fr] lg:items-end">
            <motion.div
              className="due-expiry-spotlight rounded-[1.35rem] p-4 sm:p-5"
              initial={false}
              transition={{ ...softTransition, delay: 0.12 }}
              viewport={{ once: true }}
              whileInView={
                shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
              }
            >
              <p className="text-sm font-medium text-[color:var(--muted)]">
                Expires
              </p>
              <p className="mt-3 text-8xl font-semibold leading-none tracking-normal sm:text-9xl">
                18
              </p>
              <p className="mt-2 text-3xl font-semibold">February 2027</p>
            </motion.div>

            <motion.div
              className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1"
              initial={false}
              transition={{ ...softTransition, delay: 0.24 }}
              viewport={{ once: true }}
              whileInView={
                shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
              }
            >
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
            </motion.div>
          </div>

          <div className="mt-7 flex min-w-0 items-start gap-3 rounded-2xl bg-[color:var(--obsidian)] px-4 py-3 text-white shadow-lg shadow-black/10 sm:items-center">
            <CalendarClock
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-[color:var(--gold-soft)] sm:mt-0"
            />
            <p className="min-w-0 text-sm font-semibold leading-5">
              When something matters, Due remembers.
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export function ProductProcess() {
  const shouldReduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 68%", "end 48%"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (shouldReduceMotion) return;
    const nextStep = Math.min(
      processSteps.length - 1,
      Math.max(0, Math.floor(latest * processSteps.length)),
    );
    setActiveStep(nextStep);
  });

  return (
    <section
      aria-label="How Due works"
      className="due-product-story mx-auto w-full max-w-7xl px-5 pb-0 pt-0 sm:px-8 lg:min-h-[86vh] lg:px-12"
      ref={sectionRef}
    >
      <motion.div
        className="due-reveal grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:items-center"
        initial={false}
        transition={softTransition}
        viewport={{ once: true, amount: 0.35 }}
        whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      >
        <div className="due-story-copy lg:sticky lg:top-10">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[color:var(--gold-soft)]">
            How Due works
          </p>
          <h2 className="mt-4 max-w-xl text-4xl font-semibold leading-tight text-white sm:text-5xl">
            From source to reminder.
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-white/62">
            Due keeps the handoff short: show it the source, review what it
            found, then choose whether it should remember.
          </p>

          <ol className="mt-8 grid gap-3">
            {processSteps.map((step, index) => {
              const isActive = activeStep === index;

              return (
                <motion.li
                  aria-current={isActive ? "step" : undefined}
                  className={`due-story-step group rounded-[1.1rem] border px-4 py-3 outline-none ${
                    isActive
                      ? "due-story-step--active border-[#ead8ad]/38 bg-white/[0.08]"
                      : "border-white/10 bg-white/[0.025]"
                  }`}
                  key={step.title}
                  onClick={() => setActiveStep(index)}
                  onFocus={() => setActiveStep(index)}
                  onMouseEnter={() => setActiveStep(index)}
                  tabIndex={0}
                  whileHover={
                    shouldReduceMotion
                      ? undefined
                      : {
                          y: -2,
                          transition: { duration: 0.22, ease: dueEaseSoft },
                        }
                  }
                >
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-px w-7 shrink-0 bg-[color:var(--gold-soft)]/34 transition group-hover:bg-[color:var(--gold-soft)]/70"
                    />
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-5 text-white/55 transition group-hover:text-white/74">
                        {step.body}
                      </p>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>

        <motion.div className="due-story-visual lg:sticky lg:top-16">
          <div className="due-story-device" aria-live="polite">
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="due-story-state"
                exit={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: -6, scale: 0.997 }
                }
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 8, scale: 0.997 }
                }
                key={activeStep}
                transition={{ duration: 0.28, ease: dueEase }}
              >
                <ProcessVisual step={activeStep} />
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

const sourceModes = [
  { label: "Upload", icon: FileUp },
  { label: "URL", icon: Link2 },
  { label: "Text", icon: TextCursorInput },
];

function ProcessVisual({ step }: { step: number }) {
  if (step === 0) {
    return (
      <div className="due-story-panel due-story-panel--showcase due-story-panel--source">
        <div className="flex flex-col gap-6 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-medium text-[color:var(--gold-soft)]">
              Check an expiry
            </p>
            <h3 className="mt-2 text-2xl font-semibold tracking-normal text-white">
              Give Due something that expires.
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/58">
              Paste a sentence, policy note, certificate detail, or renewal
              reminder.
            </p>
          </div>

          <div
            aria-label="Choose source type"
            className="due-source-switch grid grid-cols-3 gap-1 rounded-2xl border border-white/10 bg-white/[0.045] p-1 sm:rounded-full sm:gap-2"
          >
            {sourceModes.map((item) => {
              const Icon = item.icon;
              const isActive = item.label === "Text";

              return (
                <span
                  className={`due-source-tab inline-flex h-10 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold ${
                    isActive
                      ? "bg-[color:var(--surface)] text-[color:var(--accent-strong)] shadow-sm shadow-black/20"
                      : "text-white/54"
                  }`}
                  key={item.label}
                >
                  <Icon aria-hidden="true" className="h-4 w-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </span>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <p className="text-sm font-semibold text-white">Text</p>
          <div className="due-story-input-preview mt-3 min-h-44 rounded-2xl border border-[#ead8ad]/16 bg-[#efe5d5]/12 px-4 py-4 text-base leading-7 text-[color:var(--surface)] shadow-[inset_0_1px_0_rgba(255,249,239,0.05)]">
            My AWS certification expires on 18 February 2027
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            className="due-tactile inline-flex h-12 w-full min-w-[12.5rem] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[color:var(--gold)] px-6 text-sm font-semibold text-[color:var(--obsidian)] shadow-lg shadow-black/25 hover:bg-[color:var(--gold-soft)] sm:w-auto"
            type="button"
          >
            Understand expiry
            <Send aria-hidden="true" className="h-4 w-4" />
          </button>
          <p className="text-sm leading-6 text-white/54">
            No account required to check. You choose what Due remembers.
          </p>
        </div>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div className="due-story-panel due-story-panel--showcase due-story-panel--processing">
        <div className="flex items-start gap-4">
          <DueLogo className="h-12 w-12 rounded-2xl" decorative />
          <div>
            <p className="text-sm font-medium text-[color:var(--gold-soft)]">
              Due is checking this
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-white">
              Understanding your expiry
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/58">
              Due is reading the source, separating signal from noise, and
              preparing the expiry information for review.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-3">
          {[
            "Reading your source",
            "Finding important dates",
            "Identifying expiry information",
          ].map((item, index) => (
            <div
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.055] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,249,239,0.04)]"
              key={item}
            >
              <span
                className={`grid h-7 w-7 place-items-center rounded-full ${
                  index === 2
                    ? "bg-[color:var(--gold)] text-[color:var(--obsidian)]"
                    : "bg-[color:var(--gold)]/12 text-[color:var(--gold-soft)]"
                }`}
              >
                <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
              </span>
              <span className="text-sm font-medium text-white">{item}</span>
            </div>
          ))}
        </div>
        <div className="mt-7 h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-2/3 rounded-full bg-[color:var(--gold)] motion-safe:animate-[due-progress_1.4s_ease-in-out_infinite]" />
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="due-story-panel due-story-panel--showcase due-story-panel--result">
        <div className="rounded-[1.25rem] border border-[#ead8ad]/16 bg-[#11100d] p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-medium text-[color:var(--gold-soft)]">
                Extraction ready
              </p>
              <h3 className="mt-2 text-3xl font-semibold leading-tight text-white">
                AWS Certification
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/58">
                Due found a certification expiry in the text you provided.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[color:var(--gold)]/30 bg-[color:var(--gold)]/12 px-4 py-2 text-sm font-semibold text-[color:var(--gold-soft)]">
              <Check aria-hidden="true" className="h-4 w-4" />
              98% confidence
            </span>
          </div>
        </div>

        <div className="due-result-expiry mt-4 rounded-[1.25rem] border border-[#d9c6a5] bg-[#f7efe2] p-5">
          <div className="flex items-center gap-3 text-sm font-semibold text-[color:var(--muted)]">
            <CalendarClock
              aria-hidden="true"
              className="h-4 w-4 text-[color:var(--accent)]"
            />
            Expires
          </div>
          <p className="mt-3 text-5xl font-semibold leading-none text-[color:var(--obsidian)] sm:text-6xl">
            18 February 2027
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-[color:var(--surface)] px-3 py-1.5 text-sm font-semibold text-[color:var(--accent-strong)]">
            <Check aria-hidden="true" className="h-4 w-4" />
            Ready for Due to remember
          </p>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {[
            ["Type", "Certification"],
            ["Source", "User text input"],
            ["Suggested reminder", "90 days before"],
          ].map(([label, value]) => (
            <div
              className="rounded-2xl border border-[#ead8ad]/14 bg-[#efe5d5]/12 px-4 py-3"
              key={label}
            >
              <span className="text-xs font-medium text-white/52">{label}</span>
              <span className="mt-1 block text-sm font-semibold text-white">
                {value}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_0.82fr_auto]">
          <button
            className="due-tactile inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[color:var(--gold)] px-4 text-sm font-semibold text-[color:var(--obsidian)] shadow-lg shadow-black/25 hover:bg-[color:var(--gold-soft)]"
            type="button"
          >
            <Check aria-hidden="true" className="h-4 w-4" />
            Let Due remember this
          </button>
          <button
            className="due-tactile inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/12 bg-white/[0.06] px-4 text-sm font-semibold text-white/76 hover:border-[#ead8ad]/36 hover:text-white"
            type="button"
          >
            <CalendarPlus aria-hidden="true" className="h-4 w-4" />
            Add to Calendar
          </button>
          <button
            className="due-tactile hidden h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold text-white/52 hover:text-white sm:inline-flex"
            type="button"
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4" />
            Check another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="due-story-panel due-story-panel--showcase due-story-panel--protected">
      <article className="rounded-[1.35rem] border border-[#ead8ad]/18 bg-[#fff9ef] p-5 text-[color:var(--obsidian)] shadow-2xl shadow-black/20 sm:p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-[color:var(--accent-strong)]">
              <ShieldCheck aria-hidden="true" className="h-4 w-4" />
              Protected by Due
            </p>
            <h3 className="mt-3 text-2xl font-semibold leading-tight sm:text-3xl">
              AWS Certification
            </h3>
            <p className="mt-2 text-sm font-medium leading-6 text-[color:var(--muted)]">
              Certification · User text input
            </p>
          </div>
          <div className="rounded-[1.15rem] border border-[color:var(--gold)]/24 bg-[color:var(--obsidian)] px-5 py-4 text-white shadow-xl shadow-black/12 lg:min-w-44 lg:text-right">
            <p className="text-xs font-medium opacity-65">Status</p>
            <p className="mt-1 text-2xl font-semibold leading-none">Healthy</p>
          </div>
        </div>

        <div className="mt-7 rounded-[1.25rem] border border-[#e4d3b8] bg-[#f7efe2] p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[color:var(--muted)]">
                Expires
              </p>
              <p className="mt-3 text-4xl font-semibold leading-none tracking-normal sm:text-5xl">
                18 February 2027
              </p>
            </div>
            <span className="inline-flex w-fit rounded-full border border-[color:var(--gold)]/24 bg-[color:var(--gold)]/12 px-3 py-1.5 text-sm font-semibold text-[color:var(--accent-strong)]">
              Upcoming
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {[
            ["Next reminder", "20 November 2026"],
            ["Source", "Text capture"],
            ["Confidence", "98%"],
          ].map(([label, value]) => (
            <div
              className="rounded-2xl bg-[color:var(--surface-soft)] px-4 py-3"
              key={label}
            >
              <p className="text-xs font-medium text-[color:var(--muted)]">
                {label}
              </p>
              <p className="mt-1 text-sm font-semibold leading-6 text-[#161513]">
                {value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-2 border-t border-[#e4d3b8] pt-4 text-sm leading-6 text-[color:var(--muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            Reminder schedule:{" "}
            <span className="font-semibold text-[#161513]">90 days before</span>
          </p>
          <p>
            <span className="font-semibold text-[#161513]">
              Due has this now.
            </span>{" "}
            · No reminders sent
          </p>
        </div>
      </article>
    </div>
  );
}
