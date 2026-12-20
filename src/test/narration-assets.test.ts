import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { GAMES } from "@/games/registry";
import { correctFeedback, correctFeedbackAudio } from "@/lib/feedback";
import fixed from "../../scripts/narration.json";

type Clip = { id: string; voice: string; sha256: string; duration: number };
type Manifest = { expected: number; completed: number; voice: string; clips: Clip[] };
// The Arabic-preparation games have no recorded narration yet; their listen buttons stay silent.
const VOICED = GAMES.filter((game) => game.verified !== false);
const manifest = () => JSON.parse(readFileSync(resolve("scripts/male-narration-manifest.json"), "utf8")) as Manifest;

describe("bundled male Bangla narration", () => {
  it("bundles every generated male clip intact and never generates a qari clip", () => {
    const saved = manifest();
    expect(saved.voice).toBe("bn-in-podcaster-1");
    expect(saved.completed).toBe(saved.expected);
    expect(saved.clips).toHaveLength(saved.expected);
    for (const clip of saved.clips) {
      expect(clip.id).not.toContain("/");
      expect(clip.voice, clip.id).toBe(saved.voice);
      expect(clip.duration, clip.id).toBeGreaterThan(0);
      const bytes = readFileSync(resolve(`public/audio/${clip.id}.mp3`));
      expect(createHash("sha256").update(bytes).digest("hex"), clip.id).toBe(clip.sha256);
    }
  });

  it("covers fixed narration and audio references across all ten games", () => {
    const available = new Set(manifest().clips.map((clip) => clip.id));
    for (const id of Object.keys(fixed)) expect(available.has(id), id).toBe(true);
    function check(value: unknown): void {
      if (Array.isArray(value)) { value.forEach(check); return; }
      if (!value || typeof value !== "object") return;
      for (const [key, item] of Object.entries(value)) {
        if (key === "audio" && typeof item === "string") expect(available.has(item), item).toBe(true);
        else check(item);
      }
    }
    expect(VOICED).toHaveLength(10);
    check(VOICED);
  });

  it("plays the complete Islamic teaching explanation for every correct answer", () => {
    const available = new Set(manifest().clips.map((clip) => clip.id));
    for (const game of VOICED) for (const lesson of game.lessons) {
      const explanations = lesson.quiz.map((question) => question.explain);
      for (const round of lesson.rounds) {
        if (round.type === "pick") explanations.push(round.explain);
        if (round.type === "qibla") explanations.push("জায়নামাজ এখন কিবলার দিকে।");
      }
      for (const explanation of explanations) {
        const id = correctFeedback(explanation).audio;
        expect(available.has(id), `${game.id} ${explanation}`).toBe(true);
        expect(correctFeedbackAudio(explanation, "play-right")).toBe(id);
      }
    }
  });
});