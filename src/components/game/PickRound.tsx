import { useState } from "react";
import type { PlayRound } from "@/games/types";
import { playNarration } from "@/lib/narration";
import { correctFeedback, correctFeedbackAudio } from "@/lib/feedback";
import { speakOption } from "@/lib/word-clips";
import { cn } from "@/lib/utils";
import { Button } from "@/components/kid/Button";
import { Card } from "@/components/kid/Card";
import { CheckIcon } from "@/components/kid/Icons";
import { ListenButton } from "@/components/kid/ListenButton";
import { Visual } from "@/components/kid/Visual";
import { CorrectBadge, WordSound } from "./OptionMarks";

type Pick = Extract<PlayRound, { type: "pick" }>;

/** A short name sits beside a full-size picture; a longer one gets a smaller picture and writing so it still fits a phone. */
const isShort = (label: string) =>
  [...label].length <= 10 && label.split(/\s+/).every((word) => [...word].length <= 5);

/**
 * Tap a card to choose it and hear its name, then "যাচাই করি". A wrong choice is only a gentle
 * nudge to try again. Where the cards show writing whose name is the answer (listen and find),
 * a card says its name only when checked, and all cards can be heard again once solved.
 */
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
  const [picked, setPicked] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const find = round.options.every((option) => option.glyph);
  // One picture size for the whole round, so the cards look alike.
  const short = round.options.every((option) => isShort(option.label));

  function tap(index: number) {
    const option = round.options[index];
    if (!option) return;
    if (solved) {
      speakOption(option);
      return;
    }
    if (wrong.includes(index)) return;
    setPicked(index);
    // Saying the name of a listen-and-find card would give the answer away.
    if (!find) speakOption(option);
  }

  function check() {
    const option = picked === null ? undefined : round.options[picked];
    if (solved || picked === null || !option) return;
    const right = picked === round.answerIndex;
    const feedback = () =>
      playNarration(right ? correctFeedbackAudio(round.explain, "play-right") : "pick-retry");
    if (right) setSolved(true);
    else setWrong((w) => [...w, picked]);
    setPicked(null);
    if (find) speakOption(option, feedback);
    else feedback();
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
          // A letter's name is the answer itself, so it stays hidden until the round is solved.
          const hidden = Boolean(option.glyph) && !solved;
          return (
            <li key={option.label}>
              <button
                type="button"
                data-testid="pick-option"
                onClick={() => tap(i)}
                disabled={tried || (solved && !find)}
                aria-pressed={!solved && picked === i}
                className={cn(
                  "chunky relative grid w-full grid-cols-[var(--tile)_minmax(0,1fr)_var(--tile)] items-center rounded-card border-4 p-3 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40",
                  short
                    ? "gap-3 type-title [--tile:6rem]"
                    : "gap-2 text-xl font-bold [--tile:4rem]",
                  find ? "min-h-52" : "min-h-28",
                  !solved &&
                    !tried &&
                    picked !== i &&
                    "border-sand-deep bg-card [--ledge:var(--sand-deep)]",
                  !solved &&
                    picked === i &&
                    "border-river bg-river-light text-river-deep [--ledge:var(--river)]",
                  solved &&
                    isAnswer &&
                    "animate-kid-hop border-paddy bg-paddy-light text-paddy-deep [--ledge:var(--paddy)]",
                  tried &&
                    "animate-kid-wiggle border-dawn bg-dawn-light text-dawn-ink [--ledge:var(--dawn)]",
                  solved &&
                    !isAnswer &&
                    !tried &&
                    cn(
                      "border-sand-deep bg-card [--ledge:var(--sand-deep)]",
                      !find && "opacity-60",
                    ),
                )}
              >
                {hidden ? (
                  <span className="col-span-3 justify-self-center">
                    <Visual visual={option} size={find ? "lg" : "md"} still />
                  </span>
                ) : (
                  <Visual visual={option} size={short ? "md" : "sm"} />
                )}
                <span
                  data-testid="option-label"
                  className={cn(
                    "min-w-0 text-center leading-snug text-balance wrap-anywhere",
                    hidden && "sr-only",
                    option.glyph && solved && "label-fade",
                  )}
                >
                  {option.label}
                </span>
                {!hidden && <span aria-hidden className="w-(--tile)" />}
                {solved && isAnswer && <CorrectBadge />}
                <WordSound text={option.label} glyph={option.glyph} hint={find ? solved : !solved && !tried} />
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
      {solved ? (
        <Button onClick={() => onDone(wrong.length === 0)}>
          {isLast ? "কুইজে যাই" : "পরের খেলা"}
        </Button>
      ) : (
        <Button onClick={check} disabled={picked === null}>
          <CheckIcon aria-hidden className="size-7 shrink-0" />
          যাচাই করি
        </Button>
      )}
    </div>
  );
}
