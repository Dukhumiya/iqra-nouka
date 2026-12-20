import { readFileSync } from "node:fs";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GameFlow } from "@/components/game/GameFlow";
import { Island } from "@/components/kid/RiverMap";
import {
  AboutPage,
  ContactPage,
  ParentsNotePage,
  PrivacyPage,
  TermsPage,
} from "@/components/policy/pages";
import { REVIEW_NOTE } from "@/components/policy/PolicyPage";
import { GAMES, findGame } from "@/games/registry";
import { isBreakDue, restartBreakClock, startBreakClock } from "@/lib/break";
import { clearDeviceData } from "@/lib/device-data";
import { emptyProgress, recordLesson, saveProgress } from "@/lib/progress";
import { readSettings, resetSettings, updateSettings } from "@/lib/settings";
import { SITE } from "@/lib/site";
import { sitemapPaths, sitemapXml } from "@/lib/sitemap";
import { Route as AboutRoute } from "@/routes/about";
import { Route as CollectionRoute } from "@/routes/collection";
import { Route as ContactRoute } from "@/routes/contact";
import { Route as GameRoute } from "@/routes/games.$gameId";
import { Route as HomeRoute } from "@/routes/index";
import { Route as ListenRoute } from "@/routes/listen";
import { Route as ParentRoute } from "@/routes/parent";
import { Route as ParentsNoteRoute } from "@/routes/parents-note";
import { Route as PrivacyRoute } from "@/routes/privacy";
import { Route as TermsRoute } from "@/routes/terms";

vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    children,
    params: _params,
    activeOptions: _activeOptions,
    ...rest
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    to: string;
    children?: ReactNode;
    params?: unknown;
    activeOptions?: unknown;
  }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
  useRouter: () => ({ history: { back: vi.fn() }, navigate: vi.fn() }),
}));
vi.mock("@/lib/narration", () => ({
  playNarration: vi.fn(),
  stopNarration: vi.fn(),
  isNarratorClip: () => false,
  voiceLevel: () => null,
  useNarration: () => ({ playingId: null, play: vi.fn(), stop: vi.fn() }),
}));

const BREAK_TEXT = "অনেকক্ষণ খেললে!";
const wudu = findGame("wudu")!;

beforeEach(() => {
  window.localStorage.clear();
  resetSettings();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("every game is always open", () => {
  it("starts a lesson even after many lessons on the same day", () => {
    const today = new Date();
    const day = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    let progress = emptyProgress();
    for (let i = 0; i < 40; i++) progress = recordLesson(progress, "wudu", 5, 2, day);
    saveProgress(progress);
    for (const game of GAMES) {
      render(<GameFlow game={game} />);
      expect(screen.getByRole("button", { name: "শুরু করি" })).toBeEnabled();
      expect(screen.queryByText(/আজকের মতো যথেষ্ট/)).not.toBeInTheDocument();
      cleanup();
    }
  });
  it("links every landing of the river map to its game", () => {
    render(<Island title="দ্বীপ" games={GAMES} progress={emptyProgress()} todayId="wudu" />);
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toHaveLength(
      GAMES.length,
    );
  });
  it("shows three stars on each landing: earned ones filled, the rest outlined", () => {
    const progress = recordLesson(emptyProgress(), "wudu", 5, 2, "2026-12-20");
    render(<Island title="দ্বীপ" games={[wudu]} progress={progress} todayId={undefined} />);
    const stars = screen.getByRole("img", { name: "৩টির মধ্যে ২টি তারা" });
    expect(stars.querySelectorAll("[data-earned=true]")).toHaveLength(2);
    expect(stars.querySelector("[data-earned=false]")).toHaveAttribute("fill", "none");
  });
  it("no page text speaks of a daily limit any more", () => {
    for (const file of ["src/routes/index.tsx", "src/routes/listen.tsx", "src/routes/parent.tsx"])
      expect(readFileSync(file, "utf8")).not.toMatch(
        /৩টি পাঠ|আজকের মতো যথেষ্ট|কাল আবার|বিদায় জানায়/,
      );
  });
});

describe("gentle break reminder", () => {
  const MINUTE = 60_000;
  it("is due only after the chosen minutes, and never when turned off", () => {
    expect(isBreakDue(29 * MINUTE, 30)).toBe(false);
    expect(isBreakDue(30 * MINUTE, 30)).toBe(true);
    expect(isBreakDue(500 * MINUTE, 0)).toBe(false);
    expect(readSettings().breakMinutes).toBe(30);
  });
  it("appears only between two screens, never in the middle of one, and never locks", () => {
    vi.useFakeTimers();
    restartBreakClock();
    const stop = startBreakClock();
    render(<GameFlow game={wudu} />);
    act(() => vi.advanceTimersByTime(31 * MINUTE));
    // The time is up, but the child is in the middle of a screen: nothing interrupts.
    expect(screen.queryByText(BREAK_TEXT)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "শুরু করি" }));
    expect(screen.getByText(BREAK_TEXT)).toBeInTheDocument();
    expect(screen.getByText("চলো, একটু পানি খাই, চোখ বিশ্রাম দিই।")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "একটু বিশ্রাম নিই" })).toHaveAttribute("href", "/");
    // "আরেকটু খেলি" closes it, the lesson goes on, and the clock starts again.
    fireEvent.click(screen.getByRole("button", { name: "আরেকটু খেলি" }));
    expect(screen.queryByText(BREAK_TEXT)).not.toBeInTheDocument();
    const beads = screen.getByRole("list", { name: "পাঠের ধাপ" });
    expect(within(beads).getByText("শেখা").closest("li")).toHaveAttribute("aria-current", "step");
    stop();
  });
  it("does not count time while the app is not on screen, or when the parent turned it off", () => {
    vi.useFakeTimers();
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    restartBreakClock();
    const stop = startBreakClock();
    render(<GameFlow game={wudu} />);
    act(() => vi.advanceTimersByTime(60 * MINUTE));
    Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    updateSettings({ breakMinutes: 0 });
    act(() => vi.advanceTimersByTime(60 * MINUTE));
    fireEvent.click(screen.getByRole("button", { name: "শুরু করি" }));
    expect(screen.queryByText(BREAK_TEXT)).not.toBeInTheDocument();
    updateSettings({ breakMinutes: 20 });
    stop();
    cleanup();
    // Visible again and switched on: only the visible hour counts, and it is enough.
    render(<GameFlow game={wudu} />);
    fireEvent.click(screen.getByRole("button", { name: "শুরু করি" }));
    expect(screen.getByText(BREAK_TEXT)).toBeInTheDocument();
    restartBreakClock();
  });
});

describe("the device's data", () => {
  it("is removed by the parent's button: this app's keys only", () => {
    saveProgress(recordLesson(emptyProgress(), "wudu", 5, 2, "2026-12-20"));
    updateSettings({ sound: false, breakMinutes: 45 });
    window.localStorage.setItem("noor-progress-v1", "{}");
    window.localStorage.setItem("someone-else", "keep");
    clearDeviceData();
    expect(window.localStorage.getItem("iqra-progress-v1")).toBeNull();
    expect(window.localStorage.getItem("iqra-settings-v1")).toBeNull();
    expect(window.localStorage.getItem("noor-progress-v1")).toBeNull();
    expect(window.localStorage.getItem("someone-else")).toBe("keep");
    expect(readSettings()).toMatchObject({ sound: true, breakMinutes: 30 });
  });
});

type Head = { meta: Record<string, string>[]; links: Record<string, string>[] };
const headOf = (route: { options: { head?: unknown } }, params?: Record<string, string>) =>
  (route.options.head as (context: { params: Record<string, string> }) => Head)({
    params: params ?? {},
  });
const pick = (head: Head, key: string, value: string) =>
  head.meta.find((m) => m[key] === value)?.["content"];

describe("what search engines and link previews read", () => {
  const pages: [string, Head][] = [
    ["/", headOf(HomeRoute)],
    ["/listen", headOf(ListenRoute)],
    ["/collection", headOf(CollectionRoute)],
    ["/parent", headOf(ParentRoute)],
    ["/about", headOf(AboutRoute)],
    ["/privacy", headOf(PrivacyRoute)],
    ["/terms", headOf(TermsRoute)],
    ["/contact", headOf(ContactRoute)],
    ["/parents-note", headOf(ParentsNoteRoute)],
    ...GAMES.map((game): [string, Head] => [
      `/games/${game.id}`,
      headOf(GameRoute, { gameId: game.id }),
    ]),
  ];
  it("every page has its own title and description and a canonical link to itself", () => {
    const titles = pages.map(([, head]) => head.meta.find((m) => "title" in m)?.["title"]);
    expect(new Set(titles).size).toBe(pages.length);
    expect(new Set(pages.map(([, head]) => pick(head, "name", "description"))).size).toBe(
      pages.length,
    );
    for (const [path, head] of pages) {
      expect(head.links).toEqual([{ rel: "canonical", href: `${SITE.url}${path}` }]);
      expect(pick(head, "property", "og:url")).toBe(`${SITE.url}${path}`);
      expect(pick(head, "property", "og:image")).toBe(`${SITE.url}/og-image.png`);
    }
    expect(SITE.url).toMatch(/^https:\/\/[^/]+$/);
  });
  it("the home page speaks Bangla to search and English to link previews", () => {
    const home = headOf(HomeRoute);
    expect(pick(home, "name", "description")).toBe(SITE.descriptionBn);
    expect(pick(home, "property", "og:title")).toBe(
      "Iqra Nouka: Islamic Learning Games for Kids (ইকরা নৌকা)",
    );
    expect(pick(home, "property", "og:description")).toBe(SITE.descriptionEn);
    expect(pick(home, "property", "og:locale")).toBe("bn_BD");
    expect(pick(home, "name", "twitter:card")).toBe("summary_large_image");
    expect(pick(home, "property", "og:image:alt")).toBe("ইকরা নৌকা লোগো: নদীতে সোনালি নৌকা ও চাঁদ");
    const schema = JSON.parse(
      (HomeRoute.options.head as () => { scripts: { children: string }[] })().scripts[0]!.children,
    ) as Record<string, unknown>;
    expect(schema).toMatchObject({
      "@type": ["WebApplication", "EducationalApplication"],
      name: "ইকরা নৌকা",
      alternateName: "Iqra Nouka",
      isAccessibleForFree: true,
      offers: { price: 0, priceCurrency: "BDT" },
    });
    for (const claim of ["aggregateRating", "review", "award", "endorsers"])
      expect(schema).not.toHaveProperty(claim);
  });
  it("a game's page is named after the game", () => {
    const head = headOf(GameRoute, { gameId: "wudu" });
    expect(head.meta.find((m) => "title" in m)?.["title"]).toBe("ওযু শিখি | ইকরা নৌকা");
    expect(pick(head, "name", "description")).toBe("ধাপে ধাপে ওযু। শিশুদের জন্য খেলায় শিখি।");
  });
  it("the parent page stays out of search, and only it", () => {
    expect(pick(headOf(ParentRoute), "name", "robots")).toBe("noindex");
    expect(pick(headOf(HomeRoute), "name", "robots")).toBeUndefined();
    const robots = readFileSync("public/robots.txt", "utf8");
    expect(robots).toBe(
      `User-agent: *\nAllow: /\nDisallow: /parent\nSitemap: ${SITE.url}/sitemap.xml\n`,
    );
  });
  it("the sitemap lists every game and policy page, and never the parent page", () => {
    const paths = sitemapPaths(GAMES);
    for (const game of GAMES) expect(paths).toContain(`/games/${game.id}`);
    for (const path of [
      "/",
      "/listen",
      "/collection",
      "/about",
      "/privacy",
      "/terms",
      "/contact",
      "/parents-note",
    ])
      expect(paths).toContain(path);
    expect(paths).not.toContain("/parent");
    expect(new Set(paths).size).toBe(paths.length);
    const xml = sitemapXml(GAMES);
    expect(xml.match(/<loc>/g)).toHaveLength(paths.length);
    expect(xml).toContain(`<loc>${SITE.url}/games/wudu</loc>`);
    expect(xml).not.toContain("/parent<");
  });
});

describe("policy pages", () => {
  it.each([
    ["আমাদের সম্পর্কে", AboutPage],
    ["গোপনীয়তা নীতি", PrivacyPage],
    ["ব্যবহারের শর্ত", TermsPage],
    ["যোগাযোগ ও সহায়তা", ContactPage],
    ["অভিভাবকের জন্য সংক্ষিপ্ত নোট", ParentsNotePage],
  ])("%s has its title, the date and a way back", (title, Page) => {
    render(<Page />);
    expect(screen.getByRole("heading", { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByText("শেষ হালনাগাদ: ২০২৬-১২-২০")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ফিরে যাই" })).toBeInTheDocument();
  });
  it("the review note is on the about and terms pages", () => {
    render(<AboutPage />);
    expect(screen.getByText(REVIEW_NOTE)).toBeInTheDocument();
    expect(screen.getByText("[নির্মাতার নাম ও ছোট পরিচয় এখানে]")).toBeInTheDocument();
    cleanup();
    render(<TermsPage />);
    expect(screen.getByText(REVIEW_NOTE)).toBeInTheDocument();
  });
  it("contact shows no broken link while the address is still a placeholder", () => {
    render(<ContactPage />);
    expect(screen.getByTestId("contact-email")).toHaveTextContent("শিগগিরই যোগ হবে");
    expect(screen.getByTestId("contact-whatsapp")).toHaveTextContent("শিগগিরই যোগ হবে");
    expect(document.querySelector('a[href^="mailto:"], a[href*="wa.me"]')).toBeNull();
  });
  it("the parents' note links to the privacy policy and the terms", () => {
    render(<ParentsNotePage />);
    expect(screen.getByRole("link", { name: "গোপনীয়তা নীতি" })).toHaveAttribute(
      "href",
      "/privacy",
    );
    expect(screen.getByRole("link", { name: "ব্যবহারের শর্ত" })).toHaveAttribute("href", "/terms");
  });
});
