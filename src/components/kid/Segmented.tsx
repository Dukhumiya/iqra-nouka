import { cn } from "@/lib/utils";
import { CheckIcon } from "./Icons";

/** One look for every "choose one" row: a sand track, the chosen part lifted onto a card with a tick. */
export const segmentTrack = "grid gap-1 rounded-button border border-sand-deep bg-sand p-1";

export const segmentClass = (selected: boolean, className?: string) =>
  cn(
    "flex min-h-14 items-center justify-center gap-1 rounded-button border-2 px-1 leading-tight",
    "focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40",
    selected ? "border-river bg-card text-river-deep" : "border-transparent text-ink",
    className,
  );

/** The tick that sits before the chosen part's label. */
export function SegmentTick({ selected }: { selected: boolean }) {
  return selected ? <CheckIcon className="size-4 shrink-0" /> : null;
}
