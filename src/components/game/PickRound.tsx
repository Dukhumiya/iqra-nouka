import { useState } from "react";
import type { PlayRound } from "@/games/types";
import { playNarration } from "@/lib/narration";
import { correctFeedback, correctFeedbackAudio } from "@/lib/feedback";
import { cn } from "@/lib/utils";
import { BigButton } from "@/components/kid/BigButton";
import { ListenButton } from "@/components/kid/ListenButton";
import { Visual } from "@/components/kid/Visual";

type Pick = Extract<PlayRound, { type: "pick" }>;

/** Tap the one right card. A wrong tap is only a gentle nudge to try again. */
export function PickRound({ round, isLast, onDone }: { round: Pick; isLast: boolean; onDone: (firstTry: boolean) => void }) {
  const [wrong, setWrong] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);

  function choose(index: number) {
    if (solved || wrong.includes(index)) return;
    if (index === round.answerIndex) {
      setSolved(true);
      playNarration(correctFeedbackAudio(round.explain, "play-right"));
    } else {
      setWrong((w) => [...w, index]);
      playNarration("pick-retry");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-card p-5 text-center shadow-soft">
        <h2 className="text-2xl font-extrabold leading-snug">{round.prompt}</h2>
        <ListenButton audio={round.audio} />
      </div>
      <ul className="flex flex-col gap-3">
        {round.options.map((option, i) => {
          const isAnswer = i === round.answerIndex;
          const tried = wrong.includes(i);
          return (
            <li key={option.label}>
              <button
                type="button"
                data-testid="pick-option"
                onClick={() => choose(i)}
                disabled={solved || tried}
                className={cn(
                  "grid min-h-24 w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-3xl border-2 p-3 text-left text-2xl font-bold transition-transform active:translate-y-0.5",
                  !solved && !tried && "border-border bg-card shadow-[0_5px_0_0_var(--border)]",
                  solved && isAnswer && "border-primary bg-leaf text-leaf-foreground",
                  tried && "animate-kid-wiggle border-sun-deep bg-sun/50 text-sun-foreground",
                  solved && !isAnswer && !tried && "border-border bg-card opacity-60",
                )}
              >
                <Visual visual={option} size="md" />
                {/* A letter's name is the answer itself, so it stays hidden until the round is solved. */}
                <span className={cn("min-w-0 leading-snug", option.glyph && !solved && "sr-only")}>
                  {option.label}
                  {solved && isAnswer && " ✓"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite" className="min-h-8 text-center text-lg font-semibold">
        {!solved && wrong.length > 0 && <p className="rounded-2xl bg-sun/60 px-4 py-3 text-sun-foreground">কোনো সমস্যা নেই। আরেকবার ভেবে দেখো।</p>}
        {solved && <p className="rounded-2xl bg-leaf px-4 py-3 text-leaf-foreground">{correctFeedback(round.explain).text}</p>}
      </div>
      {solved && <BigButton onClick={() => onDone(wrong.length === 0)}>{isLast ? "কুইজে যাই" : "পরের খেলা"}</BigButton>}
    </div>
  );
}
