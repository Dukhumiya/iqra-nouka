import { act, render } from "@testing-library/react";
import { useRef, type AnchorHTMLAttributes, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Island } from "@/components/kid/RiverMap";
import { forgetTide, RiverTide, TIDE } from "@/components/kid/RiverTide";
import { GAMES } from "@/games/registry";
import { emptyProgress } from "@/lib/progress";
import { updateSettings } from "@/lib/settings";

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

type Watcher = { callback: IntersectionObserverCallback; options?: IntersectionObserverInit };
let watchers: Watcher[] = [];
let reducedMotion = false;
let audioMade = 0;

function Mouth() {
  const mouth = useRef<HTMLElement>(null);
  return (
    <footer ref={mouth} data-testid="river-mouth">
      <a href="/about">আমাদের কথা</a>
      <RiverTide mouth={mouth} />
    </footer>
  );
}

/** The newest observer reports the footer at this much in view. */
function see(container: HTMLElement, ratio: number) {
  const target = container.querySelector("footer")!;
  act(() => {
    watchers.at(-1)!.callback(
      [
        {
          target,
          isIntersecting: ratio > 0,
          intersectionRatio: ratio,
        } as unknown as IntersectionObserverEntry,
      ],
      {} as IntersectionObserver,
    );
  });
}

const tide = (container: HTMLElement) => container.querySelector("[data-testid='river-tide']");

beforeEach(() => {
  vi.useFakeTimers();
  watchers = [];
  reducedMotion = false;
  audioMade = 0;
  forgetTide();
  localStorage.clear();
  updateSettings({ calm: false });
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        watchers.push({ callback, ...(options ? { options } : {}) });
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reducedMotion && query.includes("prefers-reduced-motion"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  }));
  vi.stubGlobal(
    "Audio",
    class {
      constructor() {
        audioMade += 1;
      }
      play() {
        return Promise.resolve();
      }
      pause() {}
      addEventListener() {}
      removeEventListener() {}
    },
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("river mouth tide", () => {
  it("appears when the footer is 60% in view, runs its three steps and is gone after the sequence", () => {
    const { container } = render(<Mouth />);
    const footer = container.querySelector("footer")!;
    expect(watchers).toHaveLength(1);
    expect(watchers[0]!.options?.threshold).toBe(0.6);
    expect(tide(container)).toBeNull();

    see(container, 0.3);
    expect(tide(container)).toBeNull();

    see(container, 0.7);
    const overlay = tide(container)!;
    expect(overlay).toHaveAttribute("data-step", "in");
    expect(overlay).toHaveAttribute("aria-hidden", "true");
    expect(overlay.className).toContain("pointer-events-none");
    expect(overlay.className).toContain("overflow-hidden");
    expect(footer).toHaveAttribute("data-tide");

    act(() => void vi.advanceTimersByTime(TIDE.boat));
    expect(tide(container)).toHaveAttribute("data-step", "boat");
    act(() => void vi.advanceTimersByTime(TIDE.out - TIDE.boat));
    expect(tide(container)).toHaveAttribute("data-step", "out");
    expect(footer).not.toHaveAttribute("data-tide");
    act(() => void vi.advanceTimersByTime(TIDE.end - TIDE.out - 1));
    expect(tide(container)).not.toBeNull();
    act(() => void vi.advanceTimersByTime(1));
    expect(tide(container)).toBeNull();
    expect(TIDE.end).toBe(5400);
    // The footer's own link is untouched throughout.
    expect(container.querySelector("a")).toHaveAttribute("href", "/about");
  });

  it("never appears under the calm setting, reduced motion or in a hidden tab", () => {
    updateSettings({ calm: true });
    const calm = render(<Mouth />);
    see(calm.container, 1);
    expect(tide(calm.container)).toBeNull();
    calm.unmount();

    updateSettings({ calm: false });
    reducedMotion = true;
    const reduced = render(<Mouth />);
    see(reduced.container, 1);
    expect(tide(reduced.container)).toBeNull();
    reduced.unmount();

    reducedMotion = false;
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    const tab = render(<Mouth />);
    see(tab.container, 1);
    expect(tide(tab.container)).toBeNull();
    hidden.mockRestore();
    // None of these used up the one showing.
    see(tab.container, 1);
    expect(tide(tab.container)).not.toBeNull();
  });

  it("plays only once per page load", () => {
    const first = render(<Mouth />);
    see(first.container, 1);
    expect(tide(first.container)).not.toBeNull();
    act(() => void vi.advanceTimersByTime(TIDE.end));
    expect(tide(first.container)).toBeNull();
    first.unmount();

    // Coming back to the home tab.
    const before = watchers.length;
    const again = render(<Mouth />);
    if (watchers.length > before) see(again.container, 1);
    act(() => void vi.advanceTimersByTime(TIDE.end));
    expect(tide(again.container)).toBeNull();
    again.unmount();

    // A refresh.
    forgetTide();
    const fresh = render(<Mouth />);
    see(fresh.container, 1);
    expect(tide(fresh.container)).not.toBeNull();
  });

  it("makes no sound: no Audio element is created", () => {
    const { container } = render(<Mouth />);
    see(container, 1);
    act(() => void vi.advanceTimersByTime(TIDE.end));
    expect(audioMade).toBe(0);
    expect(document.querySelector("audio")).toBeNull();
  });

  it("draws the same BoatArt on the map and in the tide", () => {
    const map = render(
      <Island
        title="দ্বীপ"
        games={GAMES.slice(0, 1)}
        progress={emptyProgress()}
        todayId={GAMES[0]!.id}
      />,
    );
    const onMap = map.container.querySelector("[data-testid='boat-art']")!;
    expect(onMap).not.toBeNull();
    const { container } = render(<Mouth />);
    see(container, 1);
    const inTide = tide(container)!.querySelector("[data-testid='boat-art']")!;
    expect(inTide).not.toBeNull();
    expect(inTide.outerHTML).toBe(onMap.outerHTML);
  });
});
