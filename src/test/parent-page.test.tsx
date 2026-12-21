import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PARENT_ANCHORS, ParentDashboard } from "@/components/parent/ParentDashboard";
import { REVIEW_NOTE } from "@/components/policy/PolicyPage";
import { GAMES } from "@/games/registry";
import { toBn } from "@/lib/bangla";
import { islandsOf } from "@/lib/collection";
import { emptyProgress, recordLesson, saveProgress } from "@/lib/progress";

vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    children,
    ...rest
  }: { to: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

const ISLANDS = islandsOf(GAMES);
const first = ISLANDS[0]!;
const third = ISLANDS[2]!;
const [a, b] = first.games as [(typeof GAMES)[number], (typeof GAMES)[number]];
const c = third.games[0]!;

/** Two games on the first island (2 and 3 stars), then one on the third island a day later. */
function sample() {
  let progress = recordLesson(emptyProgress(), a.id, 5, 2, "2026-12-18");
  progress = recordLesson(progress, b.id, 9, 3, "2026-12-19");
  progress = recordLesson(progress, c.id, 4, 1, "2026-12-20");
  saveProgress(progress);
}

const islandsOnPage = () => screen.getAllByTestId<HTMLDetailsElement>("parent-island");

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("parent page", () => {
  it("shows three summary tiles: games played, stars and the last day played", () => {
    sample();
    render(<ParentDashboard />);
    expect(screen.getAllByTestId("summary-tile")).toHaveLength(3);
    expect(screen.getByTestId("games-played")).toHaveTextContent(`৩/ ${toBn(GAMES.length)}`);
    expect(screen.getByTestId("parent-stars")).toHaveTextContent(`৬/ ${toBn(GAMES.length * 3)}`);
    expect(screen.getByTestId("last-played")).toHaveTextContent("২০/১২/২০২৬");
    expect(
      screen.getByText(`${toBn(GAMES.length * 3)}টি তারার মধ্যে ৬টি পাওয়া হয়েছে`),
    ).toBeInTheDocument();
  });

  it("says 'not yet' when nothing was played, and opens the first island", () => {
    render(<ParentDashboard />);
    expect(screen.getByTestId("last-played")).toHaveTextContent("এখনো নয়");
    expect(islandsOnPage().map((island) => island.open)).toEqual(
      ISLANDS.map((_, index) => index === 0),
    );
  });

  it("has one section per island with its own counts", () => {
    sample();
    render(<ParentDashboard />);
    const islands = islandsOnPage();
    expect(islands).toHaveLength(ISLANDS.length);
    const counts = (index: number) =>
      within(islands[index]!).getByTestId("island-counts").textContent;
    expect(counts(0)).toBe(
      `২/${toBn(first.games.length)} খেলা · ৫/${toBn(first.games.length * 3)} তারা`,
    );
    expect(counts(1)).toBe(
      `০/${toBn(ISLANDS[1]!.games.length)} খেলা · ০/${toBn(ISLANDS[1]!.games.length * 3)} তারা`,
    );
    expect(counts(2)).toBe(
      `১/${toBn(third.games.length)} খেলা · ১/${toBn(third.games.length * 3)} তারা`,
    );
    ISLANDS.forEach((island, index) => {
      expect(within(islands[index]!).getByText(island.title)).toBeInTheDocument();
      expect(within(islands[index]!).getAllByTestId("parent-game")).toHaveLength(
        island.games.length,
      );
    });
    expect(screen.getAllByTestId("parent-game")).toHaveLength(GAMES.length);
  });

  it("keeps each game row's words: plays and last day, or not played yet", () => {
    sample();
    render(<ParentDashboard />);
    const rows = within(islandsOnPage()[0]!).getAllByTestId("parent-game");
    expect(rows[first.games.indexOf(a)]).toHaveTextContent("১ বার · শেষ খেলা: ১৮/১২/২০২৬");
    const unplayed = rows[2]!;
    expect(unplayed).toHaveTextContent("এখনো খেলা হয়নি");
    expect(unplayed).toHaveClass("text-soft-ink");
  });

  it("opens only the island played most recently, and 'সব খুলুন' opens all", () => {
    sample();
    render(<ParentDashboard />);
    expect(islandsOnPage().map((island) => island.open)).toEqual(
      ISLANDS.map((_, index) => index === 2),
    );
    fireEvent.click(screen.getByRole("button", { name: "সব খুলুন" }));
    expect(islandsOnPage().every((island) => island.open)).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "সব বন্ধ করুন" }));
    expect(islandsOnPage().some((island) => island.open)).toBe(false);
  });

  it("keeps the five promises and the review note in one trust card", () => {
    render(<ParentDashboard />);
    const card = screen.getByRole("group", { name: "আস্থা ও স্বচ্ছতা" });
    for (const promise of [
      "কোনো বিজ্ঞাপন নেই।",
      "কোনো ট্র্যাকার নেই।",
      "কোনো বাদ্যযন্ত্র নেই; শুধু কণ্ঠ ও তিলাওয়াত।",
      "স্কোর ও পছন্দ শুধু এই ডিভাইসেই থাকে।",
      "সব খেলা সবসময় খোলা। কিছুক্ষণ পর পর অ্যাপ মমতা দিয়ে বিরতির কথা মনে করিয়ে দেয়।",
    ])
      expect(within(card).getByText(promise)).toBeInTheDocument();
    expect(within(card).getAllByRole("listitem")).toHaveLength(5);
    expect(within(card).getByText(REVIEW_NOTE)).toBeInTheDocument();
    expect(screen.getAllByText(REVIEW_NOTE)).toHaveLength(1);
  });

  it("jump chips lead to places that are on the page", () => {
    render(<ParentDashboard />);
    const links = within(screen.getByTestId("parent-jump")).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual([
      "অগ্রগতি",
      "সেটিং",
      "অফলাইন",
      "অ্যাপ ইনস্টল",
      "আস্থা",
      "নীতিমালা",
    ]);
    expect(links).toHaveLength(PARENT_ANCHORS.length);
    for (const link of links) {
      const id = decodeURIComponent(link.getAttribute("href")!.slice(1));
      expect(document.getElementById(id)).not.toBeNull();
    }
  });
});
