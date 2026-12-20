import { readFileSync } from "node:fs";
import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ParentGate } from "@/components/kid/ParentGate";
import { GAMES } from "@/games/registry";
import { collectionOf, islandsOf, storyGames } from "@/lib/collection";
import { playNarration } from "@/lib/narration";
import { gateOpens, makeGateQuestion } from "@/lib/parent-gate";
import { emptyProgress, recordLesson } from "@/lib/progress";
import { updateSettings } from "@/lib/settings";
import { Route as RootRoute } from "@/routes/__root";
import { routeTree } from "@/routeTree.gen";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("the app is called ইকরা নৌকা", () => {
  it("in the browser title and the phone's app title", () => {
    const meta = (RootRoute.options.head as () => { meta: Record<string, string>[] })().meta;
    expect(meta.find((m) => "title" in m)?.["title"]).toBe("ইকরা নৌকা");
    expect(meta.find((m) => m["name"] === "apple-mobile-web-app-title")?.["content"]).toBe(
      "ইকরা নৌকা",
    );
    expect(meta.find((m) => m["property"] === "og:title")?.["content"]).toBe("ইকরা নৌকা");
    expect(meta.find((m) => m["name"] === "description")?.["content"]).toBe(
      "ছোটদের জন্য বাংলায় ইসলামি শেখার খেলা। শুধু কণ্ঠ, কোনো বাদ্যযন্ত্র নেই।",
    );
  });
  it("in the installed app's name", () => {
    const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8")) as {
      name: string;
      short_name: string;
    };
    expect(manifest.name).toBe("ইকরা নৌকা");
    expect(manifest.short_name).toBe("ইকরা নৌকা");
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
