import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "icon";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "min-h-[72px] w-full px-6 py-2 type-title bg-dawn text-dawn-ink [--ledge:var(--dawn-deep)]",
  secondary:
    "min-h-[72px] w-full px-6 py-2 type-title bg-river text-primary-foreground [--ledge:var(--river-deep)]",
  ghost:
    "min-h-16 w-full border-2 border-sand-deep bg-card px-5 py-2 text-xl font-bold text-ink [--ledge:var(--sand-deep)]",
  icon: "size-16 shrink-0 border-2 border-sand-deep bg-card text-river-deep [--ledge:var(--sand-deep)]",
};

/** The one button look of the app; also for links that should look like buttons. */
export const buttonClass = (variant: ButtonVariant = "primary", className?: string) =>
  cn(
    "chunky inline-flex select-none items-center justify-center gap-3 rounded-button text-center leading-snug",
    "focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40 disabled:opacity-50",
    VARIANTS[variant],
    className,
  );

export function Button({
  variant = "primary",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}
