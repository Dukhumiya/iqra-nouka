import { describe, expect, it } from "vitest";
import { categoriesOf } from "@/games/categories";
import { GAMES, PLAY_PUZZLE } from "@/games/registry";

const game = GAMES[0]!;
describe("category presentation themes", () => {
  it("keeps the seven named categories in their requested colour families", () => {
    const titles = [
      "দৈনন্দিন আমল",
      "আরবি ও কুরআন পাঠের প্রস্তুতি",
      "ঈমানের মৌলিক বিষয়",
      "কুরআনের গল্প",
      "ভালো অভ্যাস ও আদব",
      "বাংলা, গণিত ও সাধারণ জ্ঞান",
      PLAY_PUZZLE,
    ];
    expect(
      categoriesOf(titles.map((group) => ({ ...game, group }))).map((category) => category.theme),
    ).toEqual(["daily", "arabic", "iman", "stories", "adab", "learning", "play"]);
  });
  it("automatically gives the next unseen category the next theme and wraps after seven", () => {
    const games = [
      ...GAMES,
      ...Array.from({ length: 5 }, (_, i) => ({ ...game, id: `extra-${i}`, group: `নতুন ${i}` })),
    ];
    expect(categoriesOf(games).map((category) => category.theme)).toEqual([
      "daily",
      "arabic",
      "iman",
      "adab",
      "learning",
      "play",
      // five unseen groups follow at positions 6 to 10: they rotate by position and wrap after seven
      "play",
      "daily",
      "arabic",
      "iman",
      "stories",
    ]);
  });
});
