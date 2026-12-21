// Words every screen can say when tapped (tabs, paint colours, the maze arrows). They are word
// clips (src/lib/word-clips.ts) kept in the shared voice pack, so they work in every game.
import { PALETTE } from "@/games/patterns";

export const TAB_LABELS = {
  river: "নদী",
  collection: "আমার তারা",
  listen: "গল্প শুনি",
  parent: "অভিভাবক",
} as const;

export const ARROW_LABELS = { up: "উপরে", left: "বাঁয়ে", down: "নিচে", right: "ডানে" } as const;

export const APP_WORDS: readonly string[] = [
  ...Object.values(TAB_LABELS),
  ...PALETTE.map((colour) => colour.name),
  ...Object.values(ARROW_LABELS),
];
