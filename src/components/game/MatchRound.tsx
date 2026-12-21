import { useState } from "react";
import type { PlayRound } from "@/games/types";
import { shuffleCards } from "@/lib/freeplay";
import { playNarration } from "@/lib/narration";
import { speakWord } from "@/lib/word-clips";
import { cn } from "@/lib/utils";
import { Visual } from "@/components/kid/Visual";
import { RoundDone, RoundPrompt } from "./RoundDone";

type Match = Extract<PlayRound, { type: "match" }>;
const STAR = "M0-7l2 4.3 4.7.6-3.4 3.3.8 4.7L0 3.6l-4.1 2.3.8-4.7-3.4-3.3 4.7-.6Z";

/**
 * "স্মৃতির কার্ড": turn cards over and find the pairs. Nothing can go wrong: two cards that do not
 * match simply stay open until the next card is turned. No timer, no count of tries.
 */
export function MatchRound({
  round,
  isLast,
  onDone,
}: {
  round: Match;
  isLast: boolean;
  onDone: (firstTry: boolean) => void;
}) {
  const [cards] = useState(() => shuffleCards(round.pairs));
  // The cards lying open that are not a found pair: never more than two.
  const [open, setOpen] = useState<string[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [last, setLast] = useState<string | null>(null);
  const finished = found.length === round.pairs.length;

  function turn(key: string) {
    const card = cards.find((item) => item.key === key);
    if (!card || found.includes(card.pair) || open.includes(key)) return;
    if (open.length === 2) {
      setOpen([key]);
      speakWord(card.face.label);
      return;
    }
    const other = cards.find((item) => item.key === open[0]);
    if (other && other.pair === card.pair) {
      const pair = round.pairs.find((item) => item.id === card.pair);
      const all = found.length + 1 === round.pairs.length;
      setOpen([]);
      setFound((list) => [...list, card.pair]);
      setLast(card.pair);
      if (pair) playNarration(pair.audio, all ? () => playNarration(round.doneAudio) : undefined);
      return;
    }
    // A card turned up on its own says what it is.
    setOpen((list) => [...list, key]);
    speakWord(card.face.label);
  }

  const said = round.pairs.find((pair) => pair.id === last)?.say;

  return (
    <div className="flex flex-col gap-4">
      <RoundPrompt prompt={round.prompt} audio={round.audio} />
      <ul className="grid grid-cols-3 gap-3 min-[600px]:grid-cols-4">
        {cards.map((card) => {
          const matched = found.includes(card.pair);
          const shown = matched || open.includes(card.key);
          return (
            <li key={card.key}>
              <button
                type="button"
                data-testid="match-card"
                data-pair={card.pair}
                data-open={shown}
                onClick={() => turn(card.key)}
                aria-label={shown ? card.face.label : "কার্ড উল্টাও"}
                aria-disabled={matched}
                className={cn(
                  "chunky flex min-h-32 w-full flex-col items-center justify-center gap-1 rounded-button border-4 p-1 text-center focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40",
                  !shown && "border-river-light bg-river-light [--ledge:var(--river)]",
                  shown && !matched && "border-sand-deep bg-card [--ledge:var(--sand-deep)]",
                  matched && "border-paddy bg-paddy-light text-paddy-deep [--ledge:var(--paddy)]",
                )}
              >
                {shown ? (
                  <span className="card-turn flex flex-col items-center gap-1">
                    <Visual visual={card.face} size={card.face.glyph ? "md" : "sm"} />
                    {/* A word card already is the word, so its name is not written twice. */}
                    {!card.face.glyph && (
                      <span className="type-body font-bold leading-tight">{card.face.label}</span>
                    )}
                  </span>
                ) : (
                  <svg viewBox="-12 -12 24 24" aria-hidden className="size-10">
                    <path d={STAR} className="fill-card" />
                  </svg>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite" className="min-h-8 text-center text-xl font-semibold">
        {said && !finished && (
          <p className="rounded-card bg-paddy-light px-4 py-3 text-paddy-deep">{said}</p>
        )}
      </div>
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
