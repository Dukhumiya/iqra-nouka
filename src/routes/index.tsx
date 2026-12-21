import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef } from "react";
import { buttonClass } from "@/components/kid/Button";
import { Card } from "@/components/kid/Card";
import { ListenButton } from "@/components/kid/ListenButton";
import { Noor } from "@/components/kid/Noor";
import { Island, RiverJoin } from "@/components/kid/RiverMap";
import { RiverTide } from "@/components/kid/RiverTide";
import { PolicyLinks } from "@/components/kid/SiteFooter";
import { GAMES, lessonFor, todaysGame } from "@/games/registry";
import { useProgress } from "@/hooks/use-progress";
import { islandsOf } from "@/lib/collection";
import { OG_IMAGE, seo } from "@/lib/seo";
import { HOME_OG_TITLE, HOME_TITLE, SITE } from "@/lib/site";

const TITLE = HOME_TITLE;
/** The three promises at the foot of the home page. */
const PROMISES = ["বিজ্ঞাপন নেই", "বাদ্যযন্ত্র নেই", "স্কোর শুধু এই ডিভাইসে"];
const DESCRIPTION = SITE.descriptionBn;

/** What search engines are told about the app. Facts only: no ratings, reviews or endorsements. */
const APP_SCHEMA = {
  "@context": "https://schema.org",
  "@type": ["WebApplication", "EducationalApplication"],
  name: SITE.nameBn,
  alternateName: SITE.nameEn,
  url: SITE.url,
  description: SITE.descriptionBn,
  inLanguage: ["bn", "ar"],
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any (web browser)",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: 0, priceCurrency: "BDT" },
  audience: {
    "@type": "EducationalAudience",
    educationalRole: "student",
    audienceType: "শিশু (৩ থেকে ১২ বছর)",
  },
};

export const Route = createFileRoute("/")({
  head: () => ({
    ...seo({
      title: TITLE,
      description: DESCRIPTION,
      path: "/",
      image: OG_IMAGE,
      ogTitle: HOME_OG_TITLE,
      ogDescription: SITE.descriptionEn,
    }),
    scripts: [{ type: "application/ld+json", children: JSON.stringify(APP_SCHEMA) }],
  }),
  component: Index,
});

function Index() {
  const mouth = useRef<HTMLElement>(null);
  const { progress, today } = useProgress();
  const playsById = Object.fromEntries(
    Object.entries(progress.games).map(([id, record]) => [id, record.plays]),
  );
  // `today` is empty until the device's saved progress has been read.
  const dayNumber = today ? Math.floor(Date.parse(today) / 86_400_000) : 0;
  const lesson = todaysGame(playsById, dayNumber);
  const lessonContent = lesson && lessonFor(lesson, playsById[lesson.id] ?? 0);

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

      <main className="relative mx-auto flex w-full max-w-md flex-col gap-6 px-4 pt-5">
        <section className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
          <Noor className="w-20" priority />
          <Card className="rounded-bl-lg p-4">
            <h1 className="text-xl font-bold leading-snug">আসসালামু আলাইকুম, বন্ধু!</h1>
            <p className="type-body">আমি নূর। চলো, আজ একসাথে শিখি, ইনশাআল্লাহ।</p>
            <ListenButton audio="home-salam" className="mt-2" />
          </Card>
        </section>

        <section aria-labelledby="today" className="flex flex-col gap-3">
          <h2 id="today" className="type-title">
            আজ কী খেলবে?
          </h2>
          {
            /* Only a suggestion: every game below is open all the time. */
            lesson && lessonContent && (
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
          }
        </section>

        {/* The river runs on between the islands and down into the water at the foot of the page. */}
        <div className="relative flex flex-col pt-6">
          {islandsOf(GAMES).map((island, index, islands) => (
            <div key={island.title}>
              {index > 0 && <RiverJoin />}
              <Island
                title={island.title}
                category={island}
                games={island.games}
                progress={progress}
                todayId={lesson?.id}
                firstIndex={islands
                  .slice(0, index)
                  .reduce((n, before) => n + before.games.length, 0)}
              />
            </div>
          ))}
          <RiverJoin final />
        </div>
      </main>

      {/* The mouth of the river: one wide water across the page, running down to the tab bar. */}
      <footer
        ref={mouth}
        data-testid="river-mouth"
        className="river-mouth relative px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-2 text-center text-ink"
      >
        <svg
          viewBox="0 0 100 32"
          preserveAspectRatio="none"
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-full -mb-px h-8 w-full fill-water"
        >
          <path d="M0 32V18C8 10 17 10 25 18S42 26 50 18S67 10 75 18S92 26 100 18V32Z" />
        </svg>
        <svg
          viewBox="0 0 220 36"
          aria-hidden
          className="pointer-events-none absolute bottom-full left-1/2 -mb-px h-9 w-[220px] -translate-x-1/2 fill-water"
        >
          <path d="M87 0h46c0 20 37 32 87 36H0C50 32 87 20 87 0Z" />
        </svg>
        <div className="tide-sink mx-auto flex w-full max-w-md flex-col items-center gap-2">
          <ul className="flex flex-wrap justify-center gap-2">
            {PROMISES.map((promise) => (
              <li
                key={promise}
                className="rounded-chip bg-card/70 px-3 py-1 type-small font-semibold"
              >
                {promise}
              </li>
            ))}
          </ul>
          <PolicyLinks />
        </div>
        <RiverTide mouth={mouth} />
      </footer>
    </div>
  );
}
