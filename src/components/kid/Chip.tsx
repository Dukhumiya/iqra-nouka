import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { TONES, type Tone } from "./Card";

/** A small rounded label. */
export function Chip({
  tone = "river-light",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-chip px-3.5 py-1 type-small font-bold",
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
}
