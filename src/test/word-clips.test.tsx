import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PickRound } from "@/components/game/PickRound";
import { Quiz } from "@/components/game/Quiz";
import { CONSONANTS } from "@/games/bangla-consonants";
import { GAMES, findGame } from "@/games/registry";
import type { PlayRound } from "@/games/types";
import { clipsForGame } from "@/lib/audio-packs";
import { correctFeedback, gentleFeedback } from "@/lib/feedback";
import { arabicClipId } from "@/lib/arabic-clips";
import { playNarration, playSequence } from "@/lib/narration";
import { cleanLine, lessonWordLines, lessonWordTexts } from "@/lib/narration-lines";
import {
  NO_AI_VOICE,
  SPOKEN_AS,
  canVoiceWord,
  speakWord,
  spokenWord,
  wordClipId,
  wordSoundId,
} from "@/lib/word-clips";

vi.mock("@/lib/narration", () => ({
  playNarration: vi.fn(),
  playSequence: vi.fn(),
  stopNarration: vi.fn(),
  useNarration: () => ({ playingId: null, play: vi.fn(), stop: vi.fn() }),
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

type Pick = Extract<PlayRound, { type: "pick" }>;
const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const played = () => vi.mocked(playNarration).mock.calls.map(([id]) => id);

function pickRound(gameId: string, find: boolean): Pick {
  for (const lesson of findGame(gameId)?.lessons ?? [])
    for (const round of lesson.rounds)
      if (round.type === "pick" && round.options.every((o) => Boolean(o.glyph)) === find)
        return round;
  throw new Error(`No pick round in ${gameId}`);
}

describe("one clip per answer word", () => {
  it("gives the same word the same clip everywhere and different words different clips", () => {
    expect(wordClipId("আল্লাহ")).toBe(wordClipId("আল্লাহ"));
    expect(wordClipId("  আল্লাহ ")).toBe(wordClipId("আল্লাহ"));
    expect(wordClipId("«আল্লাহ»")).toBe(wordClipId("আল্লাহ"));
    expect(wordClipId("৩")).toBe(wordClipId("তিন"));
    expect(wordClipId("আল্লাহ")).toMatch(/^word-[0-9a-f]{8}$/);
    expect(wordClipId("মানুষ")).not.toBe(wordClipId("আল্লাহ"));
    expect(wordClipId("সূর্য")).not.toBe(wordClipId("মানুষ"));
  });

  it("never gives Arabic script, Qur'an wording or a full dua to the Bangla narrator", () => {
    expect(canVoiceWord("আল্লাহ")).toBe(true);
    expect(canVoiceWord("আলহামদুলিল্লাহ")).toBe(true);
    expect(canVoiceWord("আর-রহিম")).toBe(true);
    expect(canVoiceWord("٣")).toBe(false);
    expect(canVoiceWord("بِسْمِ")).toBe(false);
    for (const text of NO_AI_VOICE) {
      expect(cleanLine(text), text).toBe(text);
      expect(canVoiceWord(text), text).toBe(false);
    }
    // No Arabic of these two is written in the app, so they stay silent.
    expect(wordSoundId("সুবহানা রাব্বিয়াল আ'লা")).toBeNull();
    expect(wordSoundId("সুবহানা রাব্বিয়াল আযীম")).toBeNull();
  });

  it("plays the narrator's word, the Arabic voice, or nothing", () => {
    const then = vi.fn();
    speakWord("মানুষ", then);
    expect(playNarration).toHaveBeenLastCalledWith(wordClipId("মানুষ"), then);
    speakWord("কুল হুওয়াল্লাহু আহাদ।");
    expect(playNarration).toHaveBeenLastCalledWith(arabicClipId("قُلْ هُوَ اللَّهُ أَحَدٌ"), undefined);
    speakWord("٣", then);
    expect(playNarration).toHaveBeenLastCalledWith(arabicClipId("٣"), then);
    vi.mocked(playNarration).mockClear();
    speakWord("সুবহানা রাব্বিয়াল আ'লা", then);
    expect(playNarration).not.toHaveBeenCalled();
    expect(then).toHaveBeenCalledTimes(1);
  });

  it("says digits, prices and letter names in words", () => {
    expect(spokenWord("৳১০")).toBe("দশ টাকা");
    expect(spokenWord("৳৫")).toBe("পাঁচ টাকা");
    expect(spokenWord("১০টি")).toBe("দশটি");
    expect(spokenWord("নূর — আলো")).toBe("নূর, আলো");
    for (const [, , letter, , name] of CONSONANTS)
      if (name) expect(SPOKEN_AS[letter], letter).toBe(name);
  });
});

describe("recorded answer words", () => {
  const lines = GAMES.flatMap((game) => game.lessons.flatMap(lessonWordLines));

  it("has a bundled clip for every word a child can tap", () => {
    expect(lines.length).toBeGreaterThan(600);
    for (const [id] of lines) expect(existsSync(resolve(`public/audio/${id}.mp3`)), id).toBe(true);
  });

  it("sends no Arabic script, no protected wording, no digit and no sign to the voice", () => {
    for (const [id, text] of lines) {
      expect(id).toMatch(/^word-[0-9a-f]{8}$/);
      expect(ARABIC.test(text), text).toBe(false);
      expect(NO_AI_VOICE.has(text), text).toBe(false);
      expect(text, text).not.toMatch(/[০-৯0-9৳—«»×÷=+]/);
    }
    for (const game of GAMES)
      for (const lesson of game.lessons)
        for (const text of lessonWordTexts(lesson))
          if (!canVoiceWord(text))
            expect(lessonWordLines(lesson).map(([id]) => id)).not.toContain(wordClipId(text));
  });

  it("keeps a game's answer words in that game's voice pack", () => {
    for (const game of GAMES) {
      const pack = new Set(clipsForGame(game));
      for (const lesson of game.lessons)
        for (const [id] of lessonWordLines(lesson))
          expect(pack.has(id), `${game.id} ${id}`).toBe(true);
    }
    const kalima = findGame("kalima");
    expect(clipsForGame(kalima!)).toContain(wordClipId("আল্লাহ"));
  });
});

describe("quiz answers speak when tapped", () => {
  const questions = findGame("iman-house")?.lessons[0]?.quiz ?? [];
  const question = questions[0]!;
  const right = question.options[question.answerIndex]!;
  const other = question.options[(question.answerIndex + 1) % question.options.length]!;
  const option = (text: string) => screen.getByRole("button", { name: text });

  it("selects and says the word, repeats it, and only যাচাই gives the feedback", () => {
    render(<Quiz questions={questions} onDone={vi.fn()} />);
    expect(screen.getAllByTestId("word-hint")).toHaveLength(question.options.length);
    fireEvent.click(option(other));
    expect(played()).toEqual([wordClipId(other)]);
    expect(option(other)).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(option(other));
    fireEvent.click(option(right));
    expect(played()).toEqual([wordClipId(other), wordClipId(other), wordClipId(right)]);
    expect(option(right)).toHaveAttribute("aria-pressed", "true");
    expect(option(other)).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByTestId("quiz-sheet")).toBeNull();

    const before = screen.getAllByTestId("option-label").map((label) => label.className);
    const check = screen.getByRole("button", { name: "যাচাই করি" });
    expect(check.querySelector("svg")).not.toBeNull();
    fireEvent.click(check);
    expect(playNarration).toHaveBeenLastCalledWith(correctFeedback(question.explain).audio);
    expect(screen.getByTestId("quiz-sheet")).toBeTruthy();

    const labels = screen.getAllByTestId("option-label");
    expect(labels.map((label) => label.className)).toEqual(before);
    for (const label of labels) expect(label.parentElement?.firstElementChild).toBe(label);
    const answer = labels[question.answerIndex]!.parentElement!;
    expect(answer.className).toContain("relative");
    expect(screen.getAllByTestId("correct-badge")).toHaveLength(1);
    expect(answer).toContainElement(screen.getByTestId("correct-badge"));
    expect(screen.getByTestId("correct-badge")).toHaveAttribute("aria-hidden");
    expect(screen.getByText("সঠিক উত্তর")).toHaveClass("sr-only");
    expect(answer).toContainElement(screen.getByText("সঠিক উত্তর"));
    expect(screen.queryByTestId("word-hint")).toBeNull();
  });

  it("answers a wrong choice gently, without a cross", () => {
    render(<Quiz questions={questions} onDone={vi.fn()} />);
    fireEvent.click(option(other));
    fireEvent.click(screen.getByRole("button", { name: "যাচাই করি" }));
    expect(playNarration).toHaveBeenLastCalledWith(gentleFeedback(question.explain).audio);
    expect(screen.getAllByTestId("correct-badge")).toHaveLength(1);
  });
});

describe("pick cards: tap to hear, then যাচাই", () => {
  it("does not answer on a tap; a wrong then a right check is not a first try", () => {
    const round = pickRound("adab", false);
    const onDone = vi.fn();
    render(<PickRound round={round} isLast={false} onDone={onDone} />);
    const cards = screen.getAllByTestId("pick-option");
    const wrongIndex = (round.answerIndex + 1) % cards.length;
    const check = screen.getByRole("button", { name: "যাচাই করি" });
    expect(check).toBeDisabled();

    fireEvent.click(cards[round.answerIndex]!);
    expect(played()).toEqual([wordClipId(round.options[round.answerIndex]!.label)]);
    expect(cards[round.answerIndex]).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText(correctFeedback(round.explain).text)).toBeNull();
    expect(check).toBeEnabled();

    fireEvent.click(cards[wrongIndex]!);
    fireEvent.click(check);
    expect(playNarration).toHaveBeenLastCalledWith("pick-retry");
    expect(cards[wrongIndex]).toBeDisabled();
    expect(check).toBeDisabled();

    fireEvent.click(cards[round.answerIndex]!);
    fireEvent.click(screen.getByRole("button", { name: "যাচাই করি" }));
    expect(playNarration).toHaveBeenLastCalledWith(correctFeedback(round.explain).audio);
    expect(screen.getByText("সঠিক উত্তর")).toHaveClass("sr-only");
    fireEvent.click(screen.getByRole("button", { name: "পরের খেলা" }));
    expect(onDone).toHaveBeenCalledWith(false);
  });

  it("counts a right first check as a first try", () => {
    const round = pickRound("adab", false);
    const onDone = vi.fn();
    render(<PickRound round={round} isLast onDone={onDone} />);
    fireEvent.click(screen.getAllByTestId("pick-option")[round.answerIndex]!);
    fireEvent.click(screen.getByRole("button", { name: "যাচাই করি" }));
    fireEvent.click(screen.getByRole("button", { name: "কুইজে যাই" }));
    expect(onDone).toHaveBeenCalledWith(true);
  });

  it("keeps a listen-and-find card silent until it is checked, then lets every name be heard", () => {
    const round = pickRound("letters", true);
    render(<PickRound round={round} isLast={false} onDone={vi.fn()} />);
    const cards = screen.getAllByTestId("pick-option");
    const answer = round.options[round.answerIndex]!;
    expect(screen.queryByTestId("word-hint")).toBeNull();
    fireEvent.click(cards[round.answerIndex]!);
    expect(playNarration).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "যাচাই করি" }));
    // The card says its Arabic, then its own name; the praise follows when those clips end.
    expect(playNarration).not.toHaveBeenCalled();
    const [ids, then] = vi.mocked(playSequence).mock.calls[0] ?? [];
    expect(ids).toEqual([arabicClipId(answer.glyph!), wordClipId(answer.label)]);
    then?.();
    expect(playNarration).toHaveBeenLastCalledWith(correctFeedback(round.explain).audio);

    const otherIndex = (round.answerIndex + 1) % cards.length;
    expect(cards[otherIndex]).toBeEnabled();
    fireEvent.click(cards[otherIndex]!);
    expect(vi.mocked(playSequence).mock.calls.at(-1)?.[0]).toEqual([
      arabicClipId(round.options[otherIndex]!.glyph!),
      wordClipId(round.options[otherIndex]!.label),
    ]);
    expect(screen.getAllByTestId("word-hint")).toHaveLength(round.options.length);
  });
});
