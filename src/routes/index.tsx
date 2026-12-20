import { createFileRoute, Link } from "@tanstack/react-router";
import { GoodbyeCard } from "@/components/game/Goodbye";
import { buttonClass } from "@/components/kid/Button";
import { Card } from "@/components/kid/Card";
import { Chip } from "@/components/kid/Chip";
import { ListenButton } from "@/components/kid/ListenButton";
import { Noor } from "@/components/kid/Noor";
import { Island } from "@/components/kid/RiverMap";
import { GAMES, lessonFor, todaysGame } from "@/games/registry";
import { useProgress } from "@/hooks/use-progress";
import { islandsOf } from "@/lib/collection";
import { DAILY_LESSON_LIMIT, canPlayToday, lessonsDoneToday } from "@/lib/progress";
import { toBn } from "@/lib/bangla";

const TITLE = "ইকরা নৌকা — ছোটদের ইসলামি শেখার খেলা";
const DESCRIPTION =
  "ছোটদের জন্য বাংলায় ইসলামি শেখার খেলা: ওযু, নামাজ, সূরা, দোয়া, আদব আর আরবি পড়ার প্রস্তুতি। শুধু কণ্ঠ, কোনো বাদ্যযন্ত্র নেই।";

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
  const playsById = Object.fromEntries(
    Object.entries(progress.games).map(([id, record]) => [id, record.plays]),
  );
  // `today` is empty until the device's saved progress has been read.
  const dayNumber = today ? Math.floor(Date.parse(today) / 86_400_000) : 0;
  const lesson = todaysGame(playsById, dayNumber);
  const lessonContent = lesson && lessonFor(lesson, playsById[lesson.id] ?? 0);
  const done = lessonsDoneToday(progress, today);
  const restTime = ready && !canPlayToday(progress, today);

  return (
    <div className="relative overflow-hidden bg-linear-to-b from-sky-light via-sand to-sand">
      {/* Morning sky: clouds drift slowly and stand still when motion is reduced. */}
      <svg
        viewBox="0 0 400 120"
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-28 w-full fill-card"
      >
        <g className="scene-cloud">
          <ellipse cx="70" cy="34" rx="34" ry="12" />
          <ellipse cx="92" cy="24" rx="20" ry="12" />
        </g>
        <g className="scene-cloud" style={{ animationDelay: "-11s" }} opacity=".8">
          <ellipse cx="300" cy="62" rx="28" ry="10" />
          <ellipse cx="282" cy="54" rx="16" ry="10" />
        </g>
      </svg>

      <main className="relative mx-auto flex w-full max-w-md flex-col gap-6 px-4 pb-32 pt-5">
        <section className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
          <Noor className="w-20" priority />
          <Card className="rounded-bl-lg p-4">
            <h1 className="text-xl font-bold leading-snug">আসসালামু আলাইকুম, বন্ধু!</h1>
            <p className="type-body">আমি নূর। চলো, আজ একসাথে শিখি, ইনশাআল্লাহ।</p>
            <ListenButton audio="home-salam" className="mt-2" />
          </Card>
        </section>

        <section aria-labelledby="today" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="today" className="type-title">
              আজকের পাঠ
            </h2>
            {ready && (
              <Chip tone="card">
                আজ {toBn(DAILY_LESSON_LIMIT)}টির মধ্যে {toBn(Math.min(done, DAILY_LESSON_LIMIT))}টি
                শেষ
              </Chip>
            )}
          </div>
          {restTime ? (
            <GoodbyeCard />
          ) : (
            lesson &&
            lessonContent && (
              <Card tone="river" className="flex flex-col gap-4">
                <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
                  <img
                    src={lessonContent.intro.image}
                    alt=""
                    width={640}
                    height={640}
                    className="size-24 rounded-button object-cover"
                  />
                  <div className="min-w-0">
                    <h3 className="type-title leading-snug">{lesson.title}</h3>
                    <p className="type-body">{lesson.tagline}</p>
                  </div>
                </div>
                <Link
                  to="/games/$gameId"
                  params={{ gameId: lesson.id }}
                  className={buttonClass("primary")}
                >
                  শুরু করি
                </Link>
              </Card>
            )
          )}
        </section>

        {islandsOf(GAMES).map((island) => (
          <Island
            key={island.title}
            title={island.title}
            games={island.games}
            progress={progress}
            todayId={restTime ? undefined : lesson?.id}
            open={!restTime}
          />
        ))}

        <footer className="text-center type-small text-soft-ink">
          বিজ্ঞাপন নেই · বাদ্যযন্ত্র নেই · স্কোর শুধু এই ডিভাইসে
        </footer>
      </main>
    </div>
  );
}
