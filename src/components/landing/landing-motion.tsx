"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowRight, CalendarClock, CheckCircle2 } from "lucide-react";
import { siteConfig } from "@/config/site";

const proofItems = ["Protected by Due", "90 day reminder", "98% confidence"];

const processSteps = [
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

const enter = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0 },
};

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
        animate="visible"
        className="relative z-10 mx-auto max-w-4xl"
        initial={shouldReduceMotion ? false : "hidden"}
        style={
          shouldReduceMotion
            ? undefined
            : { y: contentY, opacity: contentOpacity }
        }
        transition={{
          staggerChildren: shouldReduceMotion ? 0 : 0.09,
          delayChildren: shouldReduceMotion ? 0 : 0.08,
        }}
        variants={{ hidden: {}, visible: {} }}
      >
        <motion.p
          className="text-sm font-semibold text-[color:var(--gold-soft)]"
          variants={enter}
          transition={softTransition}
        >
          Due protects important dates
        </motion.p>

        <motion.h1
          className="mt-6 text-5xl font-semibold leading-[0.95] tracking-normal text-white sm:text-7xl lg:text-8xl"
          variants={enter}
          transition={softTransition}
        >
          {siteConfig.tagline}
        </motion.h1>

        <motion.p
          className="mx-auto mt-8 max-w-2xl text-lg leading-8 text-white/66 sm:text-xl"
          variants={enter}
          transition={softTransition}
        >
          Give Due anything that carries an important date. Check it now, and
          when it matters, let Due remember it for you.
        </motion.p>

        <motion.div
          className="mt-11 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6"
          variants={enter}
          transition={softTransition}
        >
          <a
            className="due-tactile inline-flex h-12 w-full max-w-xs items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[color:var(--gold)] px-7 text-sm font-semibold text-[color:var(--obsidian)] shadow-lg shadow-black/20 hover:bg-[color:var(--gold-soft)] focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.22)] sm:w-auto sm:min-w-[11.75rem]"
            href="#check-expiry"
          >
            Check an expiry
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </a>
          <p className="max-w-sm text-sm leading-6 text-white/54 sm:text-left">
            The moment Due has it, you can stop carrying it in your head.
          </p>
        </motion.div>

        <motion.div
          className="mx-auto mt-12 grid max-w-2xl gap-3 sm:grid-cols-3"
          variants={enter}
          transition={softTransition}
        >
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
        </motion.div>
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
        className="max-w-xl text-[color:var(--obsidian)]"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
        transition={softTransition}
        viewport={{ once: true, amount: 0.48 }}
        whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      >
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-[#765923]">
          Product reveal
        </p>
        <h2 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
          This is where the worry becomes something Due holds.
        </h2>
        <p className="mt-6 text-base leading-7 text-[color:var(--obsidian)]/64 sm:text-lg">
          A checked date becomes a protected item: the expiry is clear, the
          confidence is visible, and the next reminder is already understood.
        </p>
      </motion.div>

      <motion.div
        className="due-showcase-object relative mx-auto w-full min-w-0 max-w-4xl rounded-[2.25rem] border border-[color:var(--gold)]/42 bg-[#d9c392] p-3 shadow-[0_46px_140px_rgba(0,0,0,0.5)]"
        initial={
          shouldReduceMotion
            ? false
            : { opacity: 0, y: 44, rotateX: 4, scale: 0.97 }
        }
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
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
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
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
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
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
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

  return (
    <section
      aria-label="How Due works"
      className="due-story-stage mx-auto w-full max-w-7xl px-5 pb-8 pt-0 sm:px-8 lg:px-12"
    >
      <motion.div
        className="due-process-shell rounded-[1.45rem] border border-[#d6bd82]/22 bg-[rgba(17,16,13,0.7)] p-4 text-white shadow-[0_22px_70px_rgba(0,0,0,0.22)] backdrop-blur-sm sm:p-5"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
        transition={softTransition}
        viewport={{ once: true, amount: 0.35 }}
        whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      >
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[color:var(--gold-soft)]">
              How Due works
            </p>
            <h2 className="mt-2 max-w-2xl text-2xl font-semibold sm:text-3xl">
              A quiet handoff from source to reminder.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-white/58">
            Each step keeps the user in control while moving the responsibility
            out of their head.
          </p>
        </div>

        <ol className="due-process-track grid gap-2 lg:grid-cols-4">
          {processSteps.map((step, index) => (
            <motion.li
              className="due-process-stage group rounded-[1.05rem] border border-white/10 bg-white/[0.04] px-4 py-3 outline-none"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              key={step.title}
              tabIndex={0}
              transition={{
                ...softTransition,
                delay: shouldReduceMotion ? 0 : index * 0.06,
              }}
              viewport={{ once: true, amount: 0.55 }}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : {
                      y: -4,
                      transition: { duration: 0.24, ease: dueEaseSoft },
                    }
              }
              whileInView={
                shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
              }
            >
              <div className="flex items-start gap-3">
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-5 text-white/56 transition-colors duration-200 group-hover:text-white/72 group-focus-visible:text-white/72">
                    {step.body}
                  </p>
                </div>
                {index < processSteps.length - 1 && (
                  <ArrowRight
                    aria-hidden="true"
                    className="due-process-arrow ml-auto hidden h-4 w-4 shrink-0 text-[color:var(--gold-soft)]/52 lg:block"
                  />
                )}
              </div>
            </motion.li>
          ))}
        </ol>
      </motion.div>
    </section>
  );
}
