// Which voice clips each game can play, so a game's voice can be kept on the phone as one pack.
import fixed from "../../scripts/narration.json";
import { GAMES } from "@/games/registry";
import type { GameMeta } from "@/games/types";
import {
  appWordLines,
  lessonFeedbackLines,
  lessonLines,
  lessonWordTexts,
} from "@/lib/narration-lines";
import { wordSoundId } from "@/lib/word-clips";
import { arabicLines } from "@/lib/arabic-clips";

type Lesson = GameMeta["lessons"][number];

/** Every "audio" (narrator) clip id written anywhere in the data. */
function clipFields(value: unknown, out: Set<string>): void {
  if (Array.isArray(value)) {
    for (const item of value) clipFields(item, out);
    return;
  }
  if (!value || typeof value !== "object") return;
  for (const [key, item] of Object.entries(value)) {
    if (key === "audio" && typeof item === "string") out.add(item);
    else clipFields(item, out);
  }
}

function addLesson(game: GameMeta, lesson: Lesson, out: Set<string>): void {
  for (const [id] of lessonLines(lesson)) out.add(id);
  clipFields(lesson, out);
  for (const [id] of lessonFeedbackLines(game, lesson)) out.add(id);
  // The answer words and every Arabic writing, so tapping them works offline.
  for (const text of lessonWordTexts(lesson)) {
    const id = wordSoundId(text);
    if (id) out.add(id);
  }
  for (const [id] of arabicLines(lesson)) out.add(id);
}

/** Every clip one game can play, its first lesson first. */
export function clipsForGame(game: GameMeta): string[] {
  const out = new Set<string>();
  for (const lesson of game.lessons) addLesson(game, lesson, out);
  clipFields(game, out);
  return [...out];
}

export function clipsForGames(games: GameMeta[]): string[] {
  return [...new Set(games.flatMap(clipsForGame))];
}

const inGames = new Set(clipsForGames(GAMES));
/**
 * Shared by every screen: Noor's greeting, the praise and gentle lines, the score line, and the
 * app's own words (tabs, colours, arrows, the game names on the map).
 */
export const CORE_CLIPS: string[] = [
  ...new Set([
    ...Object.keys(fixed).filter((id) => !inGames.has(id)),
    ...appWordLines(GAMES).map(([id]) => id),
  ]),
];

export const ALL_CLIPS: string[] = [...new Set([...CORE_CLIPS, ...inGames])];
