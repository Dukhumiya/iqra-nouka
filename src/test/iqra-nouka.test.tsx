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

describe("current app identity", () => {
  const files = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)],
    );
  const sources = files("src").filter((file) => /\.(ts|tsx|css|json|md)$/.test(file));
  it("uses the current package and README names", () => {
    const packageJson = JSON.parse(readFileSync("package.json", "utf8")) as { name: string };
    expect(packageJson.name).toBe("iqra-nouka");
    expect(readFileSync("README.md", "utf8").split("\n")[0]).toBe("# ইকরা নৌকা (Iqra Nouka)");
  });
  it("writes the app name only in src/lib/site.ts", () => {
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
  const sequence = (...values: number[]) => {
    let i = 0;
    return () => values[i++] ?? 0;
  };
  it("asks a sum in Bangla digits and opens only for its answer", () => {
    const question = makeGateQuestion(() => 0.6);
    expect(question).toEqual({ text: "৭ + ৭ = ?", answer: 14 });
    expect(makeGateQuestion(sequence(0.8, 0.6, 0.9)).text).toBe("৮ + ৭ = ?");
    expect(gateOpens(question, "14")).toBe(true);
    expect(gateOpens(question, "13")).toBe(false);
    expect(gateOpens(question, "")).toBe(false);
  });
  it("sometimes asks a subtraction whose answer is at least two", () => {
    const question = makeGateQuestion(sequence(0.6, 0.3, 0.1));
    expect(question).toEqual({ text: "১২ − ৫ = ?", answer: 7 });
    expect(gateOpens(question, "7")).toBe(true);
    expect(gateOpens(question, "17")).toBe(false);
    for (let i = 0; i < 300; i++) {
      const { text, answer } = makeGateQuestion();
      expect(text).toMatch(/^[০-৯]{1,2} [+−] [০-৯] = \?$/);
      expect(answer).toBeGreaterThanOrEqual(2);
    }
  });
  it("stays closed after a wrong answer and asks again; opens after the right one", () => {
    // Make the replacement sum deterministic: random may otherwise repeat the original.
    vi.spyOn(Math, "random").mockReturnValue(0.2);
    const onOpen = vi.fn();
    render(<ParentGate onOpen={onOpen} firstQuestion={{ text: "৭ + ৫ = ?", answer: 12 }} />);
    expect(screen.getByText("৭ + ৫ = ?")).toBeInTheDocument();
    expect(screen.getByText("উত্তরটি নিচের বোতাম চেপে লিখুন")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "সংখ্যা ৯" }));
    fireEvent.click(screen.getByRole("button", { name: "ভেতরে যাই" }));
    expect(onOpen).not.toHaveBeenCalled();
    expect(screen.getByText("আবার চেষ্টা করুন")).toBeInTheDocument();
    const bangla = "০১২৩৪৫৬৭৮৯";
    const read = () => {
      const text = screen.getByTestId("gate-question").textContent ?? "";
      const [a = 0, b = 0] = (text.match(/[০-৯]+/g) ?? []).map((n) =>
        Number(n.replace(/[০-৯]/g, (d) => String(bangla.indexOf(d)))),
      );
      return { text, answer: text.includes("−") ? a - b : a + b };
    };
    expect(read().text).not.toBe("৭ + ৫ = ?");
    // "নতুন প্রশ্ন" brings another sum without complaining.
    vi.spyOn(Math, "random").mockReturnValue(0.99);
    fireEvent.click(screen.getByRole("button", { name: "নতুন প্রশ্ন" }));
    expect(read().text).toBe("৯ + ৯ = ?");
    expect(screen.queryByText("আবার চেষ্টা করুন")).not.toBeInTheDocument();
    for (const digit of String(read().answer)) {
      fireEvent.click(screen.getByRole("button", { name: `সংখ্যা ${bangla[Number(digit)]}` }));
    }
    fireEvent.click(screen.getByRole("button", { name: "ভেতরে যাই" }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});

describe("আমার তারা", () => {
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
      "ঈমানের মৌলিক বিষয়",
      "ভালো অভ্যাস ও আদব",
      "বাংলা, গণিত ও সাধারণ জ্ঞান",
      "খোলা খেলা ও ধাঁধা",
    ]);
    expect(islands.map((island) => island.games.length)).toEqual([10, 7, 6, 7, 7, 8]);
    const extra = islandsOf([...GAMES, { ...GAMES[0]!, id: "new", group: "নতুন দ্বীপ" }]);
    expect(extra.at(-1)).toMatchObject({ title: "নতুন দ্বীপ" });
  });
  it("lists the listening and story games under গল্প শুনি", () => {
    expect(storyGames(GAMES).map((game) => game.id)).toEqual([
      "food",
      "prophets",
      "bedtime",
      "adhan-answer",
    ]);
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
