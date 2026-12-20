import { createFileRoute, Link } from "@tanstack/react-router";
import { buttonClass } from "@/components/kid/Button";
import { Card } from "@/components/kid/Card";
import { ListenButton } from "@/components/kid/ListenButton";
import { Noor } from "@/components/kid/Noor";
import { Island } from "@/components/kid/RiverMap";
import { PolicyLinks } from "@/components/kid/SiteFooter";
import { GAMES, lessonFor, todaysGame } from "@/games/registry";
import { useProgress } from "@/hooks/use-progress";
import { islandsOf } from "@/lib/collection";
import { OG_IMAGE, seo } from "@/lib/seo";
import { HOME_OG_TITLE, HOME_TITLE, SITE } from "@/lib/site";

const TITLE = HOME_TITLE;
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
        <div className="relative flex flex-col gap-6 pb-10">
          <span
            aria-hidden
            data-testid="river-run"
            className="absolute bottom-6 left-1/2 top-10 w-[46px] -translate-x-1/2 bg-sky/55"
          />
          {islandsOf(GAMES).map((island) => (
            <Island
              key={island.title}
              title={island.title}
              games={island.games}
              progress={progress}
              todayId={lesson?.id}
            />
          ))}
        </div>

        <footer
          data-testid="river-mouth"
          className="relative -mx-4 -mt-6 flex flex-col items-center gap-1 bg-sky/55 px-4 pb-28 pt-3 text-center text-ink"
        >
          <svg
            viewBox="0 0 100 24"
            preserveAspectRatio="none"
            aria-hidden
            className="absolute inset-x-0 bottom-full h-6 w-full fill-sky opacity-55"
          >
            <path d="M0 24V14C22 10 38 0 50 0s28 10 50 14v10Z" />
          </svg>
          <p className="type-small font-semibold">
            বিজ্ঞাপন নেই · বাদ্যযন্ত্র নেই · স্কোর শুধু এই ডিভাইসে
          </p>
          <PolicyLinks />
        </footer>
      </main>
    </div>
  );
}
