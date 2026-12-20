import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type Tone =
  "card" | "river" | "river-light" | "dawn" | "dawn-light" | "paddy" | "lotus" | "sky";

export const TONES: Record<Tone, string> = {
  card: "bg-card text-ink",
  river: "bg-river text-primary-foreground",
  "river-light": "bg-river-light text-river-deep",
  dawn: "bg-dawn text-dawn-ink",
  "dawn-light": "bg-dawn-light text-dawn-ink",
  paddy: "bg-paddy-light text-paddy-deep",
  lotus: "bg-lotus-light text-lotus-deep",
  sky: "bg-sky-light text-sky-deep",
};

export const cardClass = (tone: Tone = "card", className?: string) =>
  cn("rounded-card p-5 shadow-soft", TONES[tone], className);

export function Card({
  tone = "card",
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { tone?: Tone }) {
  return <div className={cardClass(tone, className)} {...props} />;
}
