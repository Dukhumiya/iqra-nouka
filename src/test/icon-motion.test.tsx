import { render } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppHeader } from "@/components/kid/AppHeader";
import { GAME_ICON_IDS, GameIcon } from "@/components/kid/GameIcon";
import { Island, landingDelay } from "@/components/kid/RiverMap";
import { islandsOf } from "@/lib/collection";
import { GAMES } from "@/games/registry";
import { emptyProgress } from "@/lib/progress";

vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    children,
    params: _params,
    ...rest
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    to: string;
    children?: ReactNode;
    params?: unknown;
  }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

/** The motions of one drawn icon, in the order they appear, without repeats. */
function motionsOf(root: ParentNode): string[] {
  const found: string[] = [];
  for (const el of root.querySelectorAll("[class*='gi-']")) {
    const own = [...el.classList].filter((name) => name.startsWith("gi-"));
    // No moving part ever carries two motions.
    expect(own, el.outerHTML.slice(0, 80)).toHaveLength(1);
    if (!found.includes(own[0]!)) found.push(own[0]!);
  }
  return found;
}

/** The two icons the owner gave a second motion. */
const TWO: Record<string, string[]> = {
  surah: ["gi-flutter", "gi-twinkle"],
  namaz: ["gi-glow", "gi-sway"],
};

/** Neighbours whose pictures leave no other motion under the owner's rules. */
const SHARED_NEIGHBOURS = ["animal-kindness|save-water", "bangla-consonants|dharapat"];

afterEach(() => vi.unstubAllGlobals());

describe("game icon motion", () => {
  it("gives every icon exactly one motion when animated (two for surah and namaz), none when still", () => {
    expect(GAME_ICON_IDS).toHaveLength(GAMES.length);
    for (const id of GAME_ICON_IDS) {
      const moving = render(<GameIcon id={id} animated />);
      expect(motionsOf(moving.container).sort(), id).toEqual(TWO[id] ?? [expect.any(String)]);
      moving.unmount();
      const still = render(<GameIcon id={id} />);
      expect(still.container.querySelector("[class*='gi-'], .gi"), id).toBeNull();
      still.unmount();
    }
  });

  it("moves the first island's icons as the owner listed them", () => {
    const expected: Record<string, string> = {
      wudu: "gi-drip",
      food: "gi-steam",
      prophets: "gi-twinkle",
      letters: "gi-sway",
      adab: "gi-glow",
      dua: "gi-rise",
      qibla: "gi-swing",
      sadaqah: "gi-drop-in",
      "hidden-stars": "gi-peek",
    };
    for (const [id, motion] of Object.entries(expected)) {
      const { container, unmount } = render(<GameIcon id={id} animated />);
      expect(motionsOf(container), id).toEqual([motion]);
      unmount();
    }
  });

  it("gives neighbouring landings different motions wherever the pictures allow", () => {
    const first = (id: string) => {
      const { container, unmount } = render(<GameIcon id={id} animated />);
      const motions = motionsOf(container);
      unmount();
      return motions;
    };
    for (const island of islandsOf(GAMES)) {
      island.games.slice(1).forEach((game, i) => {
        const before = island.games[i]!;
        const pair = `${before.id}|${game.id}`;
        if (SHARED_NEIGHBOURS.includes(pair)) return;
        const shared = first(game.id).filter((motion) => first(before.id).includes(motion));
        // The prayer mat's fringe sways beside nothing that sways; its glow is its second motion.
        expect(shared, pair).toEqual([]);
      });
    }
  });

  it("draws the prayer mat with fringes, still or moving", () => {
    for (const animated of [false, true]) {
      const { container, unmount } = render(<GameIcon id="namaz" animated={animated} />);
      const fringe = container.querySelectorAll("[data-part='fringe']");
      expect(fringe.length).toBeGreaterThanOrEqual(12);
      expect(fringe.length).toBeLessThanOrEqual(16);
      unmount();
    }
  });

  it("draws a drop's ripple only while the icon moves", () => {
    expect(
      render(<GameIcon id="wudu" />).container.querySelector("[data-part='ripple']"),
    ).toBeNull();
    expect(
      render(<GameIcon id="wudu" animated />).container.querySelector("[data-part='ripple']"),
    ).not.toBeNull();
  });
});

describe("river map landings", () => {
  it("wakes a landing only when the one observer reports it on screen", () => {
    const created: {
      callback: IntersectionObserverCallback;
      options?: IntersectionObserverInit;
    }[] = [];
    const observed: Element[] = [];
    class FakeObserver {
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        created.push({ callback, ...(options ? { options } : {}) });
      }
      observe(el: Element) {
        observed.push(el);
      }
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("IntersectionObserver", FakeObserver);
    const games = GAMES.slice(0, 3);
    const { container } = render(
      <Island title="দ্বীপ" games={games} progress={emptyProgress()} todayId={undefined} />,
    );
    const landings = [...container.querySelectorAll("[data-landing]")];
    expect(landings).toHaveLength(3);
    expect(created).toHaveLength(1);
    expect(created[0]!.options?.rootMargin).toBe("100px");
    expect(observed).toEqual(landings);
    expect(container.querySelector("[data-awake]")).toBeNull();
    // Only landings carry moving icons.
    expect(container.querySelectorAll("[data-landing] .gi").length).toBeGreaterThan(0);

    const report = (el: Element, isIntersecting: boolean) =>
      created[0]!.callback(
        [{ target: el, isIntersecting } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    report(landings[1]!, true);
    expect(landings.map((el) => el.hasAttribute("data-awake"))).toEqual([false, true, false]);
    report(landings[1]!, false);
    expect(container.querySelector("[data-awake]")).toBeNull();
  });

  it("staggers the icons by 0.7s a landing, wrapping at 6s", () => {
    expect([0, 1, 2, 8, 9].map(landingDelay)).toEqual([0, 0.7, 1.4, 5.6, 0.3]);
    const { container } = render(
      <Island
        title="দ্বীপ"
        games={GAMES.slice(0, 2)}
        progress={emptyProgress()}
        todayId={undefined}
        firstIndex={8}
      />,
    );
    const delays = [...container.querySelectorAll<HTMLElement>("[data-landing]")].map((el) =>
      el.style.getPropertyValue("--gi-delay"),
    );
    expect(delays).toEqual(["5.6s", "0.3s"]);
  });
});

describe("top bar", () => {
  it("is solid: no see-through background class", () => {
    const { container } = render(<AppHeader />);
    const header = container.querySelector("header")!;
    expect(header.className).not.toContain("/95");
    expect(header.className).toMatch(/(^|\s)bg-card(\s|$)/);
  });
});
