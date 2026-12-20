import { Link } from "@tanstack/react-router";
import noor from "@/assets/noor.webp";
import type { GameMeta } from "@/games/types";
import type { Progress } from "@/lib/progress";
import { toBn } from "@/lib/bangla";
import { cn } from "@/lib/utils";
import { Chip } from "./Chip";
import { GameIcon, gameTone } from "./GameIcon";
import { Stars } from "./Stars";

const ROW = 136;
/** Where the river bends, in percent of the island's width: left bank, then right bank. */
const BANK = 22;

/** How far the river runs past the landings, so it reaches the island's top and bottom edges. */
const OVERFLOW = 120;

function riverPath(count: number): string {
  const height = count * ROW;
  const points: [number, number][] = [
    [50, -OVERFLOW],
    [50, -ROW / 4],
    ...Array.from({ length: count }, (_, i): [number, number] => [
      i % 2 === 0 ? BANK : 100 - BANK,
      i * ROW + ROW / 2,
    ]),
    [50, height + ROW / 4],
    [50, height + OVERFLOW],
  ];
  return points.reduce((d, [x, y], i) => {
    const previous = points[i - 1];
    if (!previous) return `M${x} ${y}`;
    const mid = (previous[1] + y) / 2;
    return `${d} C${previous[0]} ${mid} ${x} ${mid} ${x} ${y}`;
  }, "");
}

/** The boat with Noor's lantern, floating beside today's landing. */
function NoorBoat() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-full z-10 -translate-x-1/2 -translate-y-1/2"
    >
      <span className="animate-kid-float flex flex-col items-center">
        <img
          src={noor}
          alt=""
          width={512}
          height={512}
          loading="lazy"
          className="-mb-3 size-12"
          draggable={false}
        />
        <svg viewBox="0 0 64 24" className="w-16">
          <path
            d="M2 3c7 12 17 18 30 18S55 15 62 3C52 7 42 9 32 9S12 7 2 3Z"
            className="fill-dawn"
          />
          <path
            d="M2 3c10 4 20 6 30 6s20-2 30-6c-9 7-19 10-30 10S11 10 2 3Z"
            className="fill-dawn-deep"
            opacity=".5"
          />
        </svg>
      </span>
    </span>
  );
}

/**
 * One island of the home map. The river winds from bank to bank and every game is a landing
 * ("ঘাট") on it. Nothing is ever locked: every landing opens its game. The river leaves the
 * island at the middle of its top and bottom edges, where the page's own river carries it on.
 */
export function Island({
  title,
  games,
  progress,
  todayId,
}: {
  title: string;
  games: GameMeta[];
  progress: Progress;
  todayId: string | undefined;
}) {
  const headingId = `island-${games[0]?.id ?? "x"}`;
  return (
    <section
      aria-labelledby={headingId}
      className="relative overflow-hidden rounded-[40px] border-2 border-paddy-light bg-[color-mix(in_oklab,var(--paddy-light)_60%,var(--sand))] pb-6 pt-5"
    >
      <h2 id={headingId} className="relative z-10 px-4 text-center">
        <Chip tone="river" className="px-5 py-2 text-lg leading-snug">
          {title}
        </Chip>
      </h2>
      <div className="relative mt-2" style={{ height: games.length * ROW }}>
        <svg
          viewBox={`0 0 100 ${games.length * ROW}`}
          preserveAspectRatio="none"
          aria-hidden
          className="absolute inset-0 size-full overflow-visible"
        >
          <path
            d={riverPath(games.length)}
            fill="none"
            className="stroke-sky"
            strokeWidth="46"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            opacity=".55"
          />
          <path
            d={riverPath(games.length)}
            fill="none"
            className="river-ripple stroke-card"
            strokeWidth="3"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            opacity=".9"
          />
        </svg>
        <ul className="relative">
          {games.map((game, i) => {
            const stars = progress.games[game.id]?.bestStars ?? 0;
            const left = i % 2 === 0;
            const today = game.id === todayId;
            const body = (
              <>
                <span
                  className={cn(
                    "flex size-[88px] shrink-0 items-center justify-center rounded-full border-4",
                    gameTone(game.id),
                    stars > 0 ? "border-dawn" : "border-card",
                    "chunky [--ledge:var(--river-deep)]",
                    today && "animate-ghat-glow",
                  )}
                  style={
                    left
                      ? { marginLeft: `calc(${BANK}% - 44px)` }
                      : { marginRight: `calc(${BANK}% - 44px)` }
                  }
                  data-done={stars > 0}
                >
                  <GameIcon id={game.id} className="size-14" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-button bg-card px-2 py-2 text-center shadow-soft">
                  <span className="type-body font-bold leading-snug text-ink">{game.title}</span>
                  <Stars count={stars} size="sm" />
                </span>
              </>
            );
            const row = cn("flex h-full items-center gap-2 px-3", !left && "flex-row-reverse");
            return (
              <li key={game.id} className="relative" style={{ height: ROW }} data-today={today}>
                <Link
                  to="/games/$gameId"
                  params={{ gameId: game.id }}
                  className={cn(
                    row,
                    "rounded-card focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-ring/40",
                  )}
                >
                  {body}
                </Link>
                {today && <NoorBoat />}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
