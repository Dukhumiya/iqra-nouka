import { useNarration } from "@/lib/narration";
import { wordSoundId } from "@/lib/word-clips";
import { CheckIcon, SpeakerIcon } from "@/components/kid/Icons";

/** The tick on the right answer: a badge on the card's corner, so the word itself never moves. */
export function CorrectBadge() {
  return (
    <>
      <span
        aria-hidden
        data-testid="correct-badge"
        className="absolute -top-3 -right-3 grid size-10 place-items-center rounded-full bg-paddy-deep text-white ring-4 ring-card shadow-soft animate-kid-pop"
      >
        <CheckIcon className="size-6" />
      </span>
      <span className="sr-only">সঠিক উত্তর</span>
    </>
  );
}

/**
 * The card's bottom corner: a faint speaker says "this card can talk"; while its word is being
 * said, three slow bars move (a still speaker when motion is switched off).
 */
export function WordSound({ text, hint }: { text: string; hint: boolean }) {
  const { playingId } = useNarration();
  const id = wordSoundId(text);
  if (!id) return null;
  if (playingId === id)
    return (
      <span aria-hidden data-testid="word-playing" className="absolute bottom-2 right-2">
        <span className="sound-wave text-river">
          <i />
          <i />
          <i />
        </span>
        <SpeakerIcon className="sound-still size-5 text-river" />
      </span>
    );
  if (!hint) return null;
  return (
    <SpeakerIcon
      aria-hidden
      data-testid="word-hint"
      className="absolute bottom-2 right-2 size-5 text-soft-ink opacity-60"
    />
  );
}
