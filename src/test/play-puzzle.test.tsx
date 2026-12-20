import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ColourRound } from "@/components/game/ColourRound";
import { FindRound } from "@/components/game/FindRound";
import { MatchRound } from "@/components/game/MatchRound";
import { MazeRound } from "@/components/game/MazeRound";
import { hasGameIcon } from "@/components/kid/GameIcon";
import { CATEGORY_THEMES, categoriesOf } from "@/games/categories";
import { PALETTE, PATTERNS } from "@/games/patterns";
import { GAMES, PLAY_PUZZLE } from "@/games/registry";
import type { PlayRound } from "@/games/types";
import { islandsOf } from "@/lib/collection";
import { correctFeedback, gentleFeedback } from "@/lib/feedback";
import { cellAt, cellKey, parseMaze, reachable, shuffleCards, type Cell } from "@/lib/freeplay";
import { maxScore, roundPoints } from "@/lib/scoring";
import { sitemapPaths } from "@/lib/sitemap";
import { narrationLines } from "../../scripts/narration-lines";

// The voice is not under test here, and the test browser cannot play sound.
vi.mock("@/lib/narration", async (original) => ({
  ...(await original<typeof import("@/lib/narration")>()),
  playNarration: vi.fn(),
}));

afterEach(cleanup);

const IDS = [
  "memory-cards",
  "day-order",
  "pattern-colour",
  "moon-sky",
  "honest-shop",
  "halal-kitchen",
  "masjid-maze",
  "hidden-stars",
];
const ARABIC = /[\u0600-\u06FF]/;
// Faces (😀-🙏, 🌛 🌜 🌝 🌞), people (👦-👩, 🧑-🧟, 🤏 🤷 🗣 🤐), animals (🐀-🐿, 🦀-🦮), 🃏 and 📿.
const FACE_PERSON_OR_ANIMAL =
  /[\u{1F600}-\u{1F64F}\u{1F31B}-\u{1F31E}\u{1F400}-\u{1F43F}\u{1F980}-\u{1F9AE}\u{1F9D1}-\u{1F9DF}\u{1F466}-\u{1F469}\u{1F90F}\u{1F937}\u{1F5E3}\u{1F910}\u{1F0CF}\u{1F4FF}]/u;

const play = GAMES.filter((game) => game.group === PLAY_PUZZLE);
const lessons = play.flatMap((game) => game.lessons.map((lesson) => ({ game: game.id, lesson })));
const rounds = lessons.flatMap(({ game, lesson }) =>
  lesson.rounds.map((round) => ({ game, round })),
);
type Round<K extends PlayRound["type"]> = Extract<PlayRound, { type: K }>;
function roundsOf<K extends PlayRound["type"]>(type: K): Round<K>[] {
  return rounds.flatMap(({ round }) => (round.type === type ? [round as Round<K>] : []));
}

const DIGITS = "০১২৩৪৫৬৭৮৯";
const taka = (text: string) =>
  Number([...text.replace("৳", "")].map((d) => DIGITS.indexOf(d)).join(""));

describe("খোলা খেলা ও ধাঁধা", () => {
  it("is eight games at the very end, in the given order, all waiting for review", () => {
    expect(play.map((game) => game.id)).toEqual(IDS);
    expect(GAMES.slice(-8)).toEqual(play);
    for (const game of play) expect(game.verified, game.id).toBe(false);
    expect(play.map((game) => game.lessons.length)).toEqual([2, 2, 2, 2, 2, 2, 2, 2]);
  });

  it("forms the sixth home island in its own play colour family and is listed in the sitemap", () => {
    const categories = categoriesOf(GAMES);
    expect(categories.find((item) => item.title === PLAY_PUZZLE)?.theme).toBe("play");
    expect(categories.filter((item) => item.theme === "play")).toHaveLength(1);
    expect(new Set(categories.map((item) => item.theme)).size).toBe(categories.length);
    const islands = islandsOf(GAMES);
    expect(islands).toHaveLength(6);
    expect(islands[5]?.title).toBe(PLAY_PUZZLE);
    expect(islands[5]?.games.map((game) => game.id)).toEqual(IDS);
    for (const id of IDS) expect(sitemapPaths(GAMES)).toContain(`/games/${id}`);
  });

  it("gives every new game its own icon", () => {
    for (const id of IDS) expect(hasGameIcon(id), id).toBe(true);
  });

  it("has three quiz questions, answers in range and sorting rounds built from real steps", () => {
    for (const { game, lesson } of lessons) {
      const stepIds = lesson.steps.map((step) => step.id);
      expect(lesson.quiz, game).toHaveLength(3);
      expect(lesson.rounds.length, game).toBeGreaterThan(0);
      expect(lesson.realLife.text.length, game).toBeGreaterThan(0);
      for (const q of lesson.quiz) expect(q.options[q.answerIndex], q.question).toBeDefined();
      for (const round of lesson.rounds) {
        if (round.type === "sort") {
          expect(round.stepIds.length, `${game} ${round.id}`).toBeGreaterThan(1);
          for (const id of round.stepIds) expect(stepIds, `${game} ${id}`).toContain(id);
        }
        if (round.type === "pick")
          expect(round.options[round.answerIndex], `${game} ${round.id}`).toBeDefined();
      }
    }
  });

  it("keeps Arabic script inside the citations only", () => {
    for (const { game, lesson } of lessons) {
      const bangla: (string | undefined)[] = [
        lesson.intro.text,
        lesson.intro.say,
        lesson.playIntro.text,
        lesson.realLife.text,
      ];
      for (const card of [...lesson.steps, ...lesson.extras])
        bangla.push(card.title, card.text, card.say);
      for (const step of lesson.steps) bangla.push(step.glyph);
      for (const round of lesson.rounds) {
        if (round.type === "sort") bangla.push(round.title);
        if (round.type === "pick")
          bangla.push(round.prompt, round.say, round.explain, ...round.options.map((o) => o.label));
        if (
          round.type === "match" ||
          round.type === "colour" ||
          round.type === "maze" ||
          round.type === "find"
        )
          bangla.push(round.prompt, round.say, round.done);
        if (round.type === "match")
          for (const pair of round.pairs) bangla.push(pair.say, pair.a.label, pair.b.label);
        if (round.type === "find")
          for (const tile of round.tiles) bangla.push(tile.cover.label, tile.hidden?.say);
        if (round.type === "maze") bangla.push(round.goal);
      }
      for (const q of lesson.quiz) bangla.push(q.question, q.say, q.explain, ...q.options);
      for (const text of bangla) {
        if (text === undefined) continue;
        expect(text, `${game}: ${text}`).not.toMatch(ARABIC);
        expect(text, `${game}: ${text}`).not.toMatch(/ওযু|ﷺ|জাহান্নাম|শাস্তি|গুনাহ|হারাম/);
      }
    }
  });

  it("gives every citation its Arabic, transliteration, meaning and source, and no recitation clip", () => {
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
    expect(citations).toBe(8);
  });

  it("shows no face, person or animal emoji anywhere", () => {
    for (const sample of ["😀", "🙏", "🌛", "🌝", "🐈", "🐟", "🦆", "🧒", "👩", "🧕", "🃏", "📿"])
      expect(sample).toMatch(FACE_PERSON_OR_ANIMAL);
    for (const allowed of ["🤲", "✋", "🌑", "🌒", "🌓", "🌔", "🌕", "🌙"])
      expect(allowed).not.toMatch(FACE_PERSON_OR_ANIMAL);
    for (const game of play) expect(game.emoji, game.id).not.toMatch(FACE_PERSON_OR_ANIMAL);
    for (const { game, lesson } of lessons)
      expect(JSON.stringify(lesson), game).not.toMatch(FACE_PERSON_OR_ANIMAL);
  });

  it("gets every sum right in the honest shop", () => {
    const shop = lessons.filter(({ game }) => game === "honest-shop");
    const SUM = /^৳([০-৯]+) ([+−]) ৳([০-৯]+) = /;
    const asked: { text: string; answer: string | undefined }[] = [];
    for (const { lesson } of shop) {
      for (const round of lesson.rounds)
        if (round.type === "pick")
          asked.push({ text: round.prompt, answer: round.options[round.answerIndex]?.label });
      for (const q of lesson.quiz)
        asked.push({ text: q.question, answer: q.options[q.answerIndex] });
    }
    let sums = 0;
    for (const { text, answer } of asked) {
      const sum = SUM.exec(text);
      if (!sum) continue;
      sums += 1;
      const [, a = "", sign = "", b = ""] = sum;
      expect(taka(answer ?? ""), text).toBe(sign === "+" ? taka(a) + taka(b) : taka(a) - taka(b));
    }
    expect(sums).toBe(3);
    const answerTo = (start: string) => {
      const found = asked.find((item) => item.text.includes(start));
      expect(found, start).toBeDefined();
      return taka(found?.answer ?? "");
    };
    expect(answerTo("একটি কলার দাম ৳৫। দুটি কলার দাম কত?")).toBe(5 * 2);
    expect(answerTo("খাতার দাম ৳৭। ক্রেতা দিলেন ৳১০।")).toBe(10 - 7);
    expect(answerTo("দাম ৳৮, ক্রেতা দিলেন ৳১০।")).toBe(10 - 8);
  });

  it("never asks the narrator to read a sign, a picture, a long number or Arabic", () => {
    const spoken = narrationLines();
    let checked = 0;
    for (const { game, lesson } of lessons) {
      const key = lesson.intro.audio.replace(/-start$/, "");
      const ids = [
        lesson.intro.audio,
        lesson.playIntro.audio,
        lesson.realLife.audio,
        ...lesson.steps.map((s) => s.audio),
        ...lesson.extras.map((x) => x.audio),
        ...lesson.quiz.map((q) => q.audio),
        ...lesson.quiz.map((q) => correctFeedback(q.explain).audio),
        ...lesson.quiz.map((q) => gentleFeedback(q.explain).audio),
      ];
      for (const round of lesson.rounds) {
        if (round.type === "pick") ids.push(round.audio, correctFeedback(round.explain).audio);
        if (
          round.type === "match" ||
          round.type === "colour" ||
          round.type === "maze" ||
          round.type === "find"
        ) {
          // The clip ids of the free-play rounds follow from the lesson key.
          expect(round.audio).toBe(`${key}-p-${round.id}`);
          expect(round.doneAudio).toBe(`${key}-d-${round.id}`);
          expect(spoken[round.audio]).toBe(round.say ?? round.prompt);
          expect(spoken[round.doneAudio]).toBe(round.done);
          ids.push(round.audio, round.doneAudio);
        }
        if (round.type === "match")
          for (const pair of round.pairs) {
            expect(pair.audio).toBe(`${key}-m-${round.id}-${pair.id}`);
            expect(spoken[pair.audio]).toBe(pair.say);
            ids.push(pair.audio);
          }
        if (round.type === "find")
          for (const tile of round.tiles) {
            if (!tile.hidden) continue;
            expect(tile.hidden.audio).toBe(`${key}-f-${round.id}-${tile.id}`);
            expect(spoken[tile.hidden.audio]).toBe(tile.hidden.say);
            ids.push(tile.hidden.audio);
          }
      }
      for (const id of ids) {
        const line = spoken[id];
        checked += 1;
        expect(line, `${game} ${id}`).toBeDefined();
        expect(line, `${game} ${id}`).not.toMatch(/[+−×=৳]/);
        expect(line, `${game} ${id}`).not.toMatch(/\p{Extended_Pictographic}/u);
        expect(line, `${game} ${id}`).not.toMatch(/[০-৯]{2,}/);
        expect(line, `${game} ${id}`).not.toMatch(ARABIC);
      }
    }
    expect(checked).toBeGreaterThan(300);
  });

  it("gives the play family a banner colour of its own", () => {
    const css = readFileSync(resolve("src/styles.css"), "utf8");
    const banners = CATEGORY_THEMES.map((theme) => {
      const block = new RegExp(`\\[data-category-theme="${theme}"\\] \\{[^}]*`).exec(css)?.[0];
      return /--category-banner:[^;]*;\s*\/\* (#[0-9A-F]{6})/.exec(block ?? "")?.[1];
    });
    expect(banners[CATEGORY_THEMES.indexOf("daily")]).toBe("#1F7A6B");
    expect(banners[CATEGORY_THEMES.indexOf("play")]).toBe("#0E7490");
    expect(new Set(banners).size).toBe(CATEGORY_THEMES.length);
  });
});

describe("free play never fails", () => {
  it("gives full points for finishing, whatever happened on the way", () => {
    expect(roundPoints(true)).toBe(2);
    expect(maxScore(1, 3)).toBe(5);
  });
});

describe("match round", () => {
  const fixture: Round<"match"> = {
    type: "match",
    id: "t",
    prompt: "জোড়া খোঁজো।",
    audio: "t-p",
    pairs: [
      {
        id: "one",
        a: { label: "এক", emoji: "🕌" },
        b: { label: "এক", emoji: "🕌" },
        say: "এক!",
        audio: "t-1",
      },
      {
        id: "two",
        a: { label: "দুই", emoji: "🌙" },
        b: { label: "দুই", emoji: "🌙" },
        say: "দুই!",
        audio: "t-2",
      },
      {
        id: "three",
        a: { label: "তিন", emoji: "💧" },
        b: { label: "তিন", glyph: "তিন" },
        say: "তিন!",
        audio: "t-3",
      },
    ],
    done: "সব পেয়েছ।",
    doneAudio: "t-d",
  };
  const card = (pair: string, index: number) => {
    const found = screen
      .getAllByTestId("match-card")
      .filter((item) => item.getAttribute("data-pair") === pair)[index];
    if (!found) throw new Error(`no card ${pair} ${index}`);
    return found;
  };
  const isOpen = (pair: string, index: number) =>
    card(pair, index).getAttribute("data-open") === "true";

  it("has three to six pairs with their own ids in every real round", () => {
    const real = roundsOf("match");
    expect(real).toHaveLength(2);
    for (const round of real) {
      expect(round.pairs.length).toBeGreaterThanOrEqual(3);
      expect(round.pairs.length).toBeLessThanOrEqual(6);
      expect(new Set(round.pairs.map((pair) => pair.id)).size).toBe(round.pairs.length);
    }
  });

  it("never leaves every pair side by side in pair order", () => {
    const inPairOrder = (pairs: string[]) =>
      pairs.every((pair, i) => pair === pairs[i % 2 === 0 ? i + 1 : i - 1]);
    for (const round of [fixture, ...roundsOf("match")]) {
      for (const random of [Math.random, () => 0.999, () => 0]) {
        const cards = shuffleCards(round.pairs, random);
        expect(cards).toHaveLength(round.pairs.length * 2);
        expect(new Set(cards.map((item) => item.key)).size).toBe(cards.length);
        expect(inPairOrder(cards.map((item) => item.pair))).toBe(false);
      }
      render(<MatchRound round={round} isLast onDone={() => {}} />);
      const shown = screen
        .getAllByTestId("match-card")
        .map((item) => item.getAttribute("data-pair"));
      expect(inPairOrder(shown.map(String))).toBe(false);
      cleanup();
    }
  });

  it("keeps two cards that do not match open until the next card is turned, with no timer", () => {
    vi.useFakeTimers();
    try {
      render(<MatchRound round={fixture} isLast onDone={() => {}} />);
      for (const item of screen.getAllByTestId("match-card"))
        expect(item.getAttribute("aria-label")).toBe("কার্ড উল্টাও");
      fireEvent.click(card("one", 0));
      fireEvent.click(card("two", 0));
      vi.advanceTimersByTime(60_000);
      expect(isOpen("one", 0)).toBe(true);
      expect(isOpen("two", 0)).toBe(true);
      fireEvent.click(card("three", 0));
      expect(isOpen("one", 0)).toBe(false);
      expect(isOpen("two", 0)).toBe(false);
      expect(isOpen("three", 0)).toBe(true);
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it("finishes with full points when every pair is found", () => {
    const onDone = vi.fn();
    render(<MatchRound round={fixture} isLast={false} onDone={onDone} />);
    for (const pair of ["one", "two"]) {
      fireEvent.click(card(pair, 0));
      fireEvent.click(card(pair, 1));
      expect(isOpen(pair, 0) && isOpen(pair, 1)).toBe(true);
    }
    expect(screen.queryByTestId("round-done")).toBeNull();
    fireEvent.click(card("three", 0));
    fireEvent.click(card("three", 1));
    expect(screen.getByTestId("round-done").textContent).toContain("সব পেয়েছ।");
    fireEvent.click(screen.getByRole("button", { name: "পরের খেলা" }));
    expect(onDone).toHaveBeenCalledExactlyOnceWith(true);
  });
});

describe("colour round", () => {
  it("has eight colours and four patterns built from at least six parts", () => {
    expect(PALETTE.map((colour) => colour.name)).toEqual([
      "লাল",
      "কমলা",
      "হলুদ",
      "সবুজ",
      "আকাশি",
      "নীল",
      "গোলাপি",
      "সাদা",
    ]);
    expect(new Set(PALETTE.map((colour) => colour.hex)).size).toBe(8);
    const used = roundsOf("colour").map((round) => round.pattern);
    expect(used).toEqual(["star-tile", "flower-tile", "arch-window", "dome-mosque"]);
    for (const id of used) {
      const pattern = PATTERNS[id];
      expect(pattern.viewBox).toBe("0 0 200 200");
      expect(pattern.regions.length, id).toBeGreaterThanOrEqual(6);
      expect(new Set(pattern.regions.map((region) => region.id)).size, id).toBe(
        pattern.regions.length,
      );
      for (const region of pattern.regions)
        expect(region.d, region.id).not.toMatch(/NaN|undefined/);
    }
    const ids = (id: keyof typeof PATTERNS) => PATTERNS[id].regions.map((region) => region.id);
    expect(ids("star-tile")).toHaveLength(11);
    expect(ids("flower-tile").filter((id) => id.startsWith("petal-"))).toHaveLength(6);
    expect(ids("arch-window")).toEqual(
      expect.arrayContaining([
        "frame",
        "glass-left",
        "glass-middle",
        "glass-right",
        "rosette",
        "sill",
        "back",
      ]),
    );
    expect(ids("dome-mosque")).toHaveLength(12);
  });

  it("offers the finish button only once a part is coloured, and finishing gives full points", () => {
    const round = roundsOf("colour")[0];
    if (!round) throw new Error("no colour round");
    const onDone = vi.fn();
    const { container } = render(<ColourRound round={round} isLast onDone={onDone} />);
    const region = (id: string) => {
      const found = container.querySelector(`[data-region="${id}"]`);
      if (!found) throw new Error(id);
      return found;
    };
    expect(screen.getAllByTestId("palette")).toHaveLength(8);
    expect(screen.queryByRole("button", { name: "সুন্দর হয়েছে" })).toBeNull();
    expect(region("centre").getAttribute("fill")).toBe("#FFFFFF");
    // White on white colours nothing.
    fireEvent.click(screen.getByRole("button", { name: "সাদা" }));
    fireEvent.click(region("centre"));
    expect(screen.queryByRole("button", { name: "সুন্দর হয়েছে" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "নীল" }));
    fireEvent.click(region("centre"));
    expect(region("centre").getAttribute("fill")).toBe("#2F5FB3");
    fireEvent.keyDown(region("tip-0"), { key: "Enter" });
    expect(region("tip-0").getAttribute("fill")).toBe("#2F5FB3");
    fireEvent.click(screen.getByRole("button", { name: "নতুন করে" }));
    expect(region("centre").getAttribute("fill")).toBe("#FFFFFF");
    expect(screen.queryByRole("button", { name: "সুন্দর হয়েছে" })).toBeNull();
    fireEvent.click(region("back"));
    fireEvent.click(screen.getByRole("button", { name: "সুন্দর হয়েছে" }));
    expect(screen.getByTestId("round-done").textContent).toContain(round.done);
    fireEvent.click(screen.getByRole("button", { name: "কুইজে যাই" }));
    expect(onDone).toHaveBeenCalledExactlyOnceWith(true);
  });
});

describe("maze round", () => {
  it("has four canals where the goal, every star and all the water can be reached", () => {
    const mazes = roundsOf("maze");
    expect(mazes).toHaveLength(4);
    for (const round of mazes) {
      const width = round.grid[0]?.length ?? 0;
      expect(round.grid.length, round.id).toBeLessThanOrEqual(6);
      expect(width, round.id).toBeLessThanOrEqual(6);
      for (const row of round.grid) {
        expect(row.length, round.id).toBe(width);
        expect(row, round.id).toMatch(/^[SG.*#]+$/);
      }
      const all = round.grid.join("");
      expect(all.split("S").length - 1, round.id).toBe(1);
      expect(all.split("G").length - 1, round.id).toBe(1);
      const maze = parseMaze(round.grid);
      const seen = new Set([cellKey(maze.start)]);
      const queue: Cell[] = [maze.start];
      for (let cell = queue.shift(); cell; cell = queue.shift())
        for (const next of reachable(maze, cell))
          if (!seen.has(cellKey(next))) {
            seen.add(cellKey(next));
            queue.push(next);
          }
      maze.cells.forEach((line, row) =>
        line.forEach((mark, col) => {
          if (mark !== "#")
            expect(seen.has(cellKey({ row, col })), `${round.id} ${row},${col}`).toBe(true);
        }),
      );
      expect(cellAt(maze, maze.goal)).toBe("G");
    }
  });

  const fixture: Round<"maze"> = {
    type: "maze",
    id: "t",
    prompt: "ঘাটে চলো।",
    audio: "t-p",
    grid: ["S*#", "#.G"],
    goal: "মসজিদের ঘাট",
    done: "পৌঁছে গেছ।",
    doneAudio: "t-d",
  };
  const cell = (key: string) => {
    const found = screen
      .getAllByTestId("maze-cell")
      .find((item) => item.getAttribute("data-cell") === key);
    if (!found) throw new Error(key);
    return found;
  };
  const boatIn = (key: string) => cell(key).querySelector('[data-testid="boat"]') !== null;

  it("does nothing for land or a far cell, and gives full points at the goal", () => {
    const onDone = vi.fn();
    render(<MazeRound round={fixture} isLast onDone={onDone} />);
    expect(boatIn("0-0")).toBe(true);
    fireEvent.click(cell("1-0")); // land
    fireEvent.click(cell("1-2")); // far away
    fireEvent.click(screen.getByRole("button", { name: "নিচে" })); // land
    fireEvent.click(screen.getByRole("button", { name: "বাঁয়ে" })); // off the canal
    expect(boatIn("0-0")).toBe(true);
    expect(screen.getByTestId("maze-stars").textContent).toBe("");
    fireEvent.click(cell("0-1"));
    expect(boatIn("0-1")).toBe(true);
    expect(screen.getByTestId("maze-stars").textContent).toBe("তারা: ⭐");
    fireEvent.click(screen.getByRole("button", { name: "ডানে" })); // land
    expect(boatIn("0-1")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "নিচে" }));
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(boatIn("1-2")).toBe(true);
    expect(screen.getByTestId("round-done").textContent).toContain("পৌঁছে গেছ।");
    expect(screen.queryByRole("button", { name: "উপরে" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "কুইজে যাই" }));
    expect(onDone).toHaveBeenCalledExactlyOnceWith(true);
  });
});

describe("find round", () => {
  it("hides one to four things behind tiles with their own ids", () => {
    const real = roundsOf("find");
    expect(real).toHaveLength(2);
    expect(real.map((round) => round.tiles.length)).toEqual([9, 12]);
    for (const round of real) {
      const hidden = round.tiles.filter((tile) => tile.hidden).length;
      expect(hidden).toBeGreaterThanOrEqual(1);
      expect(hidden).toBeLessThanOrEqual(4);
      expect(new Set(round.tiles.map((tile) => tile.id)).size).toBe(round.tiles.length);
    }
  });

  it("finishes with full points when every hidden star is found, whatever else stays closed", () => {
    const round = roundsOf("find")[0];
    if (!round) throw new Error("no find round");
    const onDone = vi.fn();
    render(<FindRound round={round} isLast onDone={onDone} />);
    const tile = (id: string) => {
      const found = screen
        .getAllByTestId("find-tile")
        .find((item) => item.getAttribute("data-tile") === id);
      if (!found) throw new Error(id);
      return found;
    };
    expect(screen.getByTestId("find-count").textContent).toBe("খুঁজে পেয়েছ ০ / ৩");
    fireEvent.click(tile("house"));
    expect(tile("house").textContent).toContain("এখানে কিছু নেই");
    expect(screen.getByTestId("find-count").textContent).toBe("খুঁজে পেয়েছ ০ / ৩");
    fireEvent.click(tile("tree"));
    expect(screen.getByTestId("find-count").textContent).toBe("খুঁজে পেয়েছ ১ / ৩");
    expect(screen.getByText(round.tiles[0]?.hidden?.say ?? "missing")).toBeDefined();
    fireEvent.click(tile("boat"));
    expect(screen.queryByTestId("round-done")).toBeNull();
    fireEvent.click(tile("basket"));
    expect(screen.getByTestId("round-done").textContent).toContain(round.done);
    expect(tile("masjid").getAttribute("data-open")).toBe("false");
    fireEvent.click(screen.getByRole("button", { name: "কুইজে যাই" }));
    expect(onDone).toHaveBeenCalledExactlyOnceWith(true);
  });
});
