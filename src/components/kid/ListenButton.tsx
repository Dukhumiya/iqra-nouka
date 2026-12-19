import { Volume2, Square } from "lucide-react";
import { useNarration } from "@/lib/narration";
import { cn } from "@/lib/utils";

/** Plays one Bangla narration clip when tapped. Never starts on its own. */
export function ListenButton({ audio, label = "শোনো", className }: { audio: string; label?: string; className?: string }) {
  const { playingId, play, stop } = useNarration();
  const playing = playingId === audio;
  return (
    <button
      type="button"
      onClick={() => (playing ? stop() : play(audio))}
      aria-pressed={playing}
      className={cn(
        "inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-sun px-6 text-xl font-bold text-sun-foreground shadow-[0_5px_0_0_var(--sun-deep)] transition-transform active:translate-y-1 active:shadow-none focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40",
        className,
      )}
    >
      {playing ? <Square className="size-6 fill-current" aria-hidden /> : <Volume2 className="size-7" aria-hidden />}
      {playing ? "থামাও" : label}
    </button>
  );
}
