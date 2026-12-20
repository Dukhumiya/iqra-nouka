import { describe, expect, it } from "vitest";
import { categoriesOf } from "@/games/categories";
import { GAMES } from "@/games/registry";

const game = GAMES[0]!;
describe("category presentation themes", () => {
  it("keeps the six named categories in their requested colour families", () => {
    const titles = [
      "দৈনন্দিন আমল",
      "আরবি ও কুরআন পাঠের প্রস্তুতি",
      "ঈমানের মৌলিক বিষয়",
      "কুরআনের গল্প",
      "ভালো অভ্যাস ও আদব",
      "বাংলা, গণিত ও সাধারণ জ্ঞান",
    ];
    expect(
      categoriesOf(titles.map((group) => ({ ...game, group }))).map((category) => category.theme),
    ).toEqual(["daily", "arabic", "iman", "stories", "adab", "learning"]);
  });
  it("automatically gives the next unseen category the next theme and wraps after six", () => {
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
      // five unseen groups follow at positions 5 to 9: they rotate by position and wrap after six
      "learning",
      "daily",
      "arabic",
      "iman",
      "stories",
    ]);
  });
});
