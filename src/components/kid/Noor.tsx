import { useEffect, useRef } from "react";
import noor from "@/assets/noor.webp";
import { isNarratorClip, useNarration, voiceLevel } from "@/lib/narration";
import { prefersCalm } from "@/lib/settings";
import { cn } from "@/lib/utils";

/** নূর — the faceless lantern friend who guides the child. Its light glows with the narrator's voice. */
export function Noor({ className, priority = false }: { className?: string; priority?: boolean }) {
  const { playingId } = useNarration();
  const speaking = isNarratorClip(playingId);
  const glow = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const light = glow.current;
    if (!speaking || !light) return;
    const calm = prefersCalm();
    let frame = 0;
    let level = 0;
    const tick = (time: number) => {
      // Without a meter the light breathes slowly, so the child still sees that Noor is talking.
      const target = calm ? 0.6 : (voiceLevel() ?? 0.5 + 0.4 * Math.sin(time / 260));
      level += (target - level) * 0.25;
      light.style.setProperty("--voice", level.toFixed(3));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      light.style.removeProperty("--voice");
    };
  }, [speaking]);

  return (
    <span className={cn("relative inline-block shrink-0", className)} data-speaking={speaking}>
      <span
        ref={glow}
        aria-hidden
        className="absolute inset-[6%] rounded-full bg-dawn blur-lg transition-opacity"
        style={{
          opacity: "calc(var(--voice, 0) * 0.9)",
          transform: "scale(calc(0.85 + var(--voice, 0) * 0.45))",
        }}
      />
      <img
        src={noor}
        alt="নূর, আমাদের লণ্ঠন বন্ধু"
        width={512}
        height={512}
        {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
        className={cn(
          "relative h-auto w-full select-none",
          speaking ? "animate-kid-sway" : "animate-kid-float",
        )}
        draggable={false}
      />
    </span>
  );
}
