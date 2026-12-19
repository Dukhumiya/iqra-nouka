import { useEffect, useState } from "react";
import { Headphones, Square } from "lucide-react";
import type { PlayRound } from "@/games/types";
import { playSequence, stopNarration } from "@/lib/narration";
import { toBn } from "@/lib/bangla";
import { BigButton } from "@/components/kid/BigButton";

type Listen = Extract<PlayRound, { type: "listen" }>;

/**
 * Screen-off audio story: one tap starts it, the screen goes dark so the child looks at the food,
 * not the phone, and the story ends by itself. Nothing else plays afterwards.
 */
export function ListenRound({ round, isLast, onDone }: { round: Listen; isLast: boolean; onDone: (firstTry: boolean) => void }) {
  const [status, setStatus] = useState<"idle" | "playing" | "stopped" | "finished">("idle");
  const [part, setPart] = useState(0);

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
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-card p-5 text-center shadow-soft">
        <span className="text-7xl" aria-hidden>
          🎧
        </span>
        <h2 className="text-2xl font-extrabold leading-snug">{round.title}</h2>
        <p className="text-xl">{round.text}</p>
      </div>

      <div aria-live="polite" className="min-h-8 text-center text-lg font-semibold">
        {status === "finished" && <p className="rounded-2xl bg-leaf px-4 py-3 text-leaf-foreground">গল্প শেষ। আলহামদুলিল্লাহ! 🌟</p>}
        {status === "stopped" && <p className="rounded-2xl bg-sky px-4 py-3 text-sky-foreground">গল্প থামানো হয়েছে। চাইলে আবার প্রথম থেকে শুনতে পারো।</p>}
      </div>

      {status !== "finished" && (
        <BigButton tone="sun" onClick={start}>
          <Headphones className="size-7" aria-hidden /> {status === "stopped" ? "আবার শুনি" : "গল্প শুরু করি"}
        </BigButton>
      )}
      {(status === "finished" || status === "stopped") && (
        <BigButton onClick={() => onDone(status === "finished")}>{isLast ? "কুইজে যাই" : "পরের খেলা"}</BigButton>
      )}

      {status === "playing" && (
        <div role="dialog" aria-label="পর্দা বন্ধ, গল্প চলছে" data-testid="screen-off" className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-black px-6 py-16 text-center text-white/45">
          <p className="text-lg">
            গল্প চলছে · {toBn(part + 1)} / {toBn(round.parts.length)}
          </p>
          <p className="text-2xl font-bold">পর্দায় নয়, খাবারের দিকে তাকাও 🍽️</p>
          <button type="button" onClick={stop} className="inline-flex min-h-14 items-center gap-2 rounded-full border-2 border-white/30 px-6 text-xl font-bold text-white/70">
            <Square className="size-5 fill-current" aria-hidden /> থামাও
          </button>
        </div>
      )}
    </div>
  );
}
