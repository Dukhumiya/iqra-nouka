import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { GameMeta } from "@/games/types";
import { categoryFor } from "@/games/categories";
import { CategoryLabel } from "@/components/kid/CategoryLabel";
import { lessonIndexFor } from "@/games/registry";
import { useProgress } from "@/hooks/use-progress";
import { breakDue } from "@/lib/break";
import { starsFor } from "@/lib/progress";
import { readSettings } from "@/lib/settings";
import { maxScore, roundPoints } from "@/lib/scoring";
import { playNarration, playSequence, stopNarration } from "@/lib/narration";
import { REAL_SHOW } from "@/lib/feedback";
import { wordSoundId } from "@/lib/word-clips";
import { saveGameQuietly } from "@/lib/audio-save";
import { toBn } from "@/lib/bangla";
import { cn } from "@/lib/utils";
import { Button, buttonClass } from "@/components/kid/Button";
import { Card } from "@/components/kid/Card";
import { Chip } from "@/components/kid/Chip";
import { GameIcon, gameTone } from "@/components/kid/GameIcon";
import { CloseIcon, StarIcon } from "@/components/kid/Icons";
import { ListenPicture, pictureTap } from "@/components/kid/ListenPicture";
import { ListenButton } from "@/components/kid/ListenButton";
import { Noor } from "@/components/kid/Noor";
import { ProgressBeads } from "@/components/kid/ProgressBeads";
import { Scene } from "@/components/kid/Scene";
import { SoundToggle } from "@/components/kid/SoundToggle";
import { Stars } from "@/components/kid/Stars";
import { Learn } from "./Learn";
import { SortRound } from "./SortRound";
import { PickRound } from "./PickRound";
import { ListenRound } from "./ListenRound";
import { QiblaRound } from "./QiblaRound";
import { MatchRound } from "./MatchRound";
import { ColourRound } from "./ColourRound";
import { MazeRound } from "./MazeRound";
import { FindRound } from "./FindRound";
import { Quiz } from "./Quiz";
import { BreakCard } from "./BreakCard";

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
  const { progress, ready, finishLesson } = useProgress();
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
  // This game's voice is kept for offline play, quietly and only on a connection that allows it.
  useEffect(() => saveGameQuietly(game), [game]);
  const [stage, setStage] = useState<Stage>("start");
  const [roundIndex, setRoundIndex] = useState(0);
  const [playPoints, setPlayPoints] = useState(0);
  const [result, setResult] = useState<{ score: number; stars: number } | null>(null);
  // "আব্বু-আম্মুকে দেখাব" was tapped on the last screen.
  const [showing, setShowing] = useState(false);
  // The break reminder is waiting to be answered.
  const [resting, setResting] = useState(false);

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
      suggestBreak();
      window.scrollTo({ top: 0 });
    }
  }

  // The reward row says how many have been earned and what they are: "দুইটি", "নামের তারা".
  function sayReward(label: string) {
    const word = wordSoundId(label);
    const clips = [
      ...(roundIndex >= 1 && roundIndex <= 10 ? [`count-${roundIndex}`] : []),
      ...(word ? [word] : []),
    ];
    playSequence(clips, () => {});
  }

  // Asked only when one screen has ended and the next has not begun, never in the middle of one.
  function suggestBreak() {
    if (breakDue(readSettings().breakMinutes)) setResting(true);
  }

  function goTo(next: Stage) {
    stopNarration();
    setStage(next);
    suggestBreak();
    window.scrollTo({ top: 0 });
  }

  if (resting) return <BreakCard onContinue={() => setResting(false)} />;

  const round = content.rounds[roundIndex];

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-5 px-4 pb-10 pt-3">
      <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
        <Link
          to="/"
          onClick={() => stopNarration()}
          aria-label="বন্ধ করি, নদীতে ফিরি"
          className={buttonClass("icon")}
        >
          <CloseIcon className="size-7" />
        </Link>
        <ProgressBeads
          steps={STAGES.map((s) => STAGE_LABELS[s])}
          current={STAGES.indexOf(stage)}
          label="পাঠের ধাপ"
        />
        <SoundToggle />
      </header>

      <div
        data-category-theme={categoryFor(game).theme}
        className="category-divider border-b-2 pb-2 text-center"
      >
        <CategoryLabel category={categoryFor(game)} />
      </div>

      {stage === "start" && (
        <section className="flex flex-1 flex-col items-center gap-4 text-center">
          <ListenPicture audio={content.intro.audio} className="w-full max-w-64 rounded-card">
            <Scene game={game.id} className="w-full rounded-card shadow-soft">
              <img
                src={content.intro.image}
                alt=""
                width={640}
                height={640}
                fetchPriority="high"
                className="aspect-square w-full object-cover"
              />
            </Scene>
          </ListenPicture>
          <h1 className="type-display leading-snug">{game.title}</h1>
          {game.lessons.length > 1 && content.lessonTitle && (
            <Chip className="type-body font-bold">
              পাঠ {toBn(lessonIndex + 1)} / {toBn(game.lessons.length)}: {content.lessonTitle}
            </Chip>
          )}
          <p className="type-body text-xl">{content.intro.text}</p>
          <ListenButton audio={content.intro.audio} label="শুনি" />
          <Button onClick={() => goTo("learn")} className="mt-auto">
            শুরু করি
          </Button>
        </section>
      )}

      {stage === "learn" && (
        <Learn
          steps={content.steps}
          extras={content.extras}
          garden={game.garden === true}
          onDone={() => goTo("play")}
        />
      )}

      {stage === "play" && round && (
        <section className="flex flex-col gap-4">
          <Card
            tone="river-light"
            className="flex flex-col items-center gap-2 p-4 text-center shadow-none"
          >
            <Chip tone="card">
              খেলা {toBn(roundIndex + 1)} / {toBn(content.rounds.length)}
            </Chip>
            <p className="type-body font-semibold">{content.playIntro.text}</p>
            <ListenButton audio={content.playIntro.audio} label="শুনি" tone="card" />
          </Card>
          {content.reward && (
            <button
              type="button"
              onClick={() => sayReward(content.reward?.label ?? "")}
              className={cn(
                "flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-card bg-card px-4 py-3 text-center text-xl font-bold shadow-soft",
                pictureTap,
              )}
              data-testid="reward"
            >
              {content.reward.label}:
              <span aria-hidden className="flex flex-wrap items-center justify-center gap-0.5">
                {roundIndex === 0
                  ? "…"
                  : Array.from({ length: roundIndex }, (_, i) => (
                      <StarIcon key={i} className="size-6 text-dawn-deep" />
                    ))}
              </span>
              <span className="sr-only">{toBn(roundIndex)}টি</span>
            </button>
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
          {round.type === "pick" && (
            <PickRound key={round.id} round={round} isLast={lastRound} onDone={roundDone} />
          )}
          {round.type === "listen" && (
            <ListenRound key={round.id} round={round} isLast={lastRound} onDone={roundDone} />
          )}
          {round.type === "qibla" && (
            <QiblaRound key={round.id} round={round} isLast={lastRound} onDone={roundDone} />
          )}
          {round.type === "match" && (
            <MatchRound key={round.id} round={round} isLast={lastRound} onDone={roundDone} />
          )}
          {round.type === "colour" && (
            <ColourRound key={round.id} round={round} isLast={lastRound} onDone={roundDone} />
          )}
          {round.type === "maze" && (
            <MazeRound key={round.id} round={round} isLast={lastRound} onDone={roundDone} />
          )}
          {round.type === "find" && (
            <FindRound key={round.id} round={round} isLast={lastRound} onDone={roundDone} />
          )}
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

      {/* The reward: stars light up one by one and the lantern glows. Soft light, nothing flashes. */}
      {stage === "score" && result && (
        <section className="flex flex-1 flex-col items-center gap-4 text-center">
          <button
            type="button"
            data-testid="score-stars"
            onClick={() => playNarration(`stars-${Math.max(0, Math.min(3, result.stars))}`)}
            className={cn("rounded-card", pictureTap)}
          >
            <Stars count={result.stars} size="lg" animate />
          </button>
          <div className="relative">
            <span
              aria-hidden
              className="animate-lantern-light absolute inset-0 rounded-full bg-dawn blur-xl"
            />
            <Noor className="relative w-32" />
          </div>
          <h1 className="type-display leading-snug">মাশাআল্লাহ! তুমি পারলে।</h1>
          <p className="type-title text-river-deep">আলহামদুলিল্লাহ! তুমি খুব সুন্দর শিখেছ।</p>
          <Card className="px-6 py-4 text-xl font-semibold">
            তোমার স্কোর: <span className="type-display text-river-deep">{toBn(result.score)}</span>{" "}
            / {toBn(total)}
          </Card>
          <ListenButton audio="score" label="শুনি" />
          <Button onClick={() => goTo("real")} className="mt-auto">
            এরপর
          </Button>
        </section>
      )}

      {stage === "real" && (
        <section className="flex flex-1 flex-col gap-4">
          <Card
            tone="dawn-light"
            className="flex flex-1 flex-col items-center justify-center gap-5 px-6 py-8 text-center"
          >
            <ListenPicture
              audio={content.realLife.audio}
              className={cn(
                "flex size-36 items-center justify-center rounded-full border-4 border-card",
                gameTone(game.id),
              )}
            >
              <GameIcon id={game.id} className="size-24" />
            </ListenPicture>
            <h1 className="type-title">এখন বাস্তবে করো</h1>
            <p className="type-title leading-relaxed text-ink">{content.realLife.text}</p>
            <ListenButton audio={content.realLife.audio} label="শুনি" tone="card" />
            <div aria-live="polite">
              {showing && <p className="type-body font-semibold">{REAL_SHOW}</p>}
            </div>
          </Card>
          {showing ? (
            <Link to="/" onClick={() => stopNarration()} className={buttonClass("primary")}>
              নদীতে ফিরি
            </Link>
          ) : (
            <Button
              onClick={() => {
                setShowing(true);
                playNarration("real-show");
              }}
            >
              আব্বু-আম্মুকে দেখাব
            </Button>
          )}
        </section>
      )}
    </main>
  );
}
