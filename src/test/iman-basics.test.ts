import { describe, expect, it } from "vitest";
import { GAMES, IMAN_BASICS } from "@/games/registry";
import { islandsOf } from "@/lib/collection";
import { sitemapPaths } from "@/lib/sitemap";
import { narrationLines } from "../../scripts/narration-lines";

const IDS = ["kalima", "asma", "iman-house", "pillars", "shukr", "body-gift"];
const ARABIC = /[\u0600-\u06FF]/;
const FACE =
  /[\u{1F600}-\u{1F64F}\u{1F466}-\u{1F478}\u{1F9D0}-\u{1F9DF}\u{1F910}-\u{1F92F}\u{1F970}-\u{1F97A}\u{263A}\u{2639}]/u;
const FEAR = /জাহান্নাম|শাস্তি|গুনাহ/;

const iman = GAMES.filter((game) => game.group === IMAN_BASICS);
const lessons = iman.flatMap((game) => game.lessons.map((lesson) => ({ game: game.id, lesson })));

describe("ঈমানের মৌলিক বিষয়", () => {
  it("is six games after the Arabic-preparation games, all waiting for an alem's review", () => {
    expect(iman.map((game) => game.id)).toEqual(IDS);
    expect(GAMES.slice(17, 23)).toEqual(iman);
    for (const game of iman) expect(game.verified, game.id).toBe(false);
    expect(iman.map((game) => game.lessons.length)).toEqual([1, 2, 1, 1, 1, 1]);
  });

  it("forms the third home island and is listed in the sitemap", () => {
    const islands = islandsOf(GAMES);
    expect(islands.map((island) => island.title)[2]).toBe(IMAN_BASICS);
    expect(islands[2]?.games.map((game) => game.id)).toEqual(IDS);
    for (const id of IDS) expect(sitemapPaths(GAMES)).toContain(`/games/${id}`);
  });

  it("has three quiz questions, answers in range and sorting rounds built from real steps", () => {
    for (const { game, lesson } of lessons) {
      const stepIds = lesson.steps.map((step) => step.id);
      expect(lesson.quiz, game).toHaveLength(3);
      for (const q of lesson.quiz) {
        expect(q.answerIndex, `${game} ${q.question}`).toBeGreaterThanOrEqual(0);
        expect(q.answerIndex, `${game} ${q.question}`).toBeLessThan(q.options.length);
      }
      for (const round of lesson.rounds) {
        expect(["sort", "pick"], `${game} ${round.id}`).toContain(round.type);
        if (round.type === "sort") {
          expect(round.stepIds.length, `${game} ${round.id}`).toBeGreaterThan(1);
          for (const id of round.stepIds) expect(stepIds, `${game} ${id}`).toContain(id);
          expect(new Set(round.stepIds).size, `${game} ${round.id}`).toBe(round.stepIds.length);
        }
        if (round.type === "pick") {
          expect(round.answerIndex, `${game} ${round.id}`).toBeGreaterThanOrEqual(0);
          expect(round.answerIndex, `${game} ${round.id}`).toBeLessThan(round.options.length);
        }
      }
    }
  });

  it("keeps Arabic script to the big card writing and the citations", () => {
    for (const { game, lesson } of lessons) {
      const bangla: (string | undefined)[] = [
        lesson.intro.text,
        lesson.intro.say,
        lesson.playIntro.text,
        lesson.realLife.text,
      ];
      for (const card of [...lesson.steps, ...lesson.extras])
        bangla.push(
          card.title,
          card.text,
          card.say,
          card.citation?.transliteration,
          card.citation?.meaning,
          card.citation?.source,
        );
      for (const step of lesson.steps) bangla.push(step.note);
      for (const round of lesson.rounds) {
        if (round.type === "sort") bangla.push(round.title);
        if (round.type === "pick")
          bangla.push(
            round.prompt,
            round.say,
            round.explain,
            ...round.options.map((option) => option.label),
          );
      }
      for (const q of lesson.quiz) bangla.push(q.question, q.say, q.explain, ...q.options);
      for (const text of bangla) {
        if (text === undefined) continue;
        expect(text, `${game}: ${text}`).not.toMatch(ARABIC);
        expect(text, `${game}: ${text}`).not.toMatch(FEAR);
      }
    }
  });

  it("gives every citation its Arabic, Bangla transliteration, meaning and source, and no recitation clip", () => {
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
    expect(citations).toBe(10);
  });

  it("shows no face emoji on a card, an option or a game tile", () => {
    for (const game of iman) expect(game.emoji, game.id).not.toMatch(FACE);
    for (const { game, lesson } of lessons) {
      const emojis = [
        ...lesson.steps.map((step) => step.emoji ?? ""),
        ...lesson.extras.map((extra) => extra.emoji),
        ...lesson.rounds.flatMap((round) =>
          round.type === "pick" ? round.options.map((option) => option.emoji ?? "") : [],
        ),
        lesson.reward?.emoji ?? "",
      ];
      for (const emoji of emojis) expect(emoji, `${game} ${emoji}`).not.toMatch(FACE);
    }
  });

  it("never asks the narrator to read Arabic script", () => {
    const spoken = narrationLines();
    for (const { game, lesson } of lessons) {
      const ids = [
        lesson.intro.audio,
        lesson.playIntro.audio,
        lesson.realLife.audio,
        ...lesson.steps.map((s) => s.audio),
        ...lesson.extras.map((x) => x.audio),
        ...lesson.quiz.map((q) => q.audio),
      ];
      for (const round of lesson.rounds) if (round.type === "pick") ids.push(round.audio);
      for (const id of ids) {
        expect(spoken[id], `${game} ${id}`).toBeDefined();
        expect(spoken[id], `${game} ${id}`).not.toMatch(ARABIC);
      }
    }
  });
});
