import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/kid/Card";
import { CategoryLabel } from "@/components/kid/CategoryLabel";
import { categoryFor } from "@/games/categories";
import { GameIcon, gameTone } from "@/components/kid/GameIcon";
import { StarIcon } from "@/components/kid/Icons";
import { Stars } from "@/components/kid/Stars";
import { GAMES } from "@/games/registry";
import { useProgress } from "@/hooks/use-progress";
import { toBn } from "@/lib/bangla";
import { collectionOf } from "@/lib/collection";
import { OG_IMAGE, seo } from "@/lib/seo";
import { pageTitle } from "@/lib/site";
import { cn } from "@/lib/utils";

const TITLE = pageTitle("আমার ঝুলি");
const DESCRIPTION = "প্রতিটি খেলা শেষ করলে একটি স্টিকার আর তারা জমে নৌকার ঝুলিতে।";

export const Route = createFileRoute("/collection")({
  head: () => seo({ title: TITLE, description: DESCRIPTION, path: "/collection", image: OG_IMAGE }),
  component: CollectionPage,
});

/** A sticker not earned yet is drawn as a dashed outline in the game's own colour: waiting, never locked. */
const OUTLINE: Record<string, string> = {
  "bg-sky-light": "border-sky",
  "bg-river-light": "border-river",
  "bg-lotus-light": "border-lotus",
  "bg-paddy-light": "border-paddy",
  "bg-dawn-light": "border-dawn",
};

/** "নৌকার ঝুলি": the boat's cloth bag, with the stars peeking out. */
function BagPicture() {
  return (
    <svg viewBox="0 0 120 96" aria-hidden className="w-36 shrink-0">
      <path
        d="M8 62c14 20 32 30 52 30s38-10 52-30c-16 7-34 10-52 10S24 69 8 62Z"
        className="fill-dawn"
      />
      <path
        d="M42 30h36c11 9 17 19 17 29 0 5-2 9-6 12-9 2-19 3-29 3s-20-1-29-3c-4-3-6-7-6-12 0-10 6-20 17-29Z"
        className="fill-river"
      />
      <path
        d="M44 14c4-4 10-3 16 1 6-4 12-5 16-1 3 3 1 9-3 15H47c-4-6-6-12-3-15Z"
        className="fill-river-deep"
      />
      <rect x="42" y="27" width="36" height="6" rx="3" className="fill-dawn-light" />
      <circle cx="60" cy="52" r="9" className="fill-dawn" />
    </svg>
  );
}

function CollectionPage() {
  const { progress, ready } = useProgress();
  const { stickers, totalStars, maxStars, earned } = collectionOf(GAMES, progress);

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 pb-32 pt-5">
      <Card tone="dawn-light" className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="type-title">আমার ঝুলি</h1>
          <p
            className="flex items-center gap-2 type-display leading-tight"
            data-testid="total-stars"
          >
            <StarIcon className="size-9 text-dawn-deep" />
            <span className="sr-only">মোট তারা:</span>
            {ready ? toBn(totalStars) : "·"}
            <span className="type-body text-soft-ink">/ {toBn(maxStars)}</span>
          </p>
          <p className="type-body">
            {toBn(GAMES.length)}টির মধ্যে {ready ? toBn(earned) : "·"}টি স্টিকার পেয়েছ
          </p>
        </div>
        <BagPicture />
      </Card>

      <ul className="grid grid-cols-2 gap-4">
        {stickers.map(({ game, stars }, index) => (
          <li key={game.id} className="contents">
            {(index === 0 ||
              categoryFor(stickers[index - 1]!.game).title !== categoryFor(game).title) && (
              <div
                data-category-theme={categoryFor(game).theme}
                className="category-divider col-span-2 border-b-2 pb-2 pt-2"
              >
                <h2>
                  <CategoryLabel category={categoryFor(game)} />
                </h2>
              </div>
            )}
            <Card
              data-category-theme={categoryFor(game).theme}
              className="category-card-line flex h-full flex-col items-center gap-2 p-4 text-center"
              data-testid="sticker"
              data-earned={stars > 0}
            >
              <span
                className={cn(
                  "flex size-24 items-center justify-center rounded-full border-4",
                  stars > 0
                    ? cn(gameTone(game.id), "border-dawn")
                    : cn("border-dashed", OUTLINE[gameTone(game.id)] ?? "border-dawn"),
                )}
              >
                <GameIcon id={game.id} className={cn("size-16", stars === 0 && "opacity-40")} />
              </span>
              <h3 className="type-body font-bold leading-snug">{game.title}</h3>
              {stars > 0 ? (
                <Stars count={stars} size="sm" />
              ) : (
                <p className="type-small font-semibold text-soft-ink">খেললেই পাবে</p>
              )}
            </Card>
          </li>
        ))}
      </ul>
      <p className="text-center type-body text-soft-ink">
        খেলা শেষ করলে স্টিকার রঙিন হয়, ইনশাআল্লাহ।
      </p>
    </main>
  );
}
