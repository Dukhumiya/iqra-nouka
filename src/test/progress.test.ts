import { describe, expect, it } from "vitest";
import { DAILY_LESSON_LIMIT, canPlayToday, emptyProgress, lessonsDoneToday, recordLesson, starsFor } from "@/lib/progress";
import { maxScore, misplaced, roundPoints } from "@/lib/scoring";
import { wuduContent } from "@/games/wudu";

describe("daily lesson limit", () => {
  it("stops after the daily limit and opens again the next day", () => {
    let p = emptyProgress();
    for (let i = 0; i < DAILY_LESSON_LIMIT; i++) {
      expect(canPlayToday(p, "2026-12-19")).toBe(true);
      p = recordLesson(p, "wudu", 5, 2, "2026-12-19");
    }
    expect(lessonsDoneToday(p, "2026-12-19")).toBe(DAILY_LESSON_LIMIT);
    expect(canPlayToday(p, "2026-12-19")).toBe(false);
    expect(canPlayToday(p, "2026-12-20")).toBe(true);
  });

  it("keeps the best stars and score on the device record", () => {
    let p = recordLesson(emptyProgress(), "wudu", 10, 3, "2026-12-19");
    p = recordLesson(p, "wudu", 4, 1, "2026-12-19");
    expect(p.games["wudu"]).toEqual({ bestStars: 3, bestScore: 10, plays: 2, lastDay: "2026-12-19" });
  });
});

describe("score and stars", () => {
  it("always gives at least one star and three for a near-perfect lesson", () => {
    expect(starsFor(0, 11)).toBe(1);
    expect(starsFor(6, 11)).toBe(2);
    expect(starsFor(11, 11)).toBe(3);
  });

  it("gives 2 points for a first-try sort and 1 otherwise", () => {
    expect(roundPoints(true)).toBe(2);
    expect(roundPoints(false)).toBe(1);
    expect(maxScore(3, 5)).toBe(11);
  });

  it("finds only the steps that are out of place", () => {
    expect(misplaced(["a", "c", "b", "d"], ["a", "b", "c", "d"])).toEqual(["c", "b"]);
    expect(misplaced(["a", "b"], ["a", "b"])).toEqual([]);
  });
});

describe("wudu content (Hanafi)", () => {
  it("has the four fard in order: face, arms with elbows, head masah, feet with ankles", () => {
    const fard = wuduContent.steps.filter((s) => s.kind === "ফরজ").map((s) => s.id);
    expect(fard).toEqual(["face", "arms", "head", "feet"]);
  });

  it("has a quiz of 3 to 5 questions", () => {
    expect(wuduContent.quiz.length).toBeGreaterThanOrEqual(3);
    expect(wuduContent.quiz.length).toBeLessThanOrEqual(5);
  });
});
