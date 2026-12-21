import { describe, expect, it } from "vitest";
import { GAMES, findGame, lessonIndexFor, todaysGame } from "@/games/registry";
import { LETTERS } from "@/games/letters";
import letterStrokes from "@/games/letter-strokes.json";
import { facesTarget } from "@/lib/scoring";

const lessons = GAMES.flatMap((game) => game.lessons.map((lesson) => ({ game: game.id, lesson })));

describe("movement and writing", () => {
  it("has pen strokes for all 28 letters, so every letter can write itself", () => {
    for (const letter of LETTERS) {
      const strokes = (letterStrokes as Record<string, { s: unknown[] }>)[letter.glyph];
      expect(strokes?.s.length ?? 0, letter.name).toBeGreaterThan(0);
    }
  });

  it("shows a movement as at least two pictures", () => {
    for (const { game, lesson } of lessons) {
      for (const step of lesson.steps) if (step.frames) expect(step.frames.length, `${game} ${step.id}`).toBeGreaterThanOrEqual(2);
    }
  });

  it("wipes the head and the ears once in wudu, and washes three times", () => {
    const wudu = findGame("wudu")?.lessons[0];
    const repeats = (id: string) => {
      const frames = wudu?.steps.find((s) => s.id === id)?.frames ?? [];
      return frames.filter((f) => f === frames[0]).length;
    };
    const ids = wudu?.steps.filter((s) => s.frames).map((s) => s.id) ?? [];
    expect(ids).toHaveLength(8);
    const [hands, mouth, nose, face, arms, head, ears, feet] = ids;
    for (const id of [hands, mouth, nose, face, arms, feet]) expect(repeats(id ?? ""), id).toBe(3);
    expect(wudu?.steps.find((s) => s.id === head)?.frames).toHaveLength(3);
    expect(wudu?.steps.find((s) => s.id === ears)?.frames).toHaveLength(2);
  });
});

describe("all games", () => {
  it("are all playable: every game has at least one lesson", () => {
    expect(GAMES.map((g) => g.id)).toEqual(["wudu", "namaz", "food", "prophets", "letters", "surah", "adab", "dua", "qibla", "sadaqah", "harakat", "joining", "sukun-shadda", "first-words", "makhraj", "quran-words", "arabic-numbers", "kalima", "asma", "iman-house", "pillars", "shukr", "body-gift", "miswak", "bedtime", "truth", "animal-kindness", "save-water", "jumuah", "adhan-answer", "bangla-vowels", "bangla-consonants", "dharapat", "date-maths", "two-calendars", "desh-nature", "shapes-colours", "memory-cards", "day-order", "pattern-colour", "moon-sky", "honest-shop", "halal-kitchen", "masjid-maze", "hidden-stars"]);
    for (const game of GAMES) expect(game.lessons.length, game.id).toBeGreaterThan(0);
  });

  it("follow the same structure: steps to learn, something to play, a quiz of 3 to 5 questions, a real-life task", () => {
    for (const { game, lesson } of lessons) {
      expect(lesson.steps.length, game).toBeGreaterThan(0);
      expect(lesson.rounds.length, game).toBeGreaterThan(0);
      expect(lesson.quiz.length, game).toBeGreaterThanOrEqual(3);
      expect(lesson.quiz.length, game).toBeLessThanOrEqual(5);
      expect(lesson.realLife.text.length, game).toBeGreaterThan(0);
    }
  });

  it("have answers that exist, and sorting rounds built only from that lesson's steps", () => {
    for (const { game, lesson } of lessons) {
      const stepIds = new Set(lesson.steps.map((s) => s.id));
      for (const q of lesson.quiz) expect(q.options[q.answerIndex], `${game} ${q.question}`).toBeDefined();
      for (const round of lesson.rounds) {
        if (round.type === "pick") expect(round.options[round.answerIndex], `${game} ${round.id}`).toBeDefined();
        if (round.type === "sort") for (const id of round.stepIds) expect(stepIds.has(id), `${game} ${id}`).toBe(true);
      }
    }
  });

  it("give every ayah or hadith its Arabic, Bangla transliteration, meaning and source", () => {
    for (const { game, lesson } of lessons) {
      for (const card of [...lesson.steps, ...lesson.extras]) {
        if (!card.citation) continue;
        for (const part of [card.citation.arabic, card.citation.transliteration, card.citation.meaning, card.citation.source]) {
          expect(part.trim().length, `${game} ${card.id}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it("never show a face emoji", () => {
    const faces = /[\u{1F600}-\u{1F64F}\u{1F466}-\u{1F478}\u{1F9D0}-\u{1F9DF}]/u;
    for (const { game, lesson } of lessons) {
      const emojis = [...lesson.steps.map((s) => s.emoji ?? ""), ...lesson.extras.map((x) => x.emoji), ...lesson.rounds.flatMap((r) => (r.type === "pick" ? r.options.map((o) => o.emoji ?? "") : []))];
      for (const emoji of emojis) expect(faces.test(emoji), `${game} ${emoji}`).toBe(false);
    }
  });
});

describe("namaz content (Hanafi)", () => {
  it("marks the fard, wajib parts of salat", () => {
    const steps = findGame("namaz")?.lessons[0]?.steps ?? [];
    const kind = (id: string) => steps.find((s) => s.id === id)?.kind;
    for (const id of ["takbir", "qiyam", "ruku", "sajdah", "qadah"]) expect(kind(id), id).toBe("ফরজ");
    for (const id of ["qawmah", "jalsa", "salam"]) expect(kind(id), id).toBe("ওয়াজিব");
  });
});

describe("surah lessons", () => {
  it("show every ayah in a citation card, where the Arabic voice says it", () => {
    const surah = findGame("surah");
    expect(surah?.lessons.map((l) => l.steps.length)).toEqual([5, 4]);
    for (const lesson of surah?.lessons ?? []) {
      for (const step of lesson.steps) {
        expect(step.citation?.arabic, step.id).toMatch(/[\u0600-\u06FF]/);
        expect("recitation" in step, step.id).toBe(false);
      }
    }
  });
});

describe("letters garden", () => {
  it("teaches all 28 letters, seven per lesson, each exactly once", () => {
    expect(LETTERS.length).toBe(28);
    const taught = (findGame("letters")?.lessons ?? []).flatMap((l) => l.steps.map((s) => s.glyph));
    expect(taught.length).toBe(28);
    expect(new Set(taught).size).toBe(28);
  });
});

describe("lesson choice", () => {
  it("gives the next lesson after each finished one and starts again at the end", () => {
    const letters = findGame("letters");
    if (!letters) throw new Error("letters game missing");
    expect([0, 1, 2, 3, 4].map((plays) => lessonIndexFor(letters, plays))).toEqual([0, 1, 2, 3, 0]);
  });

  it("offers the first unplayed game as today's lesson, then one game per day in turn", () => {
    expect(todaysGame({}, 0)?.id).toBe("wudu");
    expect(todaysGame({ wudu: 2 }, 0)?.id).toBe("namaz");
    const count = GAMES.length;
    const all = Object.fromEntries(GAMES.map((g) => [g.id, 1]));
    expect(todaysGame(all, count + 2)?.id).toBe("food");
    expect(todaysGame(all, count + 3)?.id).toBe("prophets");
  });
});

describe("qibla round", () => {
  it("is right only when the mat points at the landmark", () => {
    expect(facesTarget(90, 90)).toBe(true);
    expect(facesTarget(450, 90)).toBe(true);
    expect(facesTarget(-270, 90)).toBe(true);
    expect(facesTarget(135, 90)).toBe(false);
    expect(facesTarget(270, 90)).toBe(false);
  });
});
