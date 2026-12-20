import { categoriesOf, DAILY_CATEGORY, type Category } from "@/games/categories";
import type { GameMeta } from "@/games/types";
import type { Progress } from "@/lib/progress";

/** Story games that have no screen-off listening round but are told as a story. */
const STORY_GAME_IDS = ["prophets"];

export type Sticker = { game: GameMeta; stars: number; plays: number; lastDay: string | undefined };

/** "আমার তারা" (the star collection): everything is counted from the saved progress; nothing is stored for it. */
export function collectionOf(games: GameMeta[], progress: Progress) {
  const stickers: Sticker[] = games.map((game) => {
    const record = progress.games[game.id];
    return {
      game,
      stars: Math.max(0, Math.min(3, record?.bestStars ?? 0)),
      plays: record?.plays ?? 0,
      lastDay: record?.lastDay,
    };
  });
  return {
    stickers,
    totalStars: stickers.reduce((sum, sticker) => sum + sticker.stars, 0),
    maxStars: games.length * 3,
    earned: stickers.filter((sticker) => sticker.stars > 0).length,
  };
}

/** "গল্প শুনি": games with a listening round, and the story games. */
export function storyGames(games: GameMeta[]): GameMeta[] {
  return games.filter(
    (game) =>
      STORY_GAME_IDS.includes(game.id) ||
      game.lessons.some((lesson) => lesson.rounds.some((round) => round.type === "listen")),
  );
}

/** Home islands: games without a group form the first island; every group gets its own. */
export const DAILY_ISLAND = DAILY_CATEGORY;
export function islandsOf(games: GameMeta[]): (Category & { games: GameMeta[] })[] {
  return categoriesOf(games).map((category) => ({
    ...category,
    games: games.filter((game) => (game.group || DAILY_CATEGORY) === category.title),
  }));
}
