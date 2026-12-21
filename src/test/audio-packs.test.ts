import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { GAMES } from "@/games/registry";
import { ALL_CLIPS, CORE_CLIPS, clipsForGame } from "@/lib/audio-packs";
import { bytesOf, formatMB, quietAllowed, type AudioIndex } from "@/lib/audio-save";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import { buildAudioIndex } from "../../scripts/audio-index";
import fixed from "../../scripts/narration.json";

const index = JSON.parse(readFileSync(resolve("public/audio-index.json"), "utf8")) as AudioIndex;

describe("voice packs for offline play", () => {
  it("covers every bundled clip, with nothing left out and nothing unknown", () => {
    const manifest = JSON.parse(
      readFileSync(resolve("scripts/male-narration-manifest.json"), "utf8"),
    ) as { clips: { id: string }[] };
    const arabic = JSON.parse(
      readFileSync(resolve("scripts/arabic-voice-manifest.json"), "utf8"),
    ) as { clips: { id: string }[] };
    const bundled = [...manifest.clips, ...arabic.clips].map((clip) => clip.id).sort();
    expect(readdirSync(resolve("public/audio")).filter((name) => name.endsWith(".mp3"))).toHaveLength(
      bundled.length,
    );
    expect([...new Set([...CORE_CLIPS, ...GAMES.flatMap(clipsForGame)])].sort()).toEqual(bundled);
    expect([...ALL_CLIPS].sort()).toEqual(bundled);
  });

  it("keeps the shared lines in the core pack and each game's own lines in its pack", () => {
    for (const id of [
      "home-salam",
      "quiz-right",
      "quiz-gentle",
      "play-right",
      "pick-retry",
      "score",
    ]) {
      expect(Object.keys(fixed)).toContain(id);
      expect(CORE_CLIPS, id).toContain(id);
    }
    const wudu = GAMES.find((game) => game.id === "wudu");
    const surah = GAMES.find((game) => game.id === "surah");
    expect(clipsForGame(wudu!)).toContain("wudu-step-1");
    expect(CORE_CLIPS).not.toContain("wudu-step-1");
    expect(clipsForGame(surah!).some((id) => id.startsWith("ar-"))).toBe(true);
    for (const game of GAMES) {
      const first = game.lessons[0]!;
      expect(clipsForGame(game)[0], game.id).toBe(first.intro.audio);
    }
  });

  it("has an up-to-date clip index (run: bun scripts/audio-index.ts)", () => {
    expect(index).toEqual(buildAudioIndex());
    expect(Object.keys(index.clips).sort()).toEqual([...ALL_CLIPS].sort());
    expect(index.hash).toMatch(/^[0-9a-f]{10}$/);
    expect(bytesOf(ALL_CLIPS, index)).toBe(index.totalBytes);
  });

  it("writes sizes in MB with Bangla digits", () => {
    expect(formatMB(133 * 1024 * 1024)).toBe("১৩৩ MB");
    expect(formatMB(3.44 * 1024 * 1024)).toBe("৩.৪ MB");
    expect(formatMB(0)).toBe("০ MB");
    expect(formatMB(9.96 * 1024 * 1024)).toBe("১০ MB");
  });

  it("saves quietly only online, under the worker, without data saver and not on 2G", () => {
    const good = { onLine: true, controlled: true };
    expect(quietAllowed(good)).toBe(true);
    expect(quietAllowed({ ...good, effectiveType: "4g", saveData: false })).toBe(true);
    expect(quietAllowed({ ...good, onLine: false })).toBe(false);
    expect(quietAllowed({ ...good, controlled: false })).toBe(false);
    expect(quietAllowed({ ...good, saveData: true })).toBe(false);
    expect(quietAllowed({ ...good, effectiveType: "slow-2g" })).toBe(false);
    expect(quietAllowed({ ...good, effectiveType: "2g" })).toBe(false);
  });
});

describe("the bulk voice choice in the device settings", () => {
  afterEach(() => {
    window.localStorage.clear();
  });
  it("is off until a parent taps, and older saved settings keep their values", async () => {
    expect(DEFAULT_SETTINGS.offlineAllAudio).toBe(false);
    window.localStorage.setItem(
      "iqra-settings-v1",
      JSON.stringify({ sound: false, calm: true, breakMinutes: 30 }),
    );
    vi.resetModules();
    const settings = await import("@/lib/settings");
    expect(settings.readSettings()).toEqual({
      sound: false,
      calm: true,
      breakMinutes: 30,
      offlineAllAudio: false,
    });
    expect(settings.updateSettings({ offlineAllAudio: true }).offlineAllAudio).toBe(true);
    expect(JSON.parse(window.localStorage.getItem("iqra-settings-v1")!)).toMatchObject({
      sound: false,
      offlineAllAudio: true,
    });
  });
});
