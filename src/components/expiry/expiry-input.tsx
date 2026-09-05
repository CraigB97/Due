"use client";

import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FileUp, Link2, Send, TextCursorInput } from "lucide-react";
import type { ExpiryInputMode } from "./types";

type ExpiryInputProps = {
  onSubmit: (formData: FormData) => void;
};

const dueEaseSoft = [0.2, 0.8, 0.2, 1] as const;

const modes: Array<{
  value: ExpiryInputMode;
  label: string;
  icon: typeof FileUp;
}> = [
  { value: "upload", label: "Upload", icon: FileUp },
  { value: "url", label: "URL", icon: Link2 },
  { value: "text", label: "Text", icon: TextCursorInput },
];

function isValidUrl(value: string) {
  const hasScheme = /^[a-z][a-z\d+.-]*:\/\//i.test(value);

  if (hasScheme && !value.toLowerCase().startsWith("https://")) {
    return false;
  }

  const normalized = value.toLowerCase().startsWith("https://")
    ? value
    : `https://${value}`;

  try {
    const url = new URL(normalized);
    return (
      url.protocol === "https:" &&
      url.hostname.includes(".") &&
      url.hostname.length > 3 &&
      !url.hostname.includes("_")
    );
  } catch {
    return false;
  }
}

export function ExpiryInput({ onSubmit }: ExpiryInputProps) {
  const [mode, setMode] = useState<ExpiryInputMode>("text");
  const [url, setUrl] = useState("");
  const [text, setText] = useState(
    "My AWS certification expires on 18 February 2027",
  );
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const shouldReduceMotion = useReducedMotion();

  const modeDescription = useMemo(() => {
    if (mode === "upload") {
      return "Add a certificate file Due can read today. PDF and image support is shaped for a later release.";
    }

    if (mode === "url") {
      return "Paste a public HTTPS domain and Due will check when its certificate expires.";
    }

    return "Paste a sentence, policy note, certificate detail, or renewal reminder.";
  }, [mode]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    setError("");
    setFile(event.target.files?.[0] ?? null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formData = new FormData();
    formData.set("mode", mode);

    if (mode === "upload") {
      if (!file) {
        setError("Choose a certificate file for Due to check.");
        return;
      }

      formData.set("file", file);
      onSubmit(formData);
      return;
    }

    if (mode === "url") {
      const trimmedUrl = url.trim();

      if (!trimmedUrl) {
        setError("Add a URL so Due knows where to look.");
        return;
      }

      if (!isValidUrl(trimmedUrl)) {
        setError(
          "That URL does not look quite right. Try a public HTTPS domain like example.com.",
        );
        return;
      }

      formData.set("url", trimmedUrl);
      onSubmit(formData);
      return;
    }

    const trimmedText = text.trim();

    if (!trimmedText) {
      setError("Add a little expiry text for Due to understand.");
      return;
    }

    formData.set("text", trimmedText);
    onSubmit(formData);
  }

  return (
    <form
      className="due-capture-card due-depth-card due-reveal rounded-[1.5rem] border border-[#ead8ad]/22 bg-[#11100d] p-5 text-white shadow-[0_34px_100px_rgba(0,0,0,0.32)] sm:p-7"
      onSubmit={handleSubmit}
    >
      <div className="flex flex-col gap-6 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-[color:var(--gold-soft)]">
            Check an expiry
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-normal text-white">
            Give Due something that expires.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/58">
            {modeDescription}
          </p>
        </div>

        <div
          aria-label="Choose source type"
          className="due-source-switch grid grid-cols-3 gap-1 rounded-2xl border border-white/10 bg-white/[0.045] p-1 sm:rounded-full sm:gap-2"
        >
          {modes.map((item) => {
            const Icon = item.icon;
            const isActive = mode === item.value;

            return (
              <button
                aria-label={item.label}
                aria-pressed={isActive}
                className={`due-source-tab due-tactile inline-flex h-10 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.16)] ${
                  isActive
                    ? "bg-[color:var(--surface)] text-[color:var(--accent-strong)] shadow-sm shadow-black/20"
                    : "text-white/54 hover:bg-white/[0.06] hover:text-white"
                }`}
                key={item.value}
                onClick={() => {
                  setMode(item.value);
                  setError("");
                }}
                title={item.label}
                type="button"
              >
                <Icon aria-hidden="true" className="h-4 w-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence initial={false} mode="wait">
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          className="due-mode-panel mt-6"
          exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
          key={mode}
          transition={{ duration: 0.22, ease: dueEaseSoft }}
        >
          {mode === "upload" && (
            <label className="due-depth-card group flex min-h-60 cursor-pointer flex-col items-center justify-center rounded-[1.25rem] border border-dashed border-[#ead8ad]/24 bg-[#efe5d5]/10 px-5 py-8 text-center transition duration-200 hover:border-[color:var(--gold)]/58 hover:bg-[#efe5d5]/14 hover:shadow-lg hover:shadow-black/20">
              <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[#ead8ad]/18 bg-[#ead8ad]/10 text-[color:var(--gold-soft)] shadow-sm shadow-black/20 transition group-hover:scale-105">
                <FileUp aria-hidden="true" className="h-7 w-7" />
              </span>
              <span className="mt-4 text-base font-semibold text-white">
                {file?.name || "Choose a certificate file"}
              </span>
              <span className="mt-2 max-w-md text-sm leading-6 text-white/56">
                Certificates can be checked today. PDF and image understanding
                will arrive in a later phase.
              </span>
              <input
                accept=".pdf,image/*,.crt,.cer,.pem"
                className="sr-only"
                onChange={handleFileChange}
                type="file"
              />
            </label>
          )}

          {mode === "url" && (
            <label className="block">
              <span className="text-sm font-semibold text-white">URL</span>
              <input
                className="mt-3 h-14 w-full rounded-2xl border border-[#ead8ad]/16 bg-[#efe5d5]/10 px-4 text-base text-[color:var(--surface)] outline-none transition placeholder:text-white/34 focus:border-[color:var(--gold)]/70 focus:bg-[#efe5d5]/14 focus:ring-4 focus:ring-[rgba(185,147,74,0.18)]"
                onChange={(event) => setUrl(event.target.value)}
                placeholder="example.com"
                type="text"
                value={url}
              />
            </label>
          )}

          {mode === "text" && (
            <label className="block">
              <span className="text-sm font-semibold text-white">Text</span>
              <textarea
                className="mt-3 min-h-44 w-full resize-none rounded-2xl border border-[#ead8ad]/16 bg-[#efe5d5]/10 px-4 py-4 text-base leading-7 text-[color:var(--surface)] outline-none transition placeholder:text-white/34 focus:border-[color:var(--gold)]/70 focus:bg-[#efe5d5]/14 focus:ring-4 focus:ring-[rgba(185,147,74,0.18)]"
                onChange={(event) => setText(event.target.value)}
                placeholder="My AWS certification expires on 18 February 2027"
                value={text}
              />
            </label>
          )}
        </motion.div>
      </AnimatePresence>

      {error && (
        <p
          className="mt-4 rounded-2xl border border-[#d8a06e]/36 bg-[#7a4115]/22 px-4 py-3 text-sm font-medium text-[#ffd9bd]"
          role="alert"
        >
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          className="due-tactile inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[color:var(--gold)] px-6 text-sm font-semibold text-[color:var(--obsidian)] shadow-lg shadow-black/25 hover:bg-[color:var(--gold-soft)] focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.22)] sm:w-auto"
          type="submit"
        >
          Understand expiry
          <Send aria-hidden="true" className="h-4 w-4" />
        </button>
        <p className="text-sm leading-6 text-white/54">
          No account required to check. You choose what Due remembers.
        </p>
      </div>
    </form>
  );
}
