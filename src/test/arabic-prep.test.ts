import { describe, expect, it } from "vitest";
import { ARABIC_PREP, GAMES } from "@/games/registry";
import { correctFeedback, correctFeedbackAudio, gentleFeedback, gentleFeedbackAudio } from "@/lib/feedback";
import { narrationLines } from "../../scripts/narration-lines";

const prep = GAMES.filter((game) => game.group === ARABIC_PREP);
const lessons = prep.flatMap((game) => game.lessons.map((lesson) => ({ game: game.id, lesson })));

describe("Arabic and Qur'an reading preparation games", () => {
  it("are seven games after the first ten, all waiting for an alem's review", () => {
    expect(prep.map((g) => g.id)).toEqual([
      "harakat",
      "joining",
      "sukun-shadda",
      "first-words",
      "makhraj",
      "quran-words",
      "arabic-numbers",
    ]);
    expect(GAMES.slice(10, 17)).toEqual(prep);
    for (const game of prep) expect(game.verified, game.id).toBe(false);
    for (const game of GAMES.slice(0, 10)) expect(game.group, game.id).toBeUndefined();
  });

  it("have four quiz questions, answers inside their options and sorting rounds built from the lesson's steps", () => {
    for (const { game, lesson } of lessons) {
      const stepIds = new Set(lesson.steps.map((s) => s.id));
      expect(lesson.quiz, game).toHaveLength(4);
      for (const q of lesson.quiz) {
        expect(q.answerIndex, `${game} ${q.question}`).toBeGreaterThanOrEqual(0);
        expect(q.answerIndex, `${game} ${q.question}`).toBeLessThan(q.options.length);
        expect(new Set(q.options).size, `${game} ${q.question}`).toBe(q.options.length);
      }
      for (const round of lesson.rounds) {
        expect(["sort", "pick"], `${game} ${round.id}`).toContain(round.type);
        if (round.type === "pick") {
          expect(round.answerIndex, `${game} ${round.id}`).toBeGreaterThanOrEqual(0);
          expect(round.answerIndex, `${game} ${round.id}`).toBeLessThan(round.options.length);
          const labels = round.options.map((o) => o.label);
          expect(new Set(labels).size, `${game} ${round.id}`).toBe(labels.length);
        }
        if (round.type === "sort")
          for (const id of round.stepIds) expect(stepIds.has(id), `${game} ${id}`).toBe(true);
      }
    }
  });

  it("never repeat an id or a clip id", () => {
    const clips: string[] = [];
    for (const { game, lesson } of lessons) {
      for (const ids of [
        lesson.steps.map((s) => s.id),
        lesson.extras.map((x) => x.id),
        lesson.rounds.map((r) => r.id),
        lesson.quiz.map((q) => q.id),
      ]) {
        expect(new Set(ids).size, game).toBe(ids.length);
      }
      clips.push(
        lesson.intro.audio,
        lesson.playIntro.audio,
        lesson.realLife.audio,
        ...lesson.steps.map((s) => s.audio),
        ...lesson.extras.map((x) => x.audio),
        ...lesson.quiz.map((q) => q.audio),
      );
      for (const round of lesson.rounds) if (round.type === "pick") clips.push(round.audio);
    }
    expect(new Set(clips).size).toBe(clips.length);
  });

  it("show every step as large Arabic writing, and numbers only in Arabic-Indic digits", () => {
    for (const { game, lesson } of lessons)
      for (const step of lesson.steps)
        expect(step.glyph, `${game} ${step.id}`).toMatch(/[\u0600-\u06FF]/);
    const numbers = prep.find((g) => g.id === "arabic-numbers");
    expect(numbers?.lessons.map((l) => l.steps.map((s) => s.glyph))).toEqual([
      ["١", "٢", "٣", "٤", "٥"],
      ["٦", "٧", "٨", "٩", "١٠"],
    ]);
    for (const lesson of numbers?.lessons ?? []) {
      expect(lesson.rounds.map((r) => r.type)).toEqual(["sort", "pick", "pick"]);
      for (const step of lesson.steps) expect(step.glyph).toMatch(/^[\u0660-\u0669]+$/);
    }
  });

  it("cite each Qur'an word with the word itself and where it is found", () => {
    const words = prep.find((g) => g.id === "quran-words")?.lessons[0]?.steps ?? [];
    expect(words).toHaveLength(8);
    for (const step of words) {
      expect(step.citation?.arabic, step.id).toBe(step.glyph);
      expect(step.citation?.source, step.id).toMatch(/^শব্দটি আছে: সূরা .+ [০-৯]+:[০-৯]+$/);
    }
  });

  it("never ask the narrator to read Arabic script, digits or pictures", () => {
    const ids = new Set<string>();
    for (const { lesson } of lessons) {
      for (const clip of [lesson.intro, lesson.playIntro, lesson.realLife, ...lesson.steps, ...lesson.extras, ...lesson.quiz]) ids.add(clip.audio);
      for (const round of lesson.rounds) if (round.type === "pick") ids.add(round.audio);
      for (const q of lesson.quiz) ids.add(correctFeedback(q.explain).audio).add(gentleFeedback(q.explain).audio);
      for (const round of lesson.rounds) if (round.type === "pick") ids.add(correctFeedback(round.explain).audio);
    }
    const spoken = narrationLines();
    for (const id of ids) {
      expect(spoken[id], id).toBeDefined();
      expect(spoken[id], id).not.toMatch(/[\u0600-\u06FF০-৯«»—+]|\p{Extended_Pictographic}/u);
    }
  });

  it("explain a right answer with praise and a wrong quiz answer kindly, each in its own recording", () => {
    for (const { game, lesson } of lessons) {
      for (const q of lesson.quiz) {
        expect(correctFeedback(q.explain).text).toBe(`মাশাআল্লাহ! একদম ঠিক হয়েছে। ${q.explain}`);
        expect(gentleFeedback(q.explain).text).toBe(`কোনো সমস্যা নেই, চলো জেনে নিই। ${q.explain}`);
        expect(correctFeedbackAudio(q.explain, "quiz-right"), `${game} ${q.explain}`).toBe(correctFeedback(q.explain).audio);
        expect(gentleFeedbackAudio(q.explain, "quiz-gentle"), `${game} ${q.explain}`).toBe(gentleFeedback(q.explain).audio);
      }
      for (const round of lesson.rounds) {
        if (round.type === "pick") expect(correctFeedbackAudio(round.explain, "play-right"), `${game} ${round.id}`).toBe(correctFeedback(round.explain).audio);
      }
    }
  });
});
