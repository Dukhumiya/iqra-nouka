import { Link } from "@tanstack/react-router";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { prefersCalm } from "@/lib/settings";
import { speakWord } from "@/lib/word-clips";
import noor from "@/assets/noor.webp";
import type { GameMeta } from "@/games/types";
import type { Progress } from "@/lib/progress";
import { categoryFor, type Category } from "@/games/categories";
import { cn } from "@/lib/utils";
import { CategoryIcon } from "./CategoryLabel";
import { GameIcon, gameTone } from "./GameIcon";
import { Stars } from "./Stars";

const ROW = 136;
/** Where the river bends, in percent of the island's width: left bank, then right bank. */
const BANK = 22;

/** Room above the first landing, where the river comes out from under the banner. */
const LEAD = 36;
/** How far the river starts under the banner and runs past the island's lower edge. */
const UNDER_BANNER = 16;
const PAST_EDGE = 27;
/** The crossing between two islands, and where its bend sits. */
const JOIN = 112;
const MOUTH = 104;

type Point = [number, number];

/** A river through the points, always flowing straight down where two pieces meet. */
function flow(points: Point[]): string {
  return points.reduce((d, [x, y], i) => {
    const previous = points[i - 1];
    if (!previous) return `M${x} ${y}`;
    const mid = (previous[1] + y) / 2;
    return `${d} C${previous[0]} ${mid} ${x} ${mid} ${x} ${y}`;
  }, "");
}

/** From under the banner, bank to bank past every landing, out at the middle of the lower edge. */
function riverPath(count: number): string {
  return flow([
    [50, -UNDER_BANNER],
    ...Array.from({ length: count }, (_, i): Point => [
      i % 2 === 0 ? BANK : 100 - BANK,
      LEAD + i * ROW + ROW / 2,
    ]),
    [50, LEAD + count * ROW + PAST_EDGE],
  ]);
}

/**
 * The one look of the river everywhere on the map: the same water, width and white ripple line.
 * The water is an opaque colour, so pieces that overlap where they meet leave no seam.
 */
function RiverStroke({ d, ripple = d }: { d: string; ripple?: string }) {
  return (
    <>
      <path
        d={d}
        fill="none"
        className="stroke-water"
        strokeWidth="46"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={ripple}
        fill="none"
        className="river-ripple stroke-card"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="4 20"
        vectorEffect="non-scaling-stroke"
        opacity=".75"
      />
    </>
  );
}

/** One watcher for every landing on the map: an icon moves only while its landing is on screen. */
let landingWatch: IntersectionObserver | undefined;

function watchLanding(landing: Element): () => void {
  if (typeof IntersectionObserver === "undefined") {
    landing.setAttribute("data-awake", "");
    return () => {};
  }
  landingWatch ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) entry.target.toggleAttribute("data-awake", entry.isIntersecting);
    },
    { rootMargin: "100px" },
  );
  landingWatch.observe(landing);
  return () => landingWatch?.unobserve(landing);
}

/** Seconds a landing's icon waits, so the icons on the map take turns. */
export function landingDelay(index: number): number {
  return Math.round(((index * 0.7) % 6) * 10) / 10;
}

/** A game's place on the river. A touch or a hovering mouse plays its icon's movement once, at once. */
function Landing({
  index,
  today,
  children,
}: {
  index: number;
  today: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const left = useRef(0);
  useEffect(() => (ref.current ? watchLanding(ref.current) : undefined), []);
  const playNow = () => {
    const landing = ref.current;
    if (!landing || landing.classList.contains("gi-now") || prefersCalm()) return;
    left.current = landing.querySelectorAll(".gi").length;
    if (left.current > 0) landing.classList.add("gi-now");
  };
  const rest = () => ref.current?.classList.remove("gi-now");
  return (
    <li
      ref={ref}
      className="relative"
      style={{ height: ROW, "--gi-delay": `${landingDelay(index)}s` } as CSSProperties}
      data-today={today}
      data-landing
      onPointerDown={playNow}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") playNow();
      }}
      onPointerLeave={rest}
      onAnimationEnd={(event) => {
        if (!event.animationName.endsWith("-once")) return;
        left.current -= 1;
        if (left.current <= 0) rest();
      }}
    >
      {children}
    </li>
  );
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
 * ("ঘাট") on it. Nothing is ever locked: every landing opens its game. The river comes out from under
 * the banner and leaves at the middle of the lower edge, where `RiverJoin` carries it on.
 */
export function Island({
  title,
  games,
  progress,
  todayId,
  category,
  firstIndex = 0,
}: {
  title: string;
  games: GameMeta[];
  progress: Progress;
  todayId: string | undefined;
  category?: Category;
  /** How many landings the islands above this one hold; keeps the icons' turns going down the map. */
  firstIndex?: number;
}) {
  const headingId = `island-${games[0]?.id ?? "x"}`;
  const appearance =
    category ??
    (games[0]
      ? categoryFor(games[0])
      : { title, description: "খেলতে খেলতে শিখি", theme: "daily" as const });
  return (
    <section
      aria-labelledby={headingId}
      data-category-theme={appearance.theme}
      className="category-island relative rounded-[40px] border-2 pb-6 pt-4"
    >
      <div className="category-banner relative z-10 mx-3 -mt-8 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-card px-4 py-4">
        <div className="min-w-0">
          <h2 id={headingId} className="text-[1.4rem] font-bold leading-snug">
            {title}
          </h2>
          <p className="mt-1 type-small font-semibold leading-snug">{appearance.description}</p>
        </div>
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-card">
          <CategoryIcon theme={appearance.theme} className="size-11" />
        </span>
      </div>
      <div className="relative" style={{ height: LEAD + games.length * ROW }}>
        <svg
          viewBox={`0 0 100 ${LEAD + games.length * ROW}`}
          preserveAspectRatio="none"
          aria-hidden
          data-testid="island-river"
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
        >
          <RiverStroke d={riverPath(games.length)} />
        </svg>
        <ul className="relative" style={{ paddingTop: LEAD }}>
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
                    "chunky category-landing",
                    today && "animate-ghat-glow",
                  )}
                  style={
                    left
                      ? { marginLeft: `calc(${BANK}% - 44px)` }
                      : { marginRight: `calc(${BANK}% - 44px)` }
                  }
                  data-done={stars > 0}
                >
                  <GameIcon id={game.id} className="size-14" animated />
                </span>
                <span className="category-card-line flex min-w-0 flex-1 flex-col items-center gap-1 rounded-button bg-card px-2 py-2 text-center shadow-soft">
                  <span className="type-body font-bold leading-snug text-ink">{game.title}</span>
                  <Stars count={stars} size="sm" />
                </span>
              </>
            );
            const row = cn("flex h-full items-center gap-2 px-3", !left && "flex-row-reverse");
            return (
              <Landing key={game.id} index={firstIndex + i} today={today}>
                <Link
                  to="/games/$gameId"
                  params={{ gameId: game.id }}
                  onClick={() => speakWord(game.title)}
                  className={cn(
                    row,
                    "rounded-card focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-ring/40",
                  )}
                >
                  {body}
                </Link>
                {today && <NoorBoat />}
              </Landing>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/**
 * The river between two islands, or (`final`) from the last island down into the footer's water.
 * It starts and ends at the middle, flowing straight down, exactly where the islands' rivers do,
 * and bends softly around the flag that marks a new category.
 */
export function RiverJoin({ final = false }: { final?: boolean }) {
  const height = final ? MOUTH : JOIN;
  const bend: Point[] = final
    ? [
        [50, -3],
        [57, 32],
        [50, 66],
        [50, height + 8],
      ]
    : [
        [50, -3],
        [38, height * 0.48],
        [50, height + 3],
      ];
  // The ripple line fades out before the footer's water instead of being cut at its edge.
  const ripple = final ? flow(bend.slice(0, 3)) : flow(bend);
  return (
    <div
      aria-hidden
      data-testid="river-run"
      className="pointer-events-none relative z-[1] shrink-0"
      style={{ height }}
    >
      <svg
        viewBox={`0 0 100 ${height}`}
        preserveAspectRatio="none"
        className="absolute inset-0 size-full overflow-visible"
      >
        <RiverStroke d={flow(bend)} ripple={ripple} />
      </svg>
      {!final && (
        <svg viewBox="0 0 48 64" className="absolute left-[60%] top-7 w-9">
          <path
            d="M24 6v51M13 59h22"
            className="stroke-river-deep"
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M24 7h19l-5 9 5 9H24Z"
            className="fill-dawn stroke-dawn-deep"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
}
