import { createFileRoute, Link } from "@tanstack/react-router";
import { speakWord } from "@/lib/word-clips";
import { GameIcon, gameTone } from "@/components/kid/GameIcon";
import { ArrowIcon } from "@/components/kid/Icons";
import { PolicyLinks } from "@/components/kid/SiteFooter";
import { GAMES } from "@/games/registry";
import { storyGames } from "@/lib/collection";
import { OG_IMAGE, seo } from "@/lib/seo";
import { pageTitle } from "@/lib/site";
import { cn } from "@/lib/utils";

const TITLE = pageTitle("গল্প শুনি");
const DESCRIPTION = "শান্ত সন্ধ্যায় বাংলায় গল্প শোনার খেলা। শুধু কণ্ঠ, কোনো বাদ্যযন্ত্র নেই।";

export const Route = createFileRoute("/listen")({
  head: () => seo({ title: TITLE, description: DESCRIPTION, path: "/listen", image: OG_IMAGE }),
  component: ListenPage,
});

const SPARK = "M0 -8C1 -2 2 -1 8 0C2 1 1 2 0 8C-1 2 -2 1 -8 0C-2 -1 -1 -2 0 -8Z";

function ListenPage() {
  const stories = storyGames(GAMES);

  return (
    <div className="relative min-h-[calc(100dvh-5rem)] overflow-hidden bg-linear-to-b from-dusk-deep via-dusk to-dusk text-card">
      {/* Evening sky: a quiet moon and a few slow stars. */}
      <svg
        viewBox="0 0 400 200"
        aria-hidden
        className="kid-motion pointer-events-none absolute inset-x-0 top-0 w-full"
      >
        <circle cx="318" cy="64" r="36" className="fill-dawn-light" />
        <circle cx="334" cy="54" r="33" className="fill-dusk-deep" />
        {[
          [60, 40, 0],
          [150, 84, 1.2],
          [230, 30, 2.1],
          [40, 130, 0.6],
        ].map(([x, y, delay]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(0.9)`}>
            <path
              d={SPARK}
              className="scene-star fill-dawn-light"
              style={{ animationDelay: `${delay}s` }}
            />
          </g>
        ))}
      </svg>

      <main className="relative mx-auto flex w-full max-w-md flex-col gap-5 px-4 pb-32 pt-8">
        <div className="pr-28">
          <h1 className="type-display leading-tight">গল্প শুনি</h1>
          <p className="mt-1 type-body text-dusk-light">চুপটি করে বসো, গল্প শোনো।</p>
        </div>

        <ul className="mt-6 flex flex-col gap-4">
          {stories.map((game) => (
            <li key={game.id}>
              <Link
                to="/games/$gameId"
                params={{ gameId: game.id }}
                onClick={() => speakWord(game.title)}
                className="chunky grid min-h-28 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-card bg-card p-4 text-ink [--ledge:var(--dusk-light)] focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-dawn"
              >
                <span
                  className={cn(
                    "flex size-20 items-center justify-center rounded-full",
                    gameTone(game.id),
                  )}
                >
                  <GameIcon id={game.id} className="size-14" />
                </span>
                <span className="min-w-0">
                  <span className="block type-title leading-snug">{game.title}</span>
                  <span className="block type-body text-soft-ink">{game.tagline}</span>
                </span>
                <ArrowIcon className="size-7 text-river" />
              </Link>
            </li>
          ))}
        </ul>

        <footer className="mt-10 text-dusk-light">
          <PolicyLinks />
        </footer>
      </main>
    </div>
  );
}
