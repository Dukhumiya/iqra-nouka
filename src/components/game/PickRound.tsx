import { useState } from "react";
import type { PlayRound } from "@/games/types";
import { playNarration } from "@/lib/narration";
import { correctFeedback, correctFeedbackAudio } from "@/lib/feedback";
import { cn } from "@/lib/utils";
import { Button } from "@/components/kid/Button";
import { Card } from "@/components/kid/Card";
import { CheckIcon } from "@/components/kid/Icons";
import { ListenButton } from "@/components/kid/ListenButton";
import { Visual } from "@/components/kid/Visual";

type Pick = Extract<PlayRound, { type: "pick" }>;

/** Tap the one right card. A wrong tap is only a gentle nudge to try again. */
export function PickRound({
  round,
  isLast,
  onDone,
}: {
  round: Pick;
  isLast: boolean;
  onDone: (firstTry: boolean) => void;
}) {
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
      <Card className="flex flex-col items-center gap-3 text-center">
        <h2 className="type-title leading-snug">{round.prompt}</h2>
        <ListenButton audio={round.audio} label="শুনি" />
      </Card>
      <ul className="flex flex-col gap-4">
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
                  "chunky grid min-h-28 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-card border-4 p-3 text-left type-title focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40",
                  !solved && !tried && "border-sand-deep bg-card [--ledge:var(--sand-deep)]",
                  solved &&
                    isAnswer &&
                    "animate-kid-hop border-paddy bg-paddy-light text-paddy-deep [--ledge:var(--paddy)]",
                  tried &&
                    "animate-kid-wiggle border-dawn bg-dawn-light text-dawn-ink [--ledge:var(--dawn)]",
                  solved && !isAnswer && !tried && "border-sand-deep bg-card opacity-60",
                )}
              >
                <Visual visual={option} size="md" />
                {/* A letter's name is the answer itself, so it stays hidden until the round is solved. */}
                <span className={cn("min-w-0 leading-snug", option.glyph && !solved && "sr-only")}>
                  {option.label}
                </span>
                {solved && isAnswer && <CheckIcon className="size-9 shrink-0 text-paddy-deep" />}
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite" className="min-h-8 text-center text-xl font-semibold">
        {!solved && wrong.length > 0 && (
          <p className="rounded-card bg-dawn-light px-4 py-3 text-dawn-ink">
            কোনো সমস্যা নেই। আরেকবার ভেবে দেখো।
          </p>
        )}
        {solved && (
          <p className="rounded-card bg-paddy-light px-4 py-3 text-paddy-deep">
            {correctFeedback(round.explain).text}
          </p>
        )}
      </div>
      {solved && (
        <Button onClick={() => onDone(wrong.length === 0)}>
          {isLast ? "কুইজে যাই" : "পরের খেলা"}
        </Button>
      )}
    </div>
  );
}
