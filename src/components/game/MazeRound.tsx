import { useEffect, useMemo, useState } from "react";
import type { PlayRound } from "@/games/types";
import {
  DIRECTIONS,
  canSail,
  cellAt,
  cellKey,
  parseMaze,
  reachable,
  type Cell,
  type Direction,
} from "@/lib/freeplay";
import { playNarration } from "@/lib/narration";
import { ARROW_LABELS } from "@/lib/app-words";
import { speakWord } from "@/lib/word-clips";
import { cn } from "@/lib/utils";
import { RoundDone, RoundPrompt } from "./RoundDone";

type MazeData = Extract<PlayRound, { type: "maze" }>;

const ARROWS: { direction: Direction; label: string; turn: string; place: string }[] = [
  { direction: "up", label: ARROW_LABELS.up, turn: "", place: "col-start-2" },
  {
    direction: "left",
    label: ARROW_LABELS.left,
    turn: "-rotate-90",
    place: "col-start-1 row-start-2",
  },
  {
    direction: "down",
    label: ARROW_LABELS.down,
    turn: "rotate-180",
    place: "col-start-2 row-start-2",
  },
  {
    direction: "right",
    label: ARROW_LABELS.right,
    turn: "rotate-90",
    place: "col-start-3 row-start-2",
  },
];
const KEYS: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

/** The little boat: a hull and a sail, no one on board. */
function Boat() {
  return (
    <svg viewBox="0 0 48 48" data-testid="boat" aria-hidden className="size-4/5">
      <rect x="22.5" y="6" width="3" height="27" rx="1.5" className="fill-dawn-ink" />
      <path d="M27 8c9 5 13 13 13 22H27Z" className="fill-card stroke-soft-ink" strokeWidth="1" />
      <path d="M21 13 9 30h12Z" className="fill-card stroke-soft-ink" strokeWidth="1" />
      <path d="M5 33h38l-6 10H11Z" className="fill-dawn-ink" />
    </svg>
  );
}

/**
 * "মসজিদের পথে নৌকা": steer the boat along the canal to the masjid landing, by touching the next
 * water cell or with the arrows. No count of moves, no timer; the stars on the way are only a treat.
 */
export function MazeRound({
  round,
  isLast,
  onDone,
}: {
  round: MazeData;
  isLast: boolean;
  onDone: (firstTry: boolean) => void;
}) {
  const maze = useMemo(() => parseMaze(round.grid), [round.grid]);
  const [boat, setBoat] = useState<Cell>(maze.start);
  const [visited, setVisited] = useState<string[]>([cellKey(maze.start)]);
  const [stars, setStars] = useState<string[]>([]);
  // A touch on land or on a far cell: the cells the boat can reach glow softly.
  const [hint, setHint] = useState(0);
  const finished = boat.row === maze.goal.row && boat.col === maze.goal.col;

  function sailTo(to: Cell) {
    if (finished) return;
    if (!canSail(maze, boat, to)) {
      setHint((count) => count + 1);
      return;
    }
    const key = cellKey(to);
    setHint(0);
    setBoat(to);
    setVisited((list) => (list.includes(key) ? list : [...list, key]));
    if (cellAt(maze, to) === "*") setStars((list) => (list.includes(key) ? list : [...list, key]));
    if (cellAt(maze, to) === "G") playNarration(round.doneAudio);
  }
  const step = (direction: Direction) => {
    const by = DIRECTIONS[direction];
    sailTo({ row: boat.row + by.row, col: boat.col + by.col });
  };

  useEffect(() => {
    if (finished) return;
    const onKey = (event: KeyboardEvent) => {
      const direction = KEYS[event.key];
      if (!direction) return;
      event.preventDefault();
      step(direction);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const near = hint > 0 ? reachable(maze, boat).map(cellKey) : [];

  return (
    <div className="flex flex-col gap-4">
      <RoundPrompt prompt={round.prompt} audio={round.audio} />
      <div
        role="group"
        aria-label="খালের ছবি"
        data-testid="maze"
        className="grid gap-1 rounded-card bg-card p-1 shadow-soft"
        style={{ gridTemplateColumns: `repeat(${maze.cols}, minmax(0, 1fr))` }}
      >
        {maze.cells.flatMap((line, row) =>
          line.map((mark, col) => {
            const key = cellKey({ row, col });
            const here = boat.row === row && boat.col === col;
            const land = mark === "#";
            return (
              <button
                key={key}
                type="button"
                tabIndex={-1}
                data-testid="maze-cell"
                data-cell={key}
                data-kind={land ? "land" : "water"}
                aria-label={here ? "নৌকা" : mark === "G" ? round.goal : land ? "মাটি" : "পানি"}
                onClick={() => sailTo({ row, col })}
                className={cn(
                  "relative flex aspect-square min-w-0 items-center justify-center overflow-hidden rounded-xl text-2xl leading-none",
                  land && "border-2 border-paddy/40 bg-paddy-light",
                  !land && (visited.includes(key) ? "bg-sky-light" : "bg-river-light"),
                  near.includes(key) && "maze-hint ring-4 ring-inset ring-dawn",
                )}
              >
                {!land && (
                  <svg
                    viewBox="0 0 48 48"
                    aria-hidden
                    className="pointer-events-none absolute inset-0 size-full"
                  >
                    <path
                      d="M4 37q5-4 10 0t10 0 10 0 10 0"
                      fill="none"
                      className="stroke-river"
                      strokeWidth="2"
                      strokeLinecap="round"
                      opacity={visited.includes(key) ? 0.6 : 0.35}
                    />
                  </svg>
                )}
                {land && <span aria-hidden>{(row + col) % 2 === 0 ? "🌳" : "🌾"}</span>}
                {mark === "G" && !here && <span aria-hidden>🕌</span>}
                {mark === "*" && !stars.includes(key) && <span aria-hidden>⭐</span>}
                {here && <Boat />}
              </button>
            );
          }),
        )}
      </div>
      <p className="text-center type-body font-bold" data-testid="maze-goal">
        <span aria-hidden>🕌</span> {round.goal}
      </p>
      <p
        aria-live="polite"
        className="min-h-8 text-center text-xl font-bold"
        data-testid="maze-stars"
      >
        {stars.length > 0 && <>তারা: {"⭐".repeat(stars.length)}</>}
      </p>
      {!finished && (
        <div className="mx-auto grid grid-cols-3 gap-3">
          {ARROWS.map((arrow) => (
            <button
              key={arrow.direction}
              type="button"
              aria-label={arrow.label}
              onClick={() => {
                // The arrow says its name; reaching the landing replaces it with the closing line.
                speakWord(arrow.label);
                step(arrow.direction);
              }}
              className={cn(
                "chunky flex size-16 items-center justify-center rounded-button bg-river text-primary-foreground [--ledge:var(--river-deep)] focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40",
                arrow.place,
              )}
            >
              <svg viewBox="0 0 24 24" aria-hidden className={cn("size-9", arrow.turn)}>
                <path d="M12 4 3.5 14H9v6h6v-6h5.5Z" fill="currentColor" />
              </svg>
            </button>
          ))}
        </div>
      )}
      {finished && (
        <RoundDone
          text={round.done}
          audio={round.doneAudio}
          isLast={isLast}
          onNext={() => onDone(true)}
        />
      )}
    </div>
  );
}
