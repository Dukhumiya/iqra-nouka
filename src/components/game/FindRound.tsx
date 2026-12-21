import { useState } from "react";
import type { PlayRound } from "@/games/types";
import { toBn } from "@/lib/bangla";
import { playNarration } from "@/lib/narration";
import { speakWord } from "@/lib/word-clips";
import { cn } from "@/lib/utils";
import { Visual } from "@/components/kid/Visual";
import { RoundDone, RoundPrompt } from "./RoundDone";

type Find = Extract<PlayRound, { type: "find" }>;

/** "লুকানো তারা": lift the covers. An empty place is only a leaf; nothing is counted against the child. */
export function FindRound({
  round,
  isLast,
  onDone,
}: {
  round: Find;
  isLast: boolean;
  onDone: (firstTry: boolean) => void;
}) {
  const [open, setOpen] = useState<string[]>([]);
  const [last, setLast] = useState<string | null>(null);
  const hidden = round.tiles.filter((tile) => tile.hidden);
  const foundCount = hidden.filter((tile) => open.includes(tile.id)).length;
  const finished = foundCount === hidden.length;

  function lift(id: string) {
    const tile = round.tiles.find((item) => item.id === id);
    if (!tile || finished || open.includes(id)) return;
    setOpen((list) => [...list, id]);
    if (!tile.hidden) {
      // Nothing here: the cover says its own name.
      speakWord(tile.cover.label);
      return;
    }
    setLast(id);
    const all = foundCount + 1 === hidden.length;
    playNarration(tile.hidden.audio, all ? () => playNarration(round.doneAudio) : undefined);
  }

  const said = round.tiles.find((tile) => tile.id === last)?.hidden?.say;

  return (
    <div className="flex flex-col gap-4">
      <RoundPrompt prompt={round.prompt} audio={round.audio} />
      <p className="text-center text-xl font-bold" data-testid="find-count">
        খুঁজে পেয়েছ {toBn(foundCount)} / {toBn(hidden.length)}
      </p>
      <ul className="grid grid-cols-3 gap-3">
        {round.tiles.map((tile) => {
          const lifted = open.includes(tile.id);
          return (
            <li key={tile.id}>
              <button
                type="button"
                data-testid="find-tile"
                data-tile={tile.id}
                data-open={lifted}
                onClick={() => lift(tile.id)}
                aria-disabled={lifted}
                className={cn(
                  "chunky flex min-h-32 w-full flex-col items-center justify-center gap-1 rounded-button border-4 p-1 text-center focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40",
                  !lifted && "border-sand-deep bg-card [--ledge:var(--sand-deep)]",
                  lifted &&
                    tile.hidden &&
                    "border-dawn bg-card text-dawn-ink [--ledge:var(--dawn)]",
                  lifted && !tile.hidden && "border-sand-deep bg-sand text-soft-ink",
                )}
              >
                {!lifted && <Visual visual={tile.cover} size="sm" />}
                {lifted && tile.hidden && (
                  <span aria-hidden className="cover-lift text-6xl leading-none">
                    {tile.hidden.emoji}
                  </span>
                )}
                {lifted && !tile.hidden && (
                  <span aria-hidden className="cover-lift text-3xl leading-none">
                    🍃
                  </span>
                )}
                <span className="type-body font-bold leading-tight">
                  {lifted && !tile.hidden ? "এখানে কিছু নেই" : tile.cover.label}
                </span>
                {lifted && tile.hidden && <span className="sr-only">তারা পেয়েছ</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite" className="min-h-8 text-center text-xl font-semibold">
        {said && <p className="rounded-card bg-dawn-light px-4 py-3 text-dawn-ink">{said}</p>}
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
