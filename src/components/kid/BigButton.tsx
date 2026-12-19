import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Tone = "primary" | "sun" | "soft";

const TONES: Record<Tone, string> = {
  primary: "bg-primary text-primary-foreground shadow-[0_6px_0_0_var(--primary-deep)]",
  sun: "bg-sun text-sun-foreground shadow-[0_6px_0_0_var(--sun-deep)]",
  soft: "bg-card text-foreground border-2 border-border shadow-[0_6px_0_0_var(--border)]",
};

export const bigButtonClass = (tone: Tone = "primary", className?: string) =>
  cn(
    "inline-flex min-h-16 w-full items-center justify-center gap-3 rounded-3xl px-6 py-3 text-2xl font-bold leading-tight transition-transform",
    "active:translate-y-1 active:shadow-none focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40",
    "disabled:opacity-50 disabled:active:translate-y-0",
    TONES[tone],
    className,
  );

export function BigButton({
  tone = "primary",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return <button type={type} className={bigButtonClass(tone, className)} {...props} />;
}
