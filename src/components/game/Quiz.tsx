import { useState } from "react";
import type { QuizQuestion } from "@/games/types";
import { playNarration, stopNarration } from "@/lib/narration";
import { speakWord } from "@/lib/word-clips";
import {
  correctFeedback,
  correctFeedbackAudio,
  gentleFeedback,
  gentleFeedbackAudio,
} from "@/lib/feedback";
import { banglaFit, hasArabic, toBn } from "@/lib/bangla";
import { cn } from "@/lib/utils";
import { Button } from "@/components/kid/Button";
import { Card } from "@/components/kid/Card";
import { Chip } from "@/components/kid/Chip";
import { CheckIcon } from "@/components/kid/Icons";
import { ListenButton } from "@/components/kid/ListenButton";
import { CorrectBadge, WordSound } from "./OptionMarks";

/** Every answer fits two lines on a small phone: a long one is written a little smaller. */
const labelSize = (option: string) => {
  const length = [...option].length;
  return length > 34 ? "text-lg font-bold" : length > 22 ? "text-xl font-bold" : "type-title";
};

/** A tapped answer says its word and is selected; "যাচাই করি" checks it and the explanation rises from the bottom. */
export function Quiz({
  questions,
  onDone,
}: {
  questions: QuizQuestion[];
  onDone: (correctCount: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const question = questions[index];
  if (!question) return null;
  const answered = chosen !== null;
  const wasRight = chosen === question.answerIndex;
  const isLast = index === questions.length - 1;

  function check() {
    if (answered || picked === null || !question) return;
    setChosen(picked);
    if (picked === question.answerIndex) {
      setCorrectCount((c) => c + 1);
      playNarration(correctFeedbackAudio(question.explain, "quiz-right"));
    } else {
      playNarration(gentleFeedbackAudio(question.explain, "quiz-gentle"));
    }
  }

  function next() {
    stopNarration();
    if (isLast) {
      onDone(correctCount);
      return;
    }
    setPicked(null);
    setChosen(null);
    setIndex((i) => i + 1);
    window.scrollTo({ top: 0 });
  }

  return (
    <div className={cn("flex flex-1 flex-col gap-4", answered && "pb-72")}>
      <Chip className="self-center" tone="card">
        প্রশ্ন {toBn(index + 1)} / {toBn(questions.length)}
      </Chip>
      <Card className="text-center">
        {question.glyph &&
          (hasArabic(question.glyph) ? (
            <p
              lang="ar"
              dir="rtl"
              className="font-arabic pb-6 text-[6rem] leading-none text-river-deep"
            >
              {question.glyph}
            </p>
          ) : (
            <p
              lang="bn"
              dir="ltr"
              className={cn(
                "pb-4 font-sans font-bold leading-none text-river-deep",
                banglaFit(question.glyph) === "letter" ? "text-[6rem]" : "text-6xl",
              )}
            >
              {question.glyph}
            </p>
          ))}
        <h2 className="type-title leading-snug">{question.question}</h2>
        <ListenButton audio={question.audio} label="প্রশ্ন শুনি" className="mt-4" />
      </Card>
      <div className="flex flex-col gap-4" role="group" aria-label="উত্তর বেছে নাও">
        {question.options.map((option, i) => {
          const isAnswer = i === question.answerIndex;
          return (
            <button
              key={option}
              type="button"
              onClick={() => {
                setPicked(i);
                speakWord(option);
              }}
              disabled={answered}
              aria-pressed={!answered && picked === i}
              className={cn(
                "chunky relative flex min-h-[72px] w-full items-center justify-center rounded-button border-4 px-7 py-2 leading-snug focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40",
                !answered && picked !== i && "border-sand-deep bg-card [--ledge:var(--sand-deep)]",
                !answered &&
                  picked === i &&
                  "border-river bg-river-light text-river-deep [--ledge:var(--river)]",
                answered &&
                  isAnswer &&
                  "animate-kid-hop border-paddy bg-paddy-light text-paddy-deep [--ledge:var(--paddy)]",
                answered &&
                  !isAnswer &&
                  i === chosen &&
                  "border-dawn bg-dawn-light text-dawn-ink [--ledge:var(--dawn)]",
                answered && !isAnswer && i !== chosen && "border-sand-deep bg-card opacity-60",
              )}
            >
              {/* The word stays in the exact centre; the tick and the speaker sit in the corners. */}
              <span
                data-testid="option-label"
                className={cn("line-clamp-2 text-center text-balance", labelSize(option))}
              >
                {option}
              </span>
              {answered && isAnswer && <CorrectBadge />}
              {!answered && <WordSound text={option} hint />}
            </button>
          );
        })}
      </div>
      {!answered && (
        <Button onClick={check} disabled={picked === null} className="mt-auto">
          <CheckIcon aria-hidden className="size-7 shrink-0" />
          যাচাই করি
        </Button>
      )}

      {/* Screen readers hear the explanation the moment it appears. */}
      <div aria-live="polite">
        {answered && (
          <div
            data-testid="quiz-sheet"
            className={cn(
              "animate-sheet-up fixed inset-x-0 bottom-0 z-40 mx-auto flex w-full max-w-md flex-col gap-4 rounded-t-card px-5 pb-6 pt-5 shadow-sheet",
              wasRight ? "bg-paddy-light text-paddy-deep" : "bg-dawn-light text-dawn-ink",
            )}
          >
            <p className="text-xl font-semibold leading-relaxed">
              {wasRight
                ? correctFeedback(question.explain).text
                : gentleFeedback(question.explain).text}
            </p>
            <Button onClick={next} variant={wasRight ? "secondary" : "primary"}>
              {isLast ? "আমার তারা দেখি" : "পরের"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
