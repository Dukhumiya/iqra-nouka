// Every Bangla narration line: the fixed lines in scripts/narration.json plus the lines derived
// from the lessons in src/games (src/lib/narration-lines.ts). Printed as JSON by scripts/narration.ts.
// Arabic writing is never given to the Bangla narrator: arabicVoiceLines() lists it for the Arabic voice.
import fixed from "./narration.json";
import { GAMES } from "../src/games/registry";
import { ARABIC_FOR_WORD, arabicLines } from "../src/lib/arabic-clips";
import { CORRECT_PRAISE } from "../src/lib/feedback";
import {
  appWordLines,
  cleanLine,
  lessonFeedbackLines,
  lessonLines,
  lessonWordLines,
} from "../src/lib/narration-lines";

export function narrationLines(): Record<string, string> {
  const lines: Record<string, string> = { ...fixed };
  lines["play-right"] = CORRECT_PRAISE;
  lines["quiz-right"] = CORRECT_PRAISE;
  const add = ([id, text]: [string, string]) => {
    if (!(id in lines)) lines[id] = cleanLine(text);
  };
  for (const game of GAMES) {
    for (const lesson of game.lessons) lessonFeedbackLines(game, lesson).forEach(add);
    if (game.id === "wudu") continue; // written by hand in narration.json
    for (const lesson of game.lessons) lessonLines(lesson).forEach(add);
  }
  // The answer words a child taps to hear, one clip per word across all games.
  for (const game of GAMES) for (const lesson of game.lessons) lessonWordLines(lesson).forEach(add);
  appWordLines(GAMES).forEach(add);
  return lines;
}

/** Every Arabic writing in the games, for the Arabic voice: clip id to the Arabic it says. */
export function arabicVoiceLines(): Record<string, string> {
  return Object.fromEntries([...arabicLines(GAMES), ...arabicLines(Object.values(ARABIC_FOR_WORD))]);
}
