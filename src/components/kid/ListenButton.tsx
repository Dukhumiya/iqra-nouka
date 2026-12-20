import { useNarration } from "@/lib/narration";
import { useSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";
import { SpeakerIcon, SpeakerOffIcon, StopIcon } from "./Icons";

const TONES = {
  soft: "bg-river-light text-river-deep [--ledge:var(--river)]",
  river: "bg-river text-primary-foreground [--ledge:var(--river-deep)]",
  card: "bg-card text-river-deep [--ledge:var(--sand-deep)]",
};

/** Plays one clip when tapped. Never starts on its own, and stays silent while sound is switched off. */
export function ListenButton({
  audio,
  label = "শোনো",
  tone = "soft",
  className,
}: {
  audio: string;
  label?: string;
  tone?: keyof typeof TONES;
  className?: string;
}) {
  const { playingId, play, stop } = useNarration();
  const { settings } = useSettings();
  const playing = playingId === audio;
  const muted = !settings.sound;
  return (
    <button
      type="button"
      onClick={() => (playing ? stop() : play(audio))}
      aria-pressed={playing}
      aria-disabled={muted}
      title={muted ? "শব্দ বন্ধ আছে" : undefined}
      className={cn(
        "chunky inline-flex min-h-16 items-center justify-center gap-2 rounded-chip px-6 text-xl font-bold focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40",
        TONES[tone],
        muted && "opacity-60",
        className,
      )}
    >
      {muted ? (
        <SpeakerOffIcon className="size-7" />
      ) : playing ? (
        <StopIcon className="size-6" />
      ) : (
        <SpeakerIcon className="size-7" />
      )}
      {playing ? "থামাও" : label}
    </button>
  );
}
