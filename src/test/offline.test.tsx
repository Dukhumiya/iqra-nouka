import { readFileSync } from "node:fs";
import { act, cleanup, render, screen, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GAMES } from "@/games/registry";
import { OFFLINE_CHILD, OFFLINE_AYAH } from "@/lib/offline-copy";
import { shouldRegister, isPreviewHost, startOffline } from "@/lib/offline";
import { offlinePaths, sitemapPaths } from "@/lib/sitemap";
import { InstallApp } from "@/components/kid/InstallApp";
import { audioRangeResponse } from "@/lib/offline-range";

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe("published-only offline support", () => {
  const published = { prod: true, inIframe: false, hostname: "iqranouka.lovable.app", hasSW: true };
  it("requires production, a top-level window, browser support, and no repair switch", () => {
    expect(shouldRegister(published)).toBe(true);
    expect(shouldRegister({ ...published, prod: false })).toBe(false);
    expect(shouldRegister({ ...published, inIframe: true })).toBe(false);
    expect(shouldRegister({ ...published, hasSW: false })).toBe(false);
    expect(shouldRegister({ ...published, disabled: true })).toBe(false);
  });
  it.each([
    "id-preview--x.lovable.app", "id-preview-6--x.lovable.app", "id-preview-a3bc--x.lovable.app",
    "preview--x.lovable.app", "preview-3--x.workspace.lovable.app", "preview-abc--x.gpt-eng.com",
    "preview--x.gptengineer.run", "project--x-dev.lovable.app", "x.lovableproject.com",
    "lovableproject.com", "x.lovableproject-dev.com", "beta.lovable.dev", "x.beta.lovable.dev",
    "live--7e982e38-8e77-476f-8cae-f331db119c63.workspace.lovable.app",
  ])("never registers on %s", (hostname) => {
    expect(shouldRegister({ ...published, hostname })).toBe(false);
  });
  it.each(["iqranouka.lovable.app", "project--x.lovable.app", "preview-v2--shop.example.com", "learn.example.com", "notlovableproject.com"])("allows public domains: %s", (hostname) => {
    expect(isPreviewHost(hostname)).toBe(false);
    expect(shouldRegister({ ...published, hostname })).toBe(true);
  });
  it("includes the parent gate and every game without putting the parent in the sitemap", () => {
    const paths = offlinePaths(GAMES);
    expect(paths).toContain("/");
    expect(paths).toContain("/parent");
    for (const game of GAMES) expect(paths).toContain(`/games/${game.id}`);
    expect(new Set(paths).size).toBe(paths.length);
    expect(sitemapPaths(GAMES)).not.toContain("/parent");
  });
  it("uses the owner's offline wording, with Arabic only in the parent part and pending review", () => {
    const html = readFileSync("public/offline.html", "utf8");
    for (const value of Object.values(OFFLINE_CHILD)) expect(html).toContain(value);
    for (const value of Object.values(OFFLINE_AYAH)) if (typeof value === "string") expect(html).toContain(value);
    const child = html.split('<section id="child"')[1]?.split("</section>")[0];
    expect(child).toBeDefined();
    expect(child).not.toMatch(/[\u0600-\u06ff]/);
    expect(OFFLINE_AYAH.verified).toBe(false);
    expect(html).toContain('data-verified="false"');
    expect(html).not.toMatch(/<audio|<video|https?:\/\//);
  });
  it("cleans only the app worker in development and never calls register", async () => {
    const app = { active: { scriptURL: "http://localhost:3000/sw.js" }, unregister: vi.fn().mockResolvedValue(true) };
    const other = { active: { scriptURL: "http://localhost:3000/firebase-messaging-sw.js" }, unregister: vi.fn() };
    const sw = { getRegistrations: vi.fn().mockResolvedValue([app, other]), register: vi.fn() };
    vi.stubGlobal("navigator", { serviceWorker: sw });
    await act(async () => { startOffline()(); });
    expect(sw.register).not.toHaveBeenCalled();
    expect(app.unregister).toHaveBeenCalledOnce();
    expect(other.unregister).not.toHaveBeenCalled();
  });
  it("gives the parent offline and iPhone-first-open instructions when supported", () => {
    Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: {}, writable: true });
    render(<InstallApp />);
    expect(screen.getByText(/একবার ইন্টারনেটে খুললে পরে ইন্টারনেট ছাড়াও চলবে/)).toBeVisible();
    expect(screen.getByText("আইফোনে: হোম স্ক্রিনের আইকন থেকে প্রথমবার ইন্টারনেট চালু রেখে খুলুন।")).toBeVisible();
    fireEvent.click(screen.getByRole("tab", { name: "আইফোন / আইপ্যাড" }));
    expect(screen.getByText("Safari-তে সাইটটি খুলুন।")).toBeVisible();
    Reflect.deleteProperty(navigator, "serviceWorker");
  });
});

describe("audio byte ranges, including the first network response on iPhone", () => {
  const content = new Uint8Array(Array.from({ length: 200 }, (_, index) => index));
  const respond = (range: string) => audioRangeResponse({
    request: new Request("https://iqranouka.lovable.app/audio/test.mp3", { headers: { Range: range } }),
    response: new Response(content, { headers: { "Content-Type": "audio/mpeg" } }),
  });
  it("returns only the requested bytes with correct partial-response headers", async () => {
    const response = await respond("bytes=10-19");
    expect(response.status).toBe(206);
    expect(response.headers.get("Content-Range")).toBe("bytes 10-19/200");
    expect(response.headers.get("Content-Length")).toBe("10");
    expect(response.headers.get("Accept-Ranges")).toBe("bytes");
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(content.slice(10, 20));
  });
  it("supports a suffix and an open end", async () => {
    expect((await respond("bytes=-10")).headers.get("Content-Range")).toBe("bytes 190-199/200");
    expect((await respond("bytes=190-")).headers.get("Content-Range")).toBe("bytes 190-199/200");
    expect((await respond("bytes=0-999")).headers.get("Content-Range")).toBe("bytes 0-199/200");
  });
  it.each(["bytes=200-", "bytes=20-10", "bytes=-0", "bytes=", "bytes=0-9,20-29"])("rejects unsatisfiable ranges: %s", async (range) => {
    const response = await respond(range);
    expect(response.status).toBe(416);
    expect(response.headers.get("Content-Range")).toBe("bytes */200");
  });
  it("leaves full requests and existing partial responses alone", async () => {
    const request = new Request("https://iqranouka.lovable.app/audio/test.mp3");
    const response = new Response(content);
    expect(await audioRangeResponse({ request, response })).toBe(response);
    const partial = new Response(content.slice(0, 10), { status: 206 });
    expect(await audioRangeResponse({ request, response: partial })).toBe(partial);
  });
});