import { readFileSync } from "node:fs";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TabBar } from "@/components/kid/TabBar";

const PATHS = ["/", "/collection", "/listen", "/parent"] as const;
const TABS = [
  { label: "নদী", href: "/", tone: "river" },
  { label: "আমার তারা", href: "/collection", tone: "dawn" },
  { label: "গল্প শুনি", href: "/listen", tone: "dusk" },
  { label: "অভিভাবক", href: "/parent", tone: "sky" },
];

// The real tab bar inside a small router with the app's four paths.
async function open(path: string) {
  const root = createRootRoute({ component: TabBar });
  const routes = PATHS.map((p) => createRoute({ getParentRoute: () => root, path: p }));
  const router = createRouter({
    routeTree: root.addChildren(routes),
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await router.load();
  // The app's routes are not registered here, so the provider takes this router untyped.
  render(<RouterProvider router={router as never} />);
  await screen.findByRole("navigation", { name: "অ্যাপের পাতা" });
  return router;
}
const links = () =>
  within(screen.getByRole("navigation", { name: "অ্যাপের পাতা" })).getAllByRole("link");

// The tab rules and the calm rule that follows them, as the browser reads them.
const css = readFileSync("src/styles.css", "utf8");
const tabCss = css.slice(css.indexOf("[data-tab-tone=\"river\"]"), css.indexOf("/* End of tab bar. */"));
const calmCss = css.slice(css.indexOf(".calm-motion *,"), css.indexOf(".calm-motion .write-stroke"));

afterEach(() => {
  cleanup();
  document.head.querySelectorAll("style[data-test]").forEach((style) => style.remove());
  document.documentElement.classList.remove("calm-motion");
});

describe("the tab bar", () => {
  it("keeps its four labels and addresses, each with its own colour family", async () => {
    await open("/");
    expect(
      links().map((link) => ({
        label: link.textContent,
        href: link.getAttribute("href"),
        tone: link.closest("li")?.getAttribute("data-tab-tone"),
      })),
    ).toEqual(TABS);
  });

  it.each(TABS)("marks only $label as open on $href", async ({ href, label }) => {
    await open(href);
    const current = links().filter((link) => link.getAttribute("aria-current") === "page");
    expect(current.map((link) => link.textContent)).toEqual([label]);
    expect(links().filter((link) => link.classList.contains("tab-on"))).toEqual(current);
    expect(within(current[0]!).getByTestId("tab-pill")).toBeTruthy();
  });

  it("moves the mark to the tab that is chosen next", async () => {
    const router = await open("/");
    await act(() => router.navigate({ to: "/listen" as never }));
    expect(links().find((link) => link.classList.contains("tab-on"))?.textContent).toBe(
      "গল্প শুনি",
    );
  });

  it("gives every tab its colours from the app's tokens", () => {
    for (const tone of ["river", "dawn", "dusk", "sky"]) {
      const rule = tabCss.split("\n").find((line) => line.startsWith(`[data-tab-tone="${tone}"] {`));
      expect(rule).toMatch(/--tab-icon: var\(--[a-z-]+\); --tab-label: var\(--[a-z-]+\); --tab-pill: /);
    }
    expect(tabCss).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(tabCss).not.toMatch(/infinite/);
  });

  it("plays the open tab's movement, and nothing when motion is reduced", async () => {
    const style = document.createElement("style");
    style.setAttribute("data-test", "");
    style.textContent = tabCss + calmCss;
    document.head.append(style);
    await open("/");
    const active = links().find((link) => link.classList.contains("tab-on"))!;
    const idle = links().find((link) => !link.classList.contains("tab-on"))!;
    const pill = (link: HTMLElement) => within(link).getByTestId("tab-pill");
    expect(getComputedStyle(pill(active)).animation).toContain("tab-pill");
    expect(getComputedStyle(active.querySelector(".tab-art")!).animation).toContain("tab-rock");
    expect(getComputedStyle(idle.querySelector(".tab-art")!).animation).toBe("");
    expect(getComputedStyle(pill(idle)).opacity).toBe("0");

    document.documentElement.classList.add("calm-motion");
    expect(getComputedStyle(pill(active)).animation).toBe("none");
    expect(getComputedStyle(active.querySelector(".tab-art")!).animation).toBe("none");
    expect(getComputedStyle(pill(active)).opacity).toBe("1");
  });
});
