import { describe, expect, it } from "vitest";
import { categoriesOf } from "@/games/categories";
import { GAMES, HABITS_ADAB } from "@/games/registry";
import { hasGameIcon } from "@/components/kid/GameIcon";
import { islandsOf } from "@/lib/collection";
import { sitemapPaths } from "@/lib/sitemap";
import { narrationLines } from "../../scripts/narration-lines";

const IDS = [
  "miswak",
  "bedtime",
  "truth",
  "animal-kindness",
  "save-water",
  "jumuah",
  "adhan-answer",
];
const ARABIC = /[\u0600-\u06FF]/;
// Faces and people-with-faces (😀-🙏, 🤐 🤫 🙈 🙋 👫) and animals (🐀-🐿, 🦀-🦮).
// The paw print 🐾 is the one mark the owner allows: an animal is shown by an object, never drawn.
const FACE_OR_ANIMAL =
  /[\u{1F600}-\u{1F64F}\u{1F910}\u{1F92B}\u{1F46B}\u{1F400}-\u{1F43D}\u{1F43F}\u{1F980}-\u{1F9AE}]/u;
const FEAR = /জাহান্নাম|শাস্তি|গুনাহ|হারাম/;

const habits = GAMES.filter((game) => game.group === HABITS_ADAB);
const lessons = habits.flatMap((game) => game.lessons.map((lesson) => ({ game: game.id, lesson })));

describe("ভালো অভ্যাস ও আদব", () => {
  it("is seven games after the iman games, all waiting for an alem's review", () => {
    expect(habits.map((game) => game.id)).toEqual(IDS);
    expect(GAMES.slice(23, 30)).toEqual(habits);
    for (const game of habits) expect(game.verified, game.id).toBe(false);
    expect(habits.map((game) => game.lessons.length)).toEqual([1, 1, 1, 1, 1, 1, 1]);
  });

  it("forms the fourth home island in the rose family and is listed in the sitemap", () => {
    const category = categoriesOf(GAMES).find((item) => item.title === HABITS_ADAB);
    expect(category?.theme).toBe("adab");
    const islands = islandsOf(GAMES);
    expect(islands.map((island) => island.title)[3]).toBe(HABITS_ADAB);
    expect(islands[3]?.games.map((game) => game.id)).toEqual(IDS);
    for (const id of IDS) expect(sitemapPaths(GAMES)).toContain(`/games/${id}`);
  });

  it("gives every new game its own icon", () => {
    for (const id of IDS) expect(hasGameIcon(id), id).toBe(true);
    expect(hasGameIcon("no-such-game")).toBe(false);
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
        expect(["sort", "pick", "listen"], `${game} ${round.id}`).toContain(round.type);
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

  it("keeps the answers the owner wrote for the rounds that are not the first option", () => {
    const answers = Object.fromEntries(
      lessons.map(({ game, lesson }) => [
        game,
        lesson.rounds.flatMap((round) => (round.type === "pick" ? [round.answerIndex] : [])),
      ]),
    );
    expect(answers).toEqual({
      miswak: [0, 0],
      bedtime: [0],
      truth: [0, 1, 1],
      "animal-kindness": [0, 2, 1],
      "save-water": [1, 0, 2],
      jumuah: [1, 2],
      "adhan-answer": [1, 1],
    });
  });

  it("keeps Arabic script to the big card writing and the citations, with no fear words", () => {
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
        if (round.type === "listen")
          bangla.push(round.title, round.text, ...round.parts.map((part) => part.say));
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
        expect(text, `${game}: ${text}`).not.toMatch(/ওযু|ﷺ/);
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
    expect(citations).toBe(13);
  });

  it("shows no face and no animal emoji on a card, an option, a reward or a game tile", () => {
    expect("😀").toMatch(FACE_OR_ANIMAL);
    expect("🐈").toMatch(FACE_OR_ANIMAL);
    expect("🦆").toMatch(FACE_OR_ANIMAL);
    for (const game of habits) expect(game.emoji, game.id).not.toMatch(FACE_OR_ANIMAL);
    for (const { game, lesson } of lessons) {
      const emojis = [
        ...lesson.steps.map((step) => step.emoji ?? ""),
        ...lesson.extras.map((extra) => extra.emoji),
        ...lesson.rounds.flatMap((round) =>
          round.type === "pick" ? round.options.map((option) => option.emoji ?? "") : [],
        ),
        lesson.reward?.emoji ?? "",
      ];
      for (const emoji of emojis) expect(emoji, `${game} ${emoji}`).not.toMatch(FACE_OR_ANIMAL);
    }
  });

  it("never asks the narrator to read Arabic script, and speaks only the meaning of the adhan", () => {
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
      for (const round of lesson.rounds) {
        if (round.type === "pick") ids.push(round.audio);
        if (round.type === "listen") ids.push(...round.parts.map((part) => part.audio));
      }
      for (const id of ids) {
        expect(spoken[id], `${game} ${id}`).toBeDefined();
        expect(spoken[id], `${game} ${id}`).not.toMatch(ARABIC);
      }
    }
    const adhan = Object.entries(spoken).filter(([id]) => id.startsWith("adhan-answer-"));
    expect(adhan.length).toBeGreaterThan(10);
    for (const [id, line] of adhan)
      expect(line, id).not.toMatch(/আকবার|আশহাদু|হাইয়া|লা হাওলা|লা ইলাহা|আল্লাহুম্মা/);
  });
});
