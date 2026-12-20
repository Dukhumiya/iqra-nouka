// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";
import { readFileSync } from "node:fs";
import { audioRangeResponse } from "./src/lib/offline-range";

// The voice cache is named after the clips it holds (scripts/audio-index.ts writes the index).
const AUDIO_HASH = (JSON.parse(readFileSync("public/audio-index.json", "utf8")) as { hash: string }).hash;

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    plugins: [VitePWA({
      strategies: "generateSW",
      outDir: "dist/client",
      filename: "sw.js",
      injectRegister: null,
      registerType: "autoUpdate",
      manifest: false,
      devOptions: { enabled: false },
      integration: {
        // The plugin sets this to true for autoUpdate even if workbox says false.
        // Its documented pre-generation hook restores the owner's no-mid-game rule.
        beforeBuildServiceWorker(options) { options.workbox.skipWaiting = false; },
      },
      workbox: {
        // autoUpdate normally enables skipWaiting: explicitly keep family-controlled updates.
        skipWaiting: false,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        navigateFallback: null,
        globPatterns: ["**/*.{js,css,woff2,webp}", "icons/*.png", "favicon.{ico,png}", "manifest.webmanifest", "offline.html", "audio-index.json"],
        globIgnores: ["audio/**", "og-image.png"],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: ({ request, url, sameOrigin }) => sameOrigin && request.mode === "navigate" &&
              !/^\/(?:~oauth|_serverFn|api|__l5e)(?:\/|$)/.test(url.pathname),
            handler: "NetworkFirst",
            options: {
              networkTimeoutSeconds: 4,
              precacheFallback: { fallbackURL: "/offline.html" },
              plugins: [{
                cacheKeyWillBeUsed: async ({ request }) => new URL(request.url).origin + new URL(request.url).pathname,
                cacheWillUpdate: async ({ response }) => response.status === 200 &&
                  response.headers.get("content-type")?.includes("text/html") ? response : null,
              }],
            },
          },
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && /^\/audio\/.+\.mp3$/.test(url.pathname),
            handler: "CacheFirst",
            options: {
              cacheName: `iqra-audio-${AUDIO_HASH}`,
              cacheableResponse: { statuses: [200] },
              rangeRequests: true,
              plugins: [{
                requestWillFetch: async ({ request }) => new Request(request.url, { credentials: "same-origin" }),
                handlerDidError: async () => new Response("", { status: 504 }),
                handlerWillRespond: audioRangeResponse,
              }],
            },
          },
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && /^\/assets\/.+[-.][a-zA-Z0-9_-]{8,}\.(?:js|css|webp|png|svg)$/.test(url.pathname),
            handler: "CacheFirst",
            options: { cacheName: "iqra-assets-v1", cacheableResponse: { statuses: [200] } },
          },
        ],
      },
    })],
  },
});
