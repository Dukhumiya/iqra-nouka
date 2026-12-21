import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ColourRound } from "@/components/game/ColourRound";
import { FindRound } from "@/components/game/FindRound";
import { GameFlow } from "@/components/game/GameFlow";
import { MatchRound } from "@/components/game/MatchRound";
import { TabBar } from "@/components/kid/TabBar";
import { Island } from "@/components/kid/RiverMap";
import { PALETTE } from "@/games/patterns";
import { GAMES, findGame } from "@/games/registry";
import type { PlayRound } from "@/games/types";
import { APP_WORDS, ARROW_LABELS, TAB_LABELS } from "@/lib/app-words";
import { CORE_CLIPS, clipsForGame } from "@/lib/audio-packs";
import { REAL_SHOW, correctFeedback } from "@/lib/feedback";
import { playNarration, playSequence } from "@/lib/narration";
import { appWordLines, lessonWordLines } from "@/lib/narration-lines";
import { emptyProgress } from "@/lib/progress";
import { resetSettings, updateSettings } from "@/lib/settings";
import { NO_AI_VOICE, wordClipId } from "@/lib/word-clips";
import fixed from "../../scripts/narration.json";

vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    children,
    params: _params,
    activeOptions: _activeOptions,
    activeProps: _activeProps,
    ...rest
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    to: string;
    children?: ReactNode;
    params?: unknown;
    activeOptions?: unknown;
    activeProps?: unknown;
  }) => (
    <a
      href={to}
      {...rest}
      onClick={(event) => {
        // jsdom cannot navigate; the app's own handler still runs.
        event.preventDefault();
        rest.onClick?.(event);
      }}
    >
      {children}
    </a>
  ),
}));
// Only the sound itself is replaced: playNarration and playSequence keep their real rules
// (sound off, one clip after another) and every clip "ends" at once.
const sounds: string[] = [];
beforeEach(() => {
  sounds.length = 0;
  vi.stubGlobal(
    "Audio",
    class {
      private ended: (() => void) | undefined;
      constructor(public src: string) {
        sounds.push(src.replace(/^\/audio\/|\.mp3$/g, ""));
      }
      addEventListener(type: string, listener: () => void) {
        if (type === "ended") this.ended = listener;
      }
      pause() {}
      play() {
        this.ended?.();
        return Promise.resolve();
      }
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  resetSettings();
  window.localStorage.clear();
});

type Round<K extends PlayRound["type"]> = Extract<PlayRound, { type: K }>;
function roundOf<K extends PlayRound["type"]>(type: K): Round<K> {
  for (const game of GAMES)
    for (const lesson of game.lessons)
      for (const round of lesson.rounds) if (round.type === type) return round as Round<K>;
  throw new Error(`No ${type} round`);
}
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

/** Plays "নকশা রঙ করি" from its first screen to the reward row of the second round. */
function toSecondRound() {
  const game = findGame("pattern-colour")!;
  const lesson = game.lessons[0]!;
  render(<GameFlow game={game} />);
  click("শুরু করি");
  for (let page = 1; page < lesson.steps.length + lesson.extras.length; page++) click("পরের");
  click("এবার খেলি");
  fireEvent.click(screen.getAllByTestId("palette")[0]!);
  fireEvent.click(screen.getByTestId("pattern").querySelector("[data-region]")!);
  click("সুন্দর হয়েছে");
  click("পরের খেলা");
  return { game, lesson };
}

describe("big pictures and the real-life screen", () => {
  it("lets the intro picture and a step's picture say their line", () => {
    const game = findGame("pattern-colour")!;
    const lesson = game.lessons[0]!;
    render(<GameFlow game={game} />);
    fireEvent.click(screen.getByTestId("listen-picture"));
    expect(sounds).toEqual([lesson.intro.audio]);
    click("শুরু করি");
    fireEvent.click(screen.getByTestId("listen-picture"));
    expect(sounds.at(-1)).toBe(lesson.steps[0]!.audio);
  });

  it("plays the real-life line from its picture and real-show from the parents button", () => {
    const { lesson } = toSecondRound();
    fireEvent.click(screen.getAllByTestId("palette")[1]!);
    fireEvent.click(screen.getByTestId("pattern").querySelector("[data-region]")!);
    click("সুন্দর হয়েছে");
    click("কুইজে যাই");
    lesson.quiz.forEach((question, index) => {
      click(question.options[question.answerIndex]!);
      click("যাচাই করি");
      click(index === lesson.quiz.length - 1 ? "আমার তারা দেখি" : "পরের");
    });
    // The score screen: the three stars say how many were earned.
    fireEvent.click(screen.getByTestId("score-stars"));
    expect(sounds.at(-1)).toBe("stars-3");
    click("এরপর");

    const picture = screen.getByTestId("listen-picture");
    expect(picture).toHaveAttribute("aria-label", "শুনি");
    expect(picture.tagName).toBe("BUTTON");
    fireEvent.click(picture);
    expect(sounds.at(-1)).toBe(lesson.realLife.audio);

    expect(screen.queryByText(REAL_SHOW)).toBeNull();
    click("আব্বু-আম্মুকে দেখাব");
    expect(sounds.at(-1)).toBe("real-show");
    expect(screen.getByText(REAL_SHOW)).toBeInTheDocument();
    expect(REAL_SHOW).toBe("মাশাআল্লাহ! এবার ফোনটা রেখে আব্বু-আম্মুকে করে দেখাও।");
  });
});

describe("the reward row", () => {
  it("shows the app's stars instead of emoji and says the count, then the name", () => {
    const { lesson } = toSecondRound();
    const row = screen.getByTestId("reward");
    expect(row.textContent).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(row.textContent).not.toContain(lesson.reward!.emoji);
    expect(row.querySelectorAll("svg")).toHaveLength(1);
    expect(row.querySelector("svg")).toHaveClass("size-6", "text-dawn-deep");
    sounds.length = 0;
    fireEvent.click(row);
    expect(sounds).toEqual(["count-1", wordClipId(lesson.reward!.label)]);
  });

  it("keeps the emoji in the game data", () => {
    expect(findGame("pattern-colour")!.lessons[0]!.reward!.emoji).toBe("🎨");
  });
});

describe("round tiles", () => {
  it("says a palette colour's name when it is tapped", () => {
    render(<ColourRound round={roundOf("colour")} isLast={false} onDone={vi.fn()} />);
    const swatches = screen.getAllByTestId("palette");
    PALETTE.forEach((colour, index) => {
      fireEvent.click(swatches[index]!);
      expect(sounds.at(-1)).toBe(wordClipId(colour.name));
      expect(swatches[index]).toHaveAttribute("aria-pressed", "true");
    });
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
  });

  it("lets one turned card say its name and a found pair say today's line", () => {
    const round = roundOf("match");
    render(<MatchRound round={round} isLast={false} onDone={vi.fn()} />);
    const pair = round.pairs[0]!;
    const [first, second] = screen
      .getAllByTestId("match-card")
      .filter((card) => card.getAttribute("data-pair") === pair.id);
    fireEvent.click(first!);
    expect([wordClipId(pair.a.label), wordClipId(pair.b.label)]).toContain(sounds.at(-1));
    fireEvent.click(second!);
    expect(sounds.at(-1)).toBe(pair.audio);
  });

  it("lets an empty cover say its own name and a star play today's line", () => {
    const round = roundOf("find");
    render(<FindRound round={round} isLast={false} onDone={vi.fn()} />);
    const empty = round.tiles.find((tile) => !tile.hidden)!;
    const star = round.tiles.find((tile) => tile.hidden)!;
    const tile = (id: string) =>
      screen.getAllByTestId("find-tile").find((item) => item.getAttribute("data-tile") === id)!;
    fireEvent.click(tile(empty.id));
    expect(sounds.at(-1)).toBe(wordClipId(empty.cover.label));
    fireEvent.click(tile(star.id));
    expect(sounds.at(-1)).toBe(star.hidden!.audio);
  });
});

describe("names on the map and the tabs", () => {
  it("says a tab's label when it is tapped", () => {
    render(<TabBar />);
    const tabs = within(screen.getByRole("navigation", { name: "অ্যাপের পাতা" }));
    for (const label of Object.values(TAB_LABELS)) {
      fireEvent.click(tabs.getByRole("link", { name: label }));
      expect(sounds.at(-1)).toBe(wordClipId(label));
    }
    expect(Object.values(TAB_LABELS)).toEqual(["নদী", "আমার তারা", "গল্প শুনি", "অভিভাবক"]);
  });

  it("says a game's name when its landing on the river is tapped", () => {
    const wudu = findGame("wudu")!;
    render(<Island title="দ্বীপ" games={[wudu]} progress={emptyProgress()} todayId={undefined} />);
    fireEvent.click(screen.getByRole("link", { name: new RegExp(wudu.title) }));
    expect(sounds).toEqual([wordClipId(wudu.title)]);
  });
});

describe("sound switched off", () => {
  it("plays nothing from any of the new taps", () => {
    updateSettings({ sound: false });
    render(<TabBar />);
    fireEvent.click(screen.getByRole("link", { name: TAB_LABELS.listen }));
    cleanup();
    render(<ColourRound round={roundOf("colour")} isLast={false} onDone={vi.fn()} />);
    fireEvent.click(screen.getAllByTestId("palette")[2]!);
    cleanup();
    toSecondRound();
    fireEvent.click(screen.getByTestId("reward"));
    expect(sounds).toEqual([]);
    updateSettings({ sound: true });
    fireEvent.click(screen.getByTestId("reward"));
    expect(sounds.length).toBe(2);
    // The real functions were used, not stand-ins.
    expect(vi.isMockFunction(playNarration)).toBe(false);
    expect(vi.isMockFunction(playSequence)).toBe(false);
  });
});

describe("the new clips", () => {
  const FIXED = [
    "real-show",
    "turn-left",
    "turn-right",
    ...Array.from({ length: 10 }, (_, i) => `count-${i + 1}`),
    ...[0, 1, 2, 3].map((n) => `stars-${n}`),
  ];

  it("are recorded, bundled and kept in the shared voice pack", () => {
    const lines: Record<string, string> = fixed;
    for (const id of FIXED) {
      expect(lines[id], id).toBeTruthy();
      expect(existsSync(resolve(`public/audio/${id}.mp3`)), id).toBe(true);
      expect(CORE_CLIPS, id).toContain(id);
    }
    expect(lines["count-2"]).toBe("দুইটি");
    expect(lines["stars-3"]).toBe("মাশাআল্লাহ! তুমি তিনটি তারা পেয়েছ।");
    expect(lines["turn-left"]).toBe("বাঁয়ে ঘোরাও");
    for (const word of [...APP_WORDS, ...GAMES.map((game) => game.title)]) {
      const id = wordClipId(word);
      expect(existsSync(resolve(`public/audio/${id}.mp3`)), word).toBe(true);
      expect(CORE_CLIPS, word).toContain(id);
    }
    expect(appWordLines(GAMES).length).toBeGreaterThanOrEqual(APP_WORDS.length);
    expect(Object.values(ARROW_LABELS)).toEqual(["উপরে", "বাঁয়ে", "নিচে", "ডানে"]);
  });

  it("include every sort, match, cover and reward name of each game, in that game's pack", () => {
    for (const game of GAMES) {
      const pack = new Set(clipsForGame(game));
      for (const lesson of game.lessons)
        for (const [id, text] of lessonWordLines(lesson)) {
          expect(existsSync(resolve(`public/audio/${id}.mp3`)), `${game.id} ${text}`).toBe(true);
          expect(pack.has(id), `${game.id} ${text}`).toBe(true);
          expect(NO_AI_VOICE.has(text), text).toBe(false);
        }
    }
    const adhan = findGame("adhan-answer")!;
    const said = adhan.lessons.flatMap((lesson) => lessonWordLines(lesson).map(([, text]) => text));
    expect(said).not.toContain("হাইয়া আলাস সালাহ");
    expect(said).not.toContain("লা ইলাহা ইল্লাল্লাহ");
  });

  it("no longer lets the narrator say the bedtime dua in the dua quiz", () => {
    const explains = findGame("dua")!.lessons.flatMap((lesson) =>
      lesson.quiz.map((question) => question.explain),
    );
    expect(explains).toContain("আমরা আল্লাহর নাম নিয়ে, ঘুমের দোয়া পড়ে ঘুমাই।");
    expect(explains.join(" ")).not.toContain("বিসমিকা");
    const clip = correctFeedback("আমরা আল্লাহর নাম নিয়ে, ঘুমের দোয়া পড়ে ঘুমাই।").audio;
    expect(existsSync(resolve(`public/audio/${clip}.mp3`))).toBe(true);
  });
});
