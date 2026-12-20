import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { hasGameIcon } from "@/components/kid/GameIcon";
import { Visual } from "@/components/kid/Visual";
import { CONSONANTS } from "@/games/bangla-consonants";
import { VOWELS } from "@/games/bangla-vowels";
import { categoriesOf } from "@/games/categories";
import { GAMES, LEARNING } from "@/games/registry";
import { banglaFit, hasArabic } from "@/lib/bangla";
import { islandsOf } from "@/lib/collection";
import { correctFeedback, gentleFeedback } from "@/lib/feedback";
import { sitemapPaths } from "@/lib/sitemap";
import { narrationLines } from "../../scripts/narration-lines";

afterEach(cleanup);

const IDS = [
  "bangla-vowels",
  "bangla-consonants",
  "dharapat",
  "date-maths",
  "two-calendars",
  "desh-nature",
  "shapes-colours",
];
const ARABIC = /[\u0600-\u06FF]/;
// Faces (😀-🙏, 🌛 🌜 🌝 🌞) and animals (🐀-🐿, 🦀-🦮).
const FACE_OR_ANIMAL =
  /[\u{1F600}-\u{1F64F}\u{1F31B}-\u{1F31E}\u{1F400}-\u{1F43F}\u{1F980}-\u{1F9AE}]/u;

const learning = GAMES.filter((game) => game.group === LEARNING);
const lessons = learning.flatMap((game) =>
  game.lessons.map((lesson) => ({ game: game.id, lesson })),
);

const DIGITS = "০১২৩৪৫৬৭৮৯";
const num = (text: string) => Number([...text].map((d) => DIGITS.indexOf(d)).join(""));
const SUM = /^([০-৯]+) ([+−×]) ([০-৯]+) = (.+)$/;
function result(a: string, sign: string, b: string): number {
  return sign === "+" ? num(a) + num(b) : sign === "−" ? num(a) - num(b) : num(a) * num(b);
}
const WORDS: Record<string, number> = {
  এক: 1,
  দুই: 2,
  তিন: 3,
  চার: 4,
  পাঁচ: 5,
  ছয়: 6,
  সাত: 7,
  আট: 8,
  নয়: 9,
  দশ: 10,
  বারো: 12,
  চৌদ্দ: 14,
  পনেরো: 15,
  ষোলো: 16,
  আঠারো: 18,
  বিশ: 20,
  পঁচিশ: 25,
  ত্রিশ: 30,
  পঁয়ত্রিশ: 35,
  চল্লিশ: 40,
  পঁয়তাল্লিশ: 45,
  পঞ্চাশ: 50,
};

describe("বাংলা, গণিত ও সাধারণ জ্ঞান", () => {
  it("is seven games after the habits island, all waiting for review", () => {
    expect(learning.map((game) => game.id)).toEqual(IDS);
    expect(GAMES.slice(30, 37)).toEqual(learning);
    for (const game of learning) expect(game.verified, game.id).toBe(false);
    expect(learning.map((game) => game.lessons.length)).toEqual([2, 4, 4, 2, 2, 1, 2]);
  });

  it("forms the fifth home island in the olive learning family and is listed in the sitemap", () => {
    const categories = categoriesOf(GAMES);
    expect(categories.find((item) => item.title === LEARNING)?.theme).toBe("learning");
    expect(categories.filter((item) => item.theme === "learning")).toHaveLength(1);
    const islands = islandsOf(GAMES);
    expect(islands.length).toBeGreaterThanOrEqual(5);
    expect(islands[4]?.title).toBe(LEARNING);
    expect(islands[4]?.games.map((game) => game.id)).toEqual(IDS);
    for (const id of IDS) expect(sitemapPaths(GAMES)).toContain(`/games/${id}`);
  });

  it("gives every new game its own icon", () => {
    for (const id of IDS) expect(hasGameIcon(id), id).toBe(true);
  });

  it("teaches the eleven vowels and thirty-nine consonants in the table order", () => {
    const letters = (id: string) =>
      GAMES.find((game) => game.id === id)?.lessons.flatMap((lesson) =>
        lesson.steps.map((step) => step.glyph),
      );
    expect(letters("bangla-vowels")).toEqual(VOWELS.map((row) => row[1]));
    expect(letters("bangla-vowels")).toHaveLength(11);
    expect(letters("bangla-consonants")).toEqual(CONSONANTS.map((row) => row[2]));
    expect(letters("bangla-consonants")).toHaveLength(39);
  });

  it("has three quiz questions, answers in range and sorting rounds built from real steps", () => {
    for (const { game, lesson } of lessons) {
      const stepIds = lesson.steps.map((step) => step.id);
      expect(lesson.quiz, game).toHaveLength(3);
      expect(lesson.realLife.text.length, game).toBeGreaterThan(0);
      for (const q of lesson.quiz) expect(q.options[q.answerIndex], q.question).toBeDefined();
      for (const round of lesson.rounds) {
        expect(["sort", "pick"], `${game} ${round.id}`).toContain(round.type);
        if (round.type === "sort") {
          expect(round.stepIds.length, `${game} ${round.id}`).toBeGreaterThan(1);
          for (const id of round.stepIds) expect(stepIds, `${game} ${id}`).toContain(id);
          expect(new Set(round.stepIds).size, `${game} ${round.id}`).toBe(round.stepIds.length);
        }
        if (round.type === "pick")
          expect(round.options[round.answerIndex], `${game} ${round.id}`).toBeDefined();
      }
    }
  });

  it("keeps Arabic script inside the citations only", () => {
    for (const { game, lesson } of lessons) {
      const bangla: (string | undefined)[] = [
        lesson.intro.text,
        lesson.intro.say,
        lesson.playIntro.text,
        lesson.realLife.text,
      ];
      for (const card of [...lesson.steps, ...lesson.extras])
        bangla.push(card.title, card.text, card.say);
      for (const step of lesson.steps) bangla.push(step.glyph);
      for (const round of lesson.rounds) {
        if (round.type === "sort") bangla.push(round.title);
        if (round.type === "listen") bangla.push(...round.parts.map((part) => part.say));
        if (round.type === "pick")
          bangla.push(round.prompt, round.say, round.explain, ...round.options.map((o) => o.label));
      }
      for (const q of lesson.quiz) bangla.push(q.question, q.say, q.explain, ...q.options);
      for (const text of bangla) {
        if (text === undefined) continue;
        expect(text, `${game}: ${text}`).not.toMatch(ARABIC);
        expect(text, `${game}: ${text}`).not.toMatch(/ওযু|ﷺ|জাহান্নাম|শাস্তি|গুনাহ|হারাম/);
        expect(text, `${game}: ${text}`).not.toMatch(/[*]|\dx\d/);
      }
    }
  });

  it("gives every citation its Arabic, transliteration, meaning and source, and no recitation clip", () => {
    let citations = 0;
    for (const { game, lesson } of lessons) {
      for (const card of [...lesson.steps, ...lesson.extras]) {
        expect("recitation" in card, `${game} ${card.id}`).toBe(false);
        if (!card.citation) continue;
        citations += 1;
        expect(card.citation.arabic, `${game} ${card.id}`).toMatch(ARABIC);
        for (const part of [
          card.citation.transliteration,
          card.citation.meaning,
          card.citation.source,
        ])
          expect(part.trim().length, `${game} ${card.id}`).toBeGreaterThan(0);
      }
    }
    expect(citations).toBe(6);
  });

  it("shows no face and no animal emoji anywhere", () => {
    for (const sample of ["😀", "🙏", "🌛", "🌝", "🐈", "🐟", "🦆"])
      expect(sample).toMatch(FACE_OR_ANIMAL);
    for (const game of learning) expect(game.emoji, game.id).not.toMatch(FACE_OR_ANIMAL);
    for (const { game, lesson } of lessons)
      expect(JSON.stringify(lesson), game).not.toMatch(FACE_OR_ANIMAL);
  });

  it("gets every sum right in the counting and date-garden games", () => {
    let sums = 0;
    const games = lessons.filter(({ game }) => game === "dharapat" || game === "date-maths");
    for (const { game, lesson } of games) {
      for (const step of lesson.steps) {
        const sum = SUM.exec(step.glyph ?? "");
        if (!sum) continue;
        sums += 1;
        const [, a = "", sign = "", b = "", c = ""] = sum;
        expect(num(c), `${game} ${step.glyph}`).toBe(result(a, sign, b));
        // The title says the same sum in words: "দুই গুণ সাত সমান চৌদ্দ".
        const words = step.title.split(" ");
        expect(WORDS[words[0] ?? ""], step.title).toBe(num(a));
        expect(WORDS[words[2] ?? ""], step.title).toBe(num(b));
        expect(WORDS[words[4] ?? ""], step.title).toBe(num(c));
      }
      for (const round of lesson.rounds) {
        if (round.type !== "pick") continue;
        const sum = SUM.exec(round.prompt);
        if (!sum) continue;
        sums += 1;
        const [, a = "", sign = "", b = "", c = ""] = sum;
        expect(c, round.prompt).toBe("কত?");
        expect(num(round.options[round.answerIndex]?.label ?? ""), round.prompt).toBe(
          result(a, sign, b),
        );
      }
      for (const q of lesson.quiz) {
        const sum = SUM.exec(q.question);
        if (!sum) continue;
        sums += 1;
        const [, a = "", sign = "", b = "", c = ""] = sum;
        expect(c, q.question).toBe("?");
        expect(num(q.options[q.answerIndex] ?? ""), q.question).toBe(result(a, sign, b));
      }
    }
    // 20 table lines + 4 worked sums, 6 "কত?" rounds, 12 quiz sums
    expect(sums).toBe(42);
  });

  it("never asks the narrator to read a sign, a picture, a long number or Arabic", () => {
    const spoken = narrationLines();
    let checked = 0;
    for (const { game, lesson } of lessons) {
      const ids = [
        lesson.intro.audio,
        lesson.playIntro.audio,
        lesson.realLife.audio,
        ...lesson.steps.map((s) => s.audio),
        ...lesson.extras.map((x) => x.audio),
        ...lesson.quiz.map((q) => q.audio),
        ...lesson.quiz.map((q) => correctFeedback(q.explain).audio),
        ...lesson.quiz.map((q) => gentleFeedback(q.explain).audio),
      ];
      for (const round of lesson.rounds)
        if (round.type === "pick") ids.push(round.audio, correctFeedback(round.explain).audio);
      for (const id of ids) {
        const line = spoken[id];
        checked += 1;
        expect(line, `${game} ${id}`).toBeDefined();
        expect(line, `${game} ${id}`).not.toMatch(/[+−×=]/);
        expect(line, `${game} ${id}`).not.toMatch(/\p{Extended_Pictographic}/u);
        expect(line, `${game} ${id}`).not.toMatch(/[০-৯]{2,}/);
        expect(line, `${game} ${id}`).not.toMatch(ARABIC);
      }
    }
    expect(checked).toBeGreaterThan(400);
  });
});

describe("large writing on a card", () => {
  it("draws Bangla in the Bangla font, left to right, and never as Arabic pen strokes", () => {
    for (const glyph of ["অ", "ঁ", "১০", "কাঁঠাল", "৫ × ১০ = ৫০"]) {
      const { container, queryByTestId } = render(<Visual visual={{ glyph }} size="lg" />);
      const writing = container.querySelector("[data-glyph-fit]");
      expect(queryByTestId("write-glyph"), glyph).toBeNull();
      expect(writing?.getAttribute("lang"), glyph).toBe("bn");
      expect(writing?.getAttribute("dir"), glyph).toBe("ltr");
      expect(writing?.className, glyph).toContain("font-sans");
      expect(writing?.className, glyph).not.toContain("font-arabic");
      cleanup();
    }
    expect(["অ", "ঁ", "১০", "কাঁঠাল", "৫ × ১০ = ৫০"].map(banglaFit)).toEqual([
      "letter",
      "letter",
      "marked",
      "marked",
      "phrase",
    ]);
  });

  it("leaves Arabic writing as it was", () => {
    expect(hasArabic("ب")).toBe(true);
    expect(hasArabic("অ")).toBe(false);
    const letter = render(<Visual visual={{ glyph: "ب" }} alt="বা" size="lg" />);
    expect(letter.queryByTestId("write-glyph")).not.toBeNull();
    cleanup();
    const small = render(<Visual visual={{ glyph: "ب" }} size="md" />);
    const writing = small.container.querySelector("[data-glyph-fit]");
    expect(writing?.getAttribute("lang")).toBe("ar");
    expect(writing?.getAttribute("dir")).toBe("rtl");
    expect(writing?.className).toContain("font-arabic");
    expect(writing?.getAttribute("data-glyph-fit")).toBe("letter");
  });
});
