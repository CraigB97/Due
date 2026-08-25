import type { ButtonHTMLAttributes, ReactNode } from "react";

type PrimaryButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
};

export function PrimaryButton({
  children,
  className = "",
  ...props
}: PrimaryButtonProps) {
  return (
    <button
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[color:var(--obsidian)] px-6 text-sm font-semibold text-white shadow-lg shadow-black/15 transition hover:bg-[color:var(--charcoal)] focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.18)] ${className}`}
      type="button"
      {...props}
    >
      {children}
    </button>
  );
}
