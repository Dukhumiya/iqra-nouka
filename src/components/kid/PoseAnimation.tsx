import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { prefersCalm } from "@/lib/settings";
import { cn } from "@/lib/utils";

const FRAME_MS = 950;

/** Shows a movement as a few pictures fading into each other, once, ending on the last pose. */
export function PoseAnimation({
  frames,
  alt,
  onTap,
}: {
  frames: string[];
  alt: string;
  /** Tapping the picture (not the "again" button), e.g. to hear the step. */
  onTap?: () => void;
}) {
  const last = frames.length - 1;
  const [run, setRun] = useState(0);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (prefersCalm()) {
      setIndex(last);
      return;
    }
    let i = 0;
    setIndex(0);
    const timer = window.setInterval(() => {
      i += 1;
      setIndex(i);
      if (i >= last) window.clearInterval(timer);
    }, FRAME_MS);
    return () => window.clearInterval(timer);
  }, [last, run]);

  const shown = frames[Math.min(index, last)];
  return (
    <div className="flex w-full flex-col items-center gap-2">
      <div
        role="img"
        aria-label={alt}
        data-testid="pose"
        data-frame={index}
        onClick={onTap}
        className={cn(
          "relative aspect-square w-full max-w-72 overflow-hidden rounded-card",
          onTap && "cursor-pointer transition-transform active:scale-[0.96]",
        )}
      >
        {[...new Set(frames)].map((src) => (
          <img
            key={src}
            src={src}
            alt=""
            width={640}
            height={640}
            draggable={false}
            className={cn(
              "absolute inset-0 size-full object-cover transition-opacity duration-500",
              src === shown ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        disabled={index < last}
        className="inline-flex min-h-16 items-center gap-2 rounded-chip border-2 border-sand-deep bg-card px-5 type-body font-bold text-river-deep disabled:opacity-40 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40"
      >
        <RotateCcw className="size-5" aria-hidden /> আবার দেখো
      </button>
    </div>
  );
}
