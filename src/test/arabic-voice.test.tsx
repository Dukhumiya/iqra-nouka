import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PickRound } from "@/components/game/PickRound";
import { CitationCard } from "@/components/kid/CitationCard";
import { GAMES, findGame } from "@/games/registry";
import {
  ARABIC_FOR_WORD,
  arabicClipId,
  arabicLines,
  arabicTexts,
  isArabicOnly,
  spokenArabic,
} from "@/lib/arabic-clips";
import { clipsForGame } from "@/lib/audio-packs";
import { cleanLine } from "@/lib/narration-lines";
import { NO_AI_VOICE, optionSoundIds, wordClipId, wordSoundId } from "@/lib/word-clips";
import { arabicVoiceLines, narrationLines } from "../../scripts/narration-lines";

const play = vi.fn();
vi.mock("@/lib/narration", () => ({
  playNarration: vi.fn(),
  playSequence: vi.fn(),
  stopNarration: vi.fn(),
  useNarration: () => ({ playingId: null, play, stop: vi.fn() }),
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

type Clip = { id: string; voice: string; sha256: string; duration: number };
const manifest = JSON.parse(
  readFileSync(resolve("scripts/arabic-voice-manifest.json"), "utf8"),
) as { voice: string; expected: number; completed: number; clips: Clip[] };

describe("the one Arabic voice", () => {
  it("is the voice the owner chose, for every clip", () => {
    expect(manifest.voice).toBe("ar-001-tutor-2");
    expect(manifest.completed).toBe(manifest.expected);
    for (const clip of manifest.clips) {
      expect(clip.id).toMatch(/^ar-[0-9a-f]{8}$/);
      expect(clip.voice, clip.id).toBe(manifest.voice);
      const bytes = readFileSync(resolve(`public/audio/${clip.id}.mp3`));
      expect(createHash("sha256").update(bytes).digest("hex"), clip.id).toBe(clip.sha256);
    }
  });

  it("has a clip for every Arabic writing in the games, and no other", () => {
    const lines = arabicVoiceLines();
    expect(Object.keys(lines).length).toBeGreaterThan(140);
    expect(Object.keys(lines).sort()).toEqual(manifest.clips.map((clip) => clip.id).sort());
    for (const game of GAMES) {
      const pack = new Set(clipsForGame(game));
      for (const [id] of arabicLines(game.lessons)) expect(pack.has(id), `${game.id} ${id}`).toBe(true);
    }
  });

  it("is given Arabic only, and the Bangla narrator is given none", () => {
    for (const text of Object.values(arabicVoiceLines())) {
      expect(isArabicOnly(text), text).toBe(true);
      expect(text, text).not.toMatch(/[\u0640–—]/);
    }
    for (const [id, text] of Object.entries(narrationLines())) {
      expect(id.startsWith("ar-"), id).toBe(false);
      expect(text, id).not.toMatch(/[\u0600-\u06FF]/);
    }
  });

  it("says a joined form as its letter and a lone hamza by name", () => {
    expect(spokenArabic("ـبـ")).toBe("ب");
    expect(arabicClipId("بـ")).toBe(arabicClipId("ب"));
    expect(spokenArabic("ء")).toBe("هَمْزَة");
    expect(arabicClipId("ب")).not.toBe(arabicClipId("بَ"));
    expect(isArabicOnly("ب হরফ")).toBe(false);
  });

  it("says Qur'an and dua wording written in Bangla letters, from Arabic the games hold", () => {
    const inGames = arabicTexts(GAMES);
    for (const [bangla, arabic] of Object.entries(ARABIC_FOR_WORD)) {
      expect(cleanLine(bangla), bangla).toBe(bangla);
      expect(NO_AI_VOICE.has(bangla), bangla).toBe(true);
      expect(inGames.has(arabic), bangla).toBe(true);
      expect(wordSoundId(bangla)).toBe(arabicClipId(arabic));
    }
    expect(wordSoundId("٣")).toBe(arabicClipId("٣"));
  });

  it("plays the Arabic of a citation from its card, only when tapped", () => {
    const citation = findGame("surah")!.lessons[0]!.steps[1]!.citation!;
    render(<CitationCard citation={citation} />);
    expect(play).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "আরবি শুনি" }));
    expect(play).toHaveBeenCalledWith(arabicClipId(citation.arabic));
  });

  it("says a card's Arabic writing first, then its Bangla name", () => {
    expect(optionSoundIds({ glyph: "ب", label: "বা" })).toEqual([
      arabicClipId("ب"),
      wordClipId("বা"),
    ]);
    expect(optionSoundIds({ glyph: "٣", label: "٣" })).toEqual([arabicClipId("٣")]);
    expect(optionSoundIds({ glyph: "অ", label: "অ" })).toEqual([wordClipId("অ")]);
    const round = findGame("harakat")!.lessons[0]!.rounds.find((r) => r.type === "pick");
    if (round?.type !== "pick") throw new Error("no pick round");
    render(<PickRound round={round} isLast onDone={() => {}} />);
    expect(screen.getAllByRole("button").length).toBeGreaterThan(2);
  });
});
