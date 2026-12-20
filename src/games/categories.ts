import type { GameMeta } from "./types";
import { GAMES, HABITS_ADAB, LEARNING, PLAY_PUZZLE } from "./registry";

export const CATEGORY_THEMES = [
  "daily",
  "arabic",
  "iman",
  "stories",
  "adab",
  "learning",
  "play",
] as const;
export type CategoryTheme = (typeof CATEGORY_THEMES)[number];
export type Category = { title: string; description: string; theme: CategoryTheme };
export const DAILY_CATEGORY = "দৈনন্দিন আমল";

const DEFINITIONS: Category[] = [
  { title: DAILY_CATEGORY, description: "প্রতিদিনের ভালো কাজ শিখি", theme: "daily" },
  { title: "আরবি ও কুরআন পাঠের প্রস্তুতি", description: "হরফ থেকে পড়ার পথে", theme: "arabic" },
  { title: "ঈমানের মৌলিক বিষয়", description: "বিশ্বাসের ভিত গড়ি", theme: "iman" },
  { title: "কুরআনের গল্প", description: "গল্পে গল্পে ভালো কাজ শিখি", theme: "stories" },
  { title: HABITS_ADAB, description: "প্রতিদিনের সুন্নত, সুন্দর ব্যবহার", theme: "adab" },
  { title: LEARNING, description: "নতুন কিছু জানতে শিখি", theme: "learning" },
  { title: PLAY_PUZZLE, description: "চাপ ছাড়া খেলি, ভাবি, খুঁজি", theme: "play" },
];

/** Existing groups stay untouched; unseen categories rotate through the visual themes. */
export function categoriesOf(games: GameMeta[]): Category[] {
  const groups = [...new Set(games.flatMap((game) => (game.group ? [game.group] : [])))];
  const titles = [...(games.some((game) => !game.group) ? [DAILY_CATEGORY] : []), ...groups];
  return titles.map(
    (title, index) =>
      DEFINITIONS.find((category) => category.title === title) ?? {
        title,
        description: "খেলতে খেলতে নতুন কিছু শিখি",
        theme: CATEGORY_THEMES[index % CATEGORY_THEMES.length] ?? "daily",
      },
  );
}

const categories = categoriesOf(GAMES);
export function categoryFor(game: GameMeta): Category {
  return (
    categories.find((category) => category.title === (game.group ?? DAILY_CATEGORY)) ?? {
      title: game.group ?? DAILY_CATEGORY,
      description: "খেলতে খেলতে নতুন কিছু শিখি",
      theme: "daily",
    }
  );
}
