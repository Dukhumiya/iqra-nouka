import type { ReactNode } from "react";
import { playNarration } from "@/lib/narration";
import { cn } from "@/lib/utils";

export const pictureTap =
  "transition-transform active:scale-[0.96] focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40";

/** A big picture that says its screen's line when tapped. Never plays on its own. */
export function ListenPicture({
  audio,
  className,
  children,
}: {
  audio: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label="শুনি"
      data-testid="listen-picture"
      onClick={() => playNarration(audio)}
      className={cn(pictureTap, className)}
    >
      {children}
    </button>
  );
}
