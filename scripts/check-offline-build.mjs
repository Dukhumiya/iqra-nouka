// Exercise the generated worker's setup (no custom worker source is maintained).
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import vm from "node:vm";

const routes = [];
const listeners = new Map();
let entries = [];
let skips = 0;
class Strategy { constructor(options) { this.options = options; } }
class Plugin { constructor(options) { this.options = options; } }
const api = {
  clientsClaim() {}, cleanupOutdatedCaches() {},
  precacheAndRoute(list) { entries = list; },
  registerRoute(pattern, strategy) { routes.push({ pattern, strategy }); },
  NetworkFirst: Strategy, CacheFirst: Strategy,
  PrecacheFallbackPlugin: Plugin, CacheableResponsePlugin: Plugin, RangeRequestsPlugin: Plugin,
};
const self = { define: true, addEventListener(type, listener) { listeners.set(type, listener); }, skipWaiting() { skips++; } };
const context = { self, URL, Request, Response, Headers, define(_deps, factory) { factory(api); } };
const source = readFileSync("dist/client/sw.js", "utf8");
vm.runInNewContext(source, context);
assert.equal(skips, 0, "install must not call skipWaiting");
listeners.get("message")({ data: { type: "OTHER" } });
assert.equal(skips, 0);
listeners.get("message")({ data: { type: "SKIP_WAITING" } });
assert.equal(skips, 1, "only the explicit family update message skips waiting");
assert(entries.length > 0);
assert(entries.every(({ url }) => !url.startsWith("client/") && !url.startsWith("audio/") && !url.includes("://")));
assert(entries.some(({ url }) => url === "offline.html"));
const navigation = routes[0];
assert.equal(navigation.strategy.options.networkTimeoutSeconds, 4);
assert(!("cacheName" in navigation.strategy.options));
for (const path of ["/~oauth", "/api/private", "/_serverFn/test", "/__l5e/log"]) {
  assert.equal(navigation.pattern({ request: { mode: "navigate" }, url: new URL(path, "https://iqranouka.lovable.app"), sameOrigin: true }), false);
}
assert.equal(navigation.pattern({ request: { mode: "navigate" }, url: new URL("https://elsewhere.example/"), sameOrigin: false }), false);
assert.equal(navigation.pattern({ request: { mode: "navigate" }, url: new URL("https://iqranouka.lovable.app/games/wudu"), sameOrigin: true }), true);
const audio = routes[1];
const audioIndex = JSON.parse(readFileSync("public/audio-index.json", "utf8"));
assert.equal(audio.strategy.options.cacheName, `iqra-audio-${audioIndex.hash}`);
assert(entries.some(({ url }) => url === "audio-index.json"), "the clip index is saved with the app");
const custom = audio.strategy.options.plugins.find((plugin) => plugin.requestWillFetch);
const request = new Request("https://iqranouka.lovable.app/audio/home-salam.mp3", { headers: { Range: "bytes=0-9" } });
assert.equal((await custom.requestWillFetch({ request })).headers.has("Range"), false);
const response = await custom.handlerWillRespond({ request, response: new Response(new Uint8Array(100)) });
assert.equal(response.status, 206);
assert.equal(response.headers.get("Content-Range"), "bytes 0-9/100");
assert.equal((await response.arrayBuffer()).byteLength, 10);
const bytes = entries.reduce((total, { url }) => total + statSync(`dist/client/${url}`).size, 0);
console.log(JSON.stringify({ workerBytes: statSync("dist/client/sw.js").size, precachedFiles: entries.length, precacheBytes: bytes, precacheMiB: +(bytes / 1024 / 1024).toFixed(3) }, null, 2));
console.log("Generated worker checks passed: waiting updates, same-origin exclusions, exact assets, full audio fetch and range response.");