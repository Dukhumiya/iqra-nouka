import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ParentGate } from "@/components/kid/ParentGate";
import { GAMES } from "@/games/registry";
import { collectionOf, islandsOf, storyGames } from "@/lib/collection";
import { playNarration } from "@/lib/narration";
import { gateOpens, makeGateQuestion } from "@/lib/parent-gate";
import { emptyProgress, loadProgress, recordLesson, saveProgress } from "@/lib/progress";
import { updateSettings } from "@/lib/settings";
import { HOME_TITLE, LOGO_ALT, SITE, pageTitle } from "@/lib/site";
import { LogoMark } from "@/components/kid/Icons";
import { Route as HomeRoute } from "@/routes/index";
import { Route as ParentRoute } from "@/routes/parent";
import { Route as RootRoute } from "@/routes/__root";
import { routeTree } from "@/routeTree.gen";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("the app is called ইকরা নৌকা", () => {
  it("in the browser title and the phone's app title", () => {
    const meta = (RootRoute.options.head as () => { meta: Record<string, string>[] })().meta;
    const named = (key: string, value: string) => meta.find((m) => m[key] === value)?.["content"];
    expect(meta.find((m) => "title" in m)?.["title"]).toBe("ইকরা নৌকা");
    expect(named("name", "application-name")).toBe("ইকরা নৌকা");
    expect(named("property", "og:site_name")).toBe("Iqra Nouka");
    expect(meta.find((m) => m["name"] === "apple-mobile-web-app-title")?.["content"]).toBe(
      "ইকরা নৌকা",
    );
    expect(meta.find((m) => m["property"] === "og:title")?.["content"]).toBe("ইকরা নৌকা");
    expect(named("name", "description")).toBe(SITE.descriptionBn);
  });
  it("in each page's title", () => {
    const titleOf = (route: { options: { head?: unknown } }) =>
      (route.options.head as () => { meta: Record<string, string>[] })().meta.find(
        (m) => "title" in m,
      )?.["title"];
    expect(HOME_TITLE).toBe("ইকরা নৌকা | Iqra Nouka: শিশুদের জন্য ইসলামি শেখার খেলা");
    expect(titleOf(HomeRoute)).toBe(HOME_TITLE);
    expect(pageTitle("অভিভাবক")).toBe("অভিভাবক | ইকরা নৌকা");
    expect(titleOf(ParentRoute)).toBe("অভিভাবক | ইকরা নৌকা");
  });
  it("in the logo's alt text", () => {
    render(<LogoMark />);
    expect(LOGO_ALT).toBe("ইকরা নৌকা লোগো: নদীতে সোনালি নৌকা ও চাঁদ");
    expect(screen.getByRole("img", { name: LOGO_ALT })).toBeInTheDocument();
  });
  it("in the installed app's name", () => {
    const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8")) as {
      name: string;
      short_name: string;
      description: string;
    };
    expect(manifest.name).toBe("ইকরা নৌকা (Iqra Nouka)");
    expect(manifest.name).toBe(SITE.fullName);
    expect(manifest.short_name).toBe("ইকরা নৌকা");
    expect(manifest.description).toBe(SITE.descriptionBn);
  });
});

describe("progress saved under the old name", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => window.localStorage.clear());
  const old = {
    day: "2026-12-19",
    lessonsToday: 2,
    games: { wudu: { bestStars: 3, bestScore: 9, plays: 2 } },
  };
  it("moves to the new key once and the old key is removed", () => {
    window.localStorage.setItem("noor-progress-v1", JSON.stringify(old));
    expect(loadProgress()).toEqual(old);
    expect(window.localStorage.getItem("noor-progress-v1")).toBeNull();
    expect(JSON.parse(window.localStorage.getItem("iqra-progress-v1") ?? "null")).toEqual(old);
    expect(loadProgress()).toEqual(old);
  });
  it("never replaces progress already saved under the new key", () => {
    const fresh = recordLesson(emptyProgress(), "namaz", 5, 2, "2026-12-20");
    saveProgress(fresh);
    window.localStorage.setItem("noor-progress-v1", JSON.stringify(old));
    expect(loadProgress()).toEqual(fresh);
  });
});

describe("old app names", () => {
  const OLD_NAMES =
    /little-wudu-stars|little wudu stars|wudu-stars|little wudu|নূরের পাঠশালা|noorer pathshala|noor-pathshala|pathshala|noorer/i;
  const files = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)],
    );
  const sources = files("src").filter((file) => /\.(ts|tsx|css|json|md)$/.test(file));
  it("are gone from src/ (the character is still নূর)", () => {
    const self = join("src", "test", "iqra-nouka.test.tsx");
    const hits = sources.filter(
      (file) => file !== self && OLD_NAMES.test(readFileSync(file, "utf8")),
    );
    expect(sources.length).toBeGreaterThan(50);
    expect(hits).toEqual([]);
  });
  it("and the app name is written only in src/lib/site.ts", () => {
    const hits = sources.filter(
      (file) =>
        /^src[\\/](routes|components)[\\/]/.test(file) &&
        /ইকরা নৌকা|Iqra Nouka/.test(readFileSync(file, "utf8")),
    );
    expect(hits).toEqual([]);
  });
});

describe("the four tabs", () => {
  it.each(["/", "/collection", "/listen", "/parent"])("%s opens a page", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(path).at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

describe("parent gate", () => {
  it("asks a sum in Bangla words and opens only for its answer", () => {
    const question = makeGateQuestion(() => 0.6);
    expect(question).toEqual({ a: 7, b: 7, text: "সাত যোগ সাত" });
    expect(gateOpens(question, "14")).toBe(true);
    expect(gateOpens(question, "13")).toBe(false);
    expect(gateOpens(question, "")).toBe(false);
  });
  it("stays closed after a wrong answer and asks again; opens after the right one", () => {
    const onOpen = vi.fn();
    render(<ParentGate onOpen={onOpen} firstQuestion={{ a: 7, b: 5, text: "সাত যোগ পাঁচ" }} />);
    expect(screen.getByText("সাত যোগ পাঁচ")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "সংখ্যা ৯" }));
    fireEvent.click(screen.getByRole("button", { name: "ভেতরে যাই" }));
    expect(onOpen).not.toHaveBeenCalled();
    expect(screen.getByText(/আবার চেষ্টা করুন/)).toBeInTheDocument();
    const [a = "", b = ""] = (screen.getByTestId("gate-question").textContent ?? "").split(" যোগ ");
    const words = ["শূন্য", "এক", "দুই", "তিন", "চার", "পাঁচ", "ছয়", "সাত", "আট", "নয়"];
    const bangla = "০১২৩৪৫৬৭৮৯";
    for (const digit of String(words.indexOf(a) + words.indexOf(b))) {
      fireEvent.click(screen.getByRole("button", { name: `সংখ্যা ${bangla[Number(digit)]}` }));
    }
    fireEvent.click(screen.getByRole("button", { name: "ভেতরে যাই" }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});

describe("আমার ঝুলি", () => {
  it("is counted from the saved progress alone", () => {
    expect(collectionOf(GAMES, emptyProgress())).toMatchObject({
      totalStars: 0,
      earned: 0,
      maxStars: GAMES.length * 3,
    });
    let progress = recordLesson(emptyProgress(), "wudu", 9, 3, "2026-12-19");
    progress = recordLesson(progress, "wudu", 2, 1, "2026-12-20");
    progress = recordLesson(progress, "namaz", 5, 2, "2026-12-20");
    const collection = collectionOf(GAMES, progress);
    expect(collection.totalStars).toBe(5);
    expect(collection.earned).toBe(2);
    expect(collection.stickers.find((s) => s.game.id === "wudu")).toMatchObject({
      stars: 3,
      plays: 2,
      lastDay: "2026-12-20",
    });
    expect(collection.stickers.find((s) => s.game.id === "food")).toMatchObject({
      stars: 0,
      plays: 0,
    });
  });
  it("puts games without a group on the first island and each group on its own", () => {
    const islands = islandsOf(GAMES);
    expect(islands.map((island) => island.title)).toEqual([
      "দৈনন্দিন আমল",
      "আরবি ও কুরআন পাঠের প্রস্তুতি",
    ]);
    expect(islands.map((island) => island.games.length)).toEqual([10, 7]);
    const extra = islandsOf([...GAMES, { ...GAMES[0]!, id: "new", group: "নতুন দ্বীপ" }]);
    expect(extra.at(-1)).toMatchObject({ title: "নতুন দ্বীপ" });
  });
  it("lists the listening and story games under গল্প শুনি", () => {
    expect(storyGames(GAMES).map((game) => game.id)).toEqual(["food", "prophets"]);
  });
});

describe("sound switch", () => {
  const play = vi.fn().mockResolvedValue(undefined);
  beforeEach(() => {
    play.mockClear();
    vi.stubGlobal("Audio", function Audio() {
      return { play, pause: vi.fn(), addEventListener: vi.fn() };
    });
  });
  afterEach(() => {
    updateSettings({ sound: true });
    vi.unstubAllGlobals();
  });
  it("plays nothing while sound is off, and plays again when it is on", () => {
    updateSettings({ sound: false });
    playNarration("home-salam");
    expect(play).not.toHaveBeenCalled();
    updateSettings({ sound: true });
    playNarration("home-salam");
    expect(play).toHaveBeenCalledTimes(1);
  });
});
