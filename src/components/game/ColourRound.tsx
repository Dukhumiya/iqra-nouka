import { useState } from "react";
import type { PlayRound } from "@/games/types";
import { BLANK, PALETTE, PATTERNS } from "@/games/patterns";
import { playNarration } from "@/lib/narration";
import { speakWord } from "@/lib/word-clips";
import { cn } from "@/lib/utils";
import { Button } from "@/components/kid/Button";
import { RoundDone, RoundPrompt } from "./RoundDone";

type Colour = Extract<PlayRound, { type: "colour" }>;

/** "নকশা রঙ করি": pick a colour, touch a part of the pattern. Every colour is right; nothing is saved. */
export function ColourRound({
  round,
  isLast,
  onDone,
}: {
  round: Colour;
  isLast: boolean;
  onDone: (firstTry: boolean) => void;
}) {
  const pattern = PATTERNS[round.pattern];
  const [chosen, setChosen] = useState<string>(PALETTE[0].hex);
  const [fills, setFills] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState(false);
  const coloured = Object.values(fills).some((hex) => hex !== BLANK);

  const paint = (id: string) => {
    if (!finished) setFills((now) => (now[id] === chosen ? now : { ...now, [id]: chosen }));
  };

  return (
    <div className="flex flex-col gap-4">
      <RoundPrompt prompt={round.prompt} audio={round.audio} />
      <svg
        viewBox={pattern.viewBox}
        data-testid="pattern"
        className="mx-auto w-full max-w-[320px] rounded-card bg-card shadow-soft"
      >
        {pattern.regions.map((region) => (
          <path
            key={region.id}
            d={region.d}
            {...(region.evenOdd ? { fillRule: "evenodd" as const } : {})}
            fill={fills[region.id] ?? BLANK}
            data-region={region.id}
            role="button"
            tabIndex={finished ? -1 : 0}
            aria-label={`${pattern.label} এর একটি অংশ`}
            onClick={() => paint(region.id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                paint(region.id);
              }
            }}
            className="cursor-pointer stroke-soft-ink [stroke-linejoin:round] [stroke-width:1.5] focus-visible:outline-hidden focus-visible:[stroke-width:4] focus-visible:stroke-river-deep"
          />
        ))}
      </svg>
      {!finished && (
        <>
          <ul className="grid grid-cols-4 gap-x-2 gap-y-3" aria-label="রং">
            {PALETTE.map((colour) => (
              <li key={colour.hex} className="flex justify-center">
                <button
                  type="button"
                  data-testid="palette"
                  aria-label={colour.name}
                  aria-pressed={chosen === colour.hex}
                  onClick={() => {
                    setChosen(colour.hex);
                    speakWord(colour.name);
                  }}
                  className="flex min-w-16 flex-col items-center gap-1 rounded-2xl p-1 type-small font-bold focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40"
                >
                  <span
                    style={{ backgroundColor: colour.hex }}
                    className={cn(
                      "size-14 rounded-full border-2 border-sand-deep",
                      chosen === colour.hex && "ring-4 ring-ink ring-offset-2 ring-offset-sand",
                    )}
                  />
                  {colour.name}
                </button>
              </li>
            ))}
          </ul>
          <Button variant="ghost" onClick={() => setFills({})}>
            নতুন করে
          </Button>
          {coloured && (
            <Button
              variant="secondary"
              onClick={() => {
                setFinished(true);
                playNarration(round.doneAudio);
              }}
            >
              সুন্দর হয়েছে
            </Button>
          )}
        </>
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
