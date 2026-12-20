import { useEffect, useState } from "react";
import type { PlayRound } from "@/games/types";
import { playSequence, stopNarration } from "@/lib/narration";
import { useSettings } from "@/lib/settings";
import { toBn } from "@/lib/bangla";
import { Button } from "@/components/kid/Button";
import { Card } from "@/components/kid/Card";
import { MoonIcon, SpeakerIcon, StopIcon } from "@/components/kid/Icons";

type Listen = Extract<PlayRound, { type: "listen" }>;

/**
 * Screen-off audio story: one tap starts it, the screen goes dark so the child looks away from the phone
 * (at the food, or with eyes closed), and the story ends by itself. Nothing else plays afterwards.
 */
export function ListenRound({
  round,
  isLast,
  onDone,
}: {
  round: Listen;
  isLast: boolean;
  onDone: (firstTry: boolean) => void;
}) {
  const [status, setStatus] = useState<"idle" | "playing" | "stopped" | "finished">("idle");
  const [part, setPart] = useState(0);
  const { settings } = useSettings();

  useEffect(() => stopNarration, []);

  function start() {
    setStatus("playing");
    playSequence(
      round.parts.map((p) => p.audio),
      () => setStatus("finished"),
      setPart,
    );
  }

  function stop() {
    stopNarration();
    setStatus("stopped");
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="flex flex-col items-center gap-3 text-center">
        <span className="flex size-28 items-center justify-center rounded-full bg-dusk text-dawn-light">
          <MoonIcon className="size-16" />
        </span>
        <h2 className="type-title leading-snug">{round.title}</h2>
        <p className="type-body text-xl">{round.text}</p>
      </Card>

      <div aria-live="polite" className="min-h-8 text-center text-xl font-semibold">
        {status === "finished" && (
          <p className="rounded-card bg-paddy-light px-4 py-3 text-paddy-deep">
            গল্প শেষ। আলহামদুলিল্লাহ!
          </p>
        )}
        {status === "stopped" && (
          <p className="rounded-card bg-sky-light px-4 py-3 text-sky-deep">
            গল্প থামানো হয়েছে। চাইলে আবার প্রথম থেকে শুনতে পারো।
          </p>
        )}
        {!settings.sound && status !== "finished" && (
          <p className="rounded-card bg-dawn-light px-4 py-3 text-dawn-ink">
            শব্দ বন্ধ আছে। গল্প শুনতে উপরের শব্দ বোতামটি চালু করো।
          </p>
        )}
      </div>

      {status !== "finished" && (
        <Button onClick={start} disabled={!settings.sound}>
          <SpeakerIcon className="size-8" /> {status === "stopped" ? "আবার শুনি" : "গল্প শুরু করি"}
        </Button>
      )}
      {(status === "finished" || status === "stopped") && (
        <Button variant="secondary" onClick={() => onDone(status === "finished")}>
          {isLast ? "কুইজে যাই" : "পরের খেলা"}
        </Button>
      )}

      {status === "playing" && (
        <div
          role="dialog"
          aria-label="পর্দা বন্ধ, গল্প চলছে"
          data-testid="screen-off"
          className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-black px-6 py-16 text-center text-white/45"
        >
          <p className="type-body">
            গল্প চলছে · {toBn(part + 1)} / {toBn(round.parts.length)}
          </p>
          <p className="type-title">{round.darkLine ?? "পর্দায় নয়, খাবারের দিকে তাকাও"}</p>
          <button
            type="button"
            onClick={stop}
            className="inline-flex min-h-16 items-center gap-2 rounded-chip border-2 border-white/30 px-7 text-xl font-bold text-white/70"
          >
            <StopIcon className="size-6" /> থামাও
          </button>
        </div>
      )}
    </div>
  );
}
