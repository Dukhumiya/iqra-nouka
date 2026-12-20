import { useState } from "react";
import type { QuizQuestion } from "@/games/types";
import { playNarration, stopNarration } from "@/lib/narration";
import { correctFeedback, correctFeedbackAudio, gentleFeedback, gentleFeedbackAudio } from "@/lib/feedback";
import { toBn } from "@/lib/bangla";
import { cn } from "@/lib/utils";
import { BigButton } from "@/components/kid/BigButton";
import { ListenButton } from "@/components/kid/ListenButton";

export function Quiz({ questions, onDone }: { questions: QuizQuestion[]; onDone: (correctCount: number) => void }) {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const question = questions[index];
  if (!question) return null;
  const answered = chosen !== null;
  const wasRight = chosen === question.answerIndex;
  const isLast = index === questions.length - 1;

  function choose(option: number) {
    if (answered || !question) return;
    setChosen(option);
    if (option === question.answerIndex) {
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
    setChosen(null);
    setIndex((i) => i + 1);
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-center text-lg font-bold text-muted-foreground">
        প্রশ্ন {toBn(index + 1)} / {toBn(questions.length)}
      </p>
      <div className="rounded-3xl bg-card p-5 text-center shadow-soft">
        {question.glyph && (
          <p lang="ar" dir="rtl" className="font-arabic pb-6 text-[6rem] leading-none text-primary-deep">
            {question.glyph}
          </p>
        )}
        <h2 className="text-2xl font-extrabold leading-snug">{question.question}</h2>
        <ListenButton audio={question.audio} label="প্রশ্ন শোনো" className="mt-4" />
      </div>
      <div className="flex flex-col gap-3">
        {question.options.map((option, i) => {
          const isAnswer = i === question.answerIndex;
          return (
            <button
              key={option}
              type="button"
              onClick={() => choose(i)}
              disabled={answered}
              className={cn(
                "min-h-16 rounded-3xl border-2 px-5 py-3 text-2xl font-bold transition-transform active:translate-y-0.5",
                !answered && "border-border bg-card shadow-[0_5px_0_0_var(--border)]",
                answered && isAnswer && "border-primary bg-leaf text-leaf-foreground",
                answered && !isAnswer && i === chosen && "border-sun-deep bg-sun/60 text-sun-foreground",
                answered && !isAnswer && i !== chosen && "border-border bg-card opacity-60",
              )}
            >
              {option}
              {answered && isAnswer && " ✓"}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {answered && (
          <p className={cn("rounded-2xl px-4 py-3 text-center text-lg font-semibold", wasRight ? "bg-leaf text-leaf-foreground" : "bg-sky text-sky-foreground")}>
            {wasRight ? correctFeedback(question.explain).text : gentleFeedback(question.explain).text}
          </p>
        )}
      </div>
      {answered && <BigButton onClick={next}>{isLast ? "আমার তারা দেখি" : "পরের প্রশ্ন"}</BigButton>}
    </div>
  );
}
