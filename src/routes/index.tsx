import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { GoodbyeCard } from "@/components/game/Goodbye";
import { bigButtonClass } from "@/components/kid/BigButton";
import { ListenButton } from "@/components/kid/ListenButton";
import { Noor } from "@/components/kid/Noor";
import { Stars } from "@/components/kid/Stars";
import { GAMES, TODAYS_LESSON_ID, findGame } from "@/games/registry";
import { useProgress } from "@/hooks/use-progress";
import { DAILY_LESSON_LIMIT, canPlayToday, lessonsDoneToday } from "@/lib/progress";
import { toBn } from "@/lib/bangla";
import { cn } from "@/lib/utils";

const TITLE = "নূরের পাঠশালা — ছোটদের ইসলামিক শেখার খেলা";
const DESCRIPTION =
  "৪–৮ বছরের বাংলাভাষী মুসলিম শিশুদের জন্য খেলতে খেলতে শেখা: ওযু, নামাজ, দোয়া, আদব। বিজ্ঞাপন নেই, বাদ্যযন্ত্র নেই।";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const { progress, today, ready } = useProgress();
  const lesson = findGame(TODAYS_LESSON_ID);
  const done = lessonsDoneToday(progress, today);
  const restTime = ready && !canPlayToday(progress, today);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 px-4 pb-12 pt-6">
      <header className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
        <Noor className="w-28" priority />
        <div className="relative rounded-[2rem] rounded-bl-lg bg-card p-4 shadow-soft">
          <h1 className="text-2xl font-extrabold leading-snug">আসসালামু আলাইকুম, বন্ধু!</h1>
          <p className="text-lg">আমি নূর। চলো, আজ একসাথে শিখি, ইনশাআল্লাহ।</p>
          <ListenButton audio="home-salam" className="mt-2 min-h-12 px-5 text-lg" />
        </div>
      </header>

      <section aria-labelledby="today" className="flex flex-col gap-3">
        <div className="flex items-end justify-between gap-2">
          <h2 id="today" className="text-2xl font-extrabold">
            আজকের পাঠ
          </h2>
          {ready && (
            <p className="text-base font-semibold text-muted-foreground">
              আজ {toBn(DAILY_LESSON_LIMIT)}টির মধ্যে {toBn(Math.min(done, DAILY_LESSON_LIMIT))}টি শেষ
            </p>
          )}
        </div>
        {restTime ? (
          <GoodbyeCard />
        ) : (
          lesson?.content && (
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-[2rem] bg-primary p-4 text-primary-foreground shadow-soft">
              <img src={lesson.content.intro.image} alt="" width={640} height={640} className="size-28 rounded-3xl object-cover" />
              <div className="flex min-w-0 flex-col gap-2">
                <h3 className="text-3xl font-extrabold leading-tight">{lesson.title}</h3>
                <p className="text-lg">{lesson.tagline}</p>
                <Link to="/games/$gameId" params={{ gameId: lesson.id }} className={bigButtonClass("sun", "min-h-14 text-xl")}>
                  শুরু করি
                </Link>
              </div>
            </div>
          )
        )}
      </section>

      <section aria-labelledby="games" className="flex flex-col gap-3">
        <h2 id="games" className="text-2xl font-extrabold">
          সব খেলা
        </h2>
        <ul className="grid grid-cols-2 gap-3">
          {GAMES.map((game) => {
            const open = Boolean(game.content) && !restTime;
            const stars = progress.games[game.id]?.bestStars ?? 0;
            const body = (
              <>
                <span className="text-5xl" aria-hidden>
                  {game.emoji}
                </span>
                <span className="text-xl font-extrabold leading-tight">{game.title}</span>
                {game.content ? (
                  <Stars count={stars} size="sm" />
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-card/80 px-3 py-1 text-sm font-bold text-muted-foreground">
                    <Lock className="size-3.5" aria-hidden /> শীঘ্রই আসছে
                  </span>
                )}
              </>
            );
            const tile = cn("flex h-full min-h-40 flex-col items-center justify-center gap-2 rounded-[2rem] p-3 text-center", game.tile);
            return (
              <li key={game.id}>
                {open ? (
                  <Link
                    to="/games/$gameId"
                    params={{ gameId: game.id }}
                    className={cn(tile, "shadow-soft transition-transform active:scale-95 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40")}
                  >
                    {body}
                  </Link>
                ) : (
                  <div className={cn(tile, !game.content && "opacity-70")}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <footer className="text-center text-sm text-muted-foreground">বিজ্ঞাপন নেই · বাদ্যযন্ত্র নেই · স্কোর শুধু এই ডিভাইসে থাকে</footer>
    </main>
  );
}
