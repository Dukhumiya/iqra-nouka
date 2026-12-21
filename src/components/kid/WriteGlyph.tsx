import { useId, useState } from "react";
import { PenLine } from "lucide-react";
import data from "@/games/letter-strokes.json";

type Strokes = { d: string; w: number; vb: number[]; s: { d: string; l: number }[] };
const STROKES: Record<string, Strokes> = data;

/** Font units the pen travels per second: slow enough for a child to follow with a finger. */
const PEN_SPEED = 620;
const PAUSE = 0.3;

export function hasStrokes(glyph: string): boolean {
  return glyph in STROKES;
}

/** An Arabic letter that writes itself stroke by stroke, dots last, and can be written again. */
export function WriteGlyph({
  glyph,
  label,
  onTap,
}: {
  glyph: string;
  label: string;
  /** Tapping the letter (not the "again" button), e.g. to hear the step. */
  onTap?: () => void;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [run, setRun] = useState(0);
  const letter = STROKES[glyph];
  if (!letter) return null;
  const [x = 0, y = 0, side = 0] = letter.vb;
  let start = 0.4;
  const strokes = letter.s.map((stroke) => {
    const duration = Math.max(0.35, stroke.l / PEN_SPEED);
    const delay = start;
    start += duration + PAUSE;
    return { ...stroke, duration, delay };
  });
  return (
    <span className="flex flex-col items-center gap-2">
      <span
        onClick={onTap}
        className={
          "flex size-52 items-center justify-center rounded-[2.5rem] bg-river-light text-river-deep" +
          (onTap ? " cursor-pointer transition-transform active:scale-[0.96]" : "")
        }
      >
        <svg
          key={run}
          viewBox={`${x} ${y} ${side} ${side}`}
          className="size-[88%]"
          role="img"
          aria-label={label}
          data-testid="write-glyph"
        >
          <defs>
            <mask id={id} maskUnits="userSpaceOnUse" x={x} y={y} width={side} height={side}>
              {strokes.map((stroke, i) => (
                <path
                  key={i}
                  d={stroke.d}
                  pathLength={1}
                  className="write-stroke"
                  style={{
                    animationDuration: `${stroke.duration}s`,
                    animationDelay: `${stroke.delay}s`,
                  }}
                  fill="none"
                  stroke="white"
                  strokeWidth={letter.w}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
            </mask>
          </defs>
          <path d={letter.d} className="fill-current opacity-15" />
          <path d={letter.d} className="fill-current" mask={`url(#${id})`} />
        </svg>
      </span>
      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        className="inline-flex min-h-16 items-center gap-2 rounded-chip border-2 border-sand-deep bg-card px-5 type-body font-bold text-river-deep focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40"
      >
        <PenLine className="size-5" aria-hidden /> আবার লেখো
      </button>
    </span>
  );
}
