import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Home } from "lucide-react";
import type { GameMeta } from "@/games/types";
import { lessonIndexFor } from "@/games/registry";
import { useProgress } from "@/hooks/use-progress";
import { canPlayToday, starsFor } from "@/lib/progress";
import { maxScore, roundPoints } from "@/lib/scoring";
import { stopNarration } from "@/lib/narration";
import { toBn } from "@/lib/bangla";
import { cn } from "@/lib/utils";
import { BigButton, bigButtonClass } from "@/components/kid/BigButton";
import { ListenButton } from "@/components/kid/ListenButton";
import { Noor } from "@/components/kid/Noor";
import { Scene } from "@/components/kid/Scene";
import { Stars } from "@/components/kid/Stars";
import { Learn } from "./Learn";
import { SortRound } from "./SortRound";
import { PickRound } from "./PickRound";
import { ListenRound } from "./ListenRound";
import { QiblaRound } from "./QiblaRound";
import { Quiz } from "./Quiz";
import { Goodbye } from "./Goodbye";

// Every game follows the same flow.
const STAGES = ["start", "learn", "play", "quiz", "score", "real"] as const;
type Stage = (typeof STAGES)[number];
const STAGE_LABELS: Record<Stage, string> = {
  start: "শুরু",
  learn: "শেখা",
  play: "খেলা",
  quiz: "কুইজ",
  score: "তারা",
  real: "বাস্তবে",
};

export function GameFlow({ game }: { game: GameMeta }) {
  const { progress, today, ready, finishLesson } = useProgress();
  // Which lesson of this game the child gets: chosen once, when the saved progress has been read.
  const [lessonIndex, setLessonIndex] = useState(0);
  const chosen = useRef(false);
  const plays = progress.games[game.id]?.plays ?? 0;
  useEffect(() => {
    if (ready && !chosen.current) {
      chosen.current = true;
      setLessonIndex(lessonIndexFor(game, plays));
    }
  }, [ready, game, plays]);
  const [stage, setStage] = useState<Stage>("start");
  const [roundIndex, setRoundIndex] = useState(0);
  const [playPoints, setPlayPoints] = useState(0);
  const [result, setResult] = useState<{ score: number; stars: number } | null>(null);

  const content = game.lessons[lessonIndex];
  if (!content) return null;
  const total = maxScore(content.rounds.length, content.quiz.length);
  const lastRound = roundIndex === content.rounds.length - 1;

  function roundDone(firstTry: boolean) {
    setPlayPoints((p) => p + roundPoints(firstTry));
    if (lastRound) {
      goTo("quiz");
    } else {
      stopNarration();
      setRoundIndex((i) => i + 1);
      window.scrollTo({ top: 0 });
    }
  }

  function goTo(next: Stage) {
    stopNarration();
    setStage(next);
    window.scrollTo({ top: 0 });
  }

  // The daily limit is checked when a lesson starts, so a lesson in progress is never cut off.
  if (ready && stage === "start" && !canPlayToday(progress, today)) {
    return <Goodbye />;
  }

  const round = content.rounds[roundIndex];
  const stageIndex = STAGES.indexOf(stage);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 pb-10 pt-4">
      <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2">
        <Link
          to="/"
          onClick={() => stopNarration()}
          aria-label="হোমে ফিরি"
          className="flex size-12 items-center justify-center rounded-2xl border-2 border-border bg-card text-primary-deep"
        >
          <Home className="size-6" aria-hidden />
        </Link>
        <p className="min-w-0 truncate text-xl font-extrabold">
          {game.title} <span aria-hidden>{game.emoji}</span>
        </p>
        {stage === "real" ? <span /> : <Noor className="w-12" />}
        <ol className="col-span-3 flex min-w-0 items-center gap-1" aria-label="পাঠের ধাপ">
          {STAGES.map((s, i) => (
            <li
              key={s}
              aria-current={s === stage ? "step" : undefined}
              className={cn(
                "min-w-0 flex-1 truncate rounded-full px-1 py-1.5 text-center text-sm font-bold",
                i === stageIndex ? "bg-primary text-primary-foreground" : i < stageIndex ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground",
              )}
            >
              {STAGE_LABELS[s]}
            </li>
          ))}
        </ol>
      </header>

      {stage === "start" && (
        <section className="flex flex-1 flex-col items-center gap-4 text-center">
          <Scene game={game.id} className="w-full max-w-64 rounded-[2rem] shadow-soft">
            <img src={content.intro.image} alt="" width={640} height={640} fetchPriority="high" className="aspect-square w-full object-cover" />
          </Scene>
          <h1 className="text-4xl font-extrabold">
            {game.title} <span aria-hidden>{game.emoji}</span>
          </h1>
          {game.lessons.length > 1 && content.lessonTitle && (
            <p className="rounded-full bg-secondary px-4 py-1 text-lg font-bold text-secondary-foreground">
              পাঠ {toBn(lessonIndex + 1)} / {toBn(game.lessons.length)}: {content.lessonTitle}
            </p>
          )}
          <p className="text-xl">{content.intro.text}</p>
          <ListenButton audio={content.intro.audio} />
          <BigButton onClick={() => goTo("learn")} className="mt-auto">
            শুরু করি
          </BigButton>
        </section>
      )}

      {stage === "learn" && <Learn steps={content.steps} extras={content.extras} garden={game.garden === true} onDone={() => goTo("play")} />}

      {stage === "play" && round && (
        <section className="flex flex-col gap-3">
          <div className="flex flex-col items-center gap-2 rounded-3xl bg-secondary p-4 text-center text-secondary-foreground">
            <p className="text-base font-bold">
              খেলা {toBn(roundIndex + 1)} / {toBn(content.rounds.length)}
            </p>
            <p className="text-lg font-semibold">{content.playIntro.text}</p>
            <ListenButton audio={content.playIntro.audio} />
          </div>
          {content.reward && (
            <p className="rounded-3xl bg-card px-4 py-3 text-center text-xl font-bold shadow-soft" data-testid="reward">
              {content.reward.label}: <span aria-hidden>{roundIndex === 0 ? "…" : content.reward.emoji.repeat(roundIndex)}</span>
              <span className="sr-only">{toBn(roundIndex)}টি</span>
            </p>
          )}
          {round.type === "sort" && (
            <SortRound
              key={round.id}
              title={round.title}
              steps={round.stepIds.flatMap((id) => content.steps.filter((s) => s.id === id))}
              isLast={lastRound}
              onDone={roundDone}
            />
          )}
          {round.type === "pick" && <PickRound key={round.id} round={round} isLast={lastRound} onDone={roundDone} />}
          {round.type === "listen" && <ListenRound key={round.id} round={round} isLast={lastRound} onDone={roundDone} />}
          {round.type === "qibla" && <QiblaRound key={round.id} round={round} isLast={lastRound} onDone={roundDone} />}
        </section>
      )}

      {stage === "quiz" && (
        <Quiz
          questions={content.quiz}
          onDone={(correctCount) => {
            const score = playPoints + correctCount;
            const stars = starsFor(score, total);
            setResult({ score, stars });
            finishLesson(game.id, score, stars);
            goTo("score");
          }}
        />
      )}

      {stage === "score" && result && (
        <section className="flex flex-1 flex-col items-center gap-4 text-center">
          <Stars count={result.stars} size="lg" animate />
          <h1 className="text-4xl font-extrabold">আলহামদুলিল্লাহ!</h1>
          <p className="text-2xl font-bold">তুমি খুব সুন্দর শিখেছ।</p>
          <p className="rounded-3xl bg-card px-6 py-4 text-xl font-semibold shadow-soft">
            তোমার স্কোর: <span className="text-3xl font-extrabold text-primary-deep">{toBn(result.score)}</span> / {toBn(total)}
          </p>
          <ListenButton audio="score" />
          <BigButton onClick={() => goTo("real")} className="mt-auto">
            এরপর কী?
          </BigButton>
        </section>
      )}

      {stage === "real" && (
        <section className="flex flex-1 flex-col items-center gap-4 text-center">
          <Noor className="w-36" />
          <h1 className="text-3xl font-extrabold">এখন বাস্তবে করো</h1>
          <p className="rounded-[2rem] bg-sun px-6 py-5 text-2xl font-bold text-sun-foreground">{content.realLife.text}</p>
          <ListenButton audio={content.realLife.audio} />
          <Link to="/" onClick={() => stopNarration()} className={bigButtonClass("primary", "mt-auto")}>
            হোমে ফিরি
          </Link>
        </section>
      )}
    </main>
  );
}
