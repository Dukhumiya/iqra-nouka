import { useSyncExternalStore } from "react";

export function isPreviewHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  const suffix = /\.(?:lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host);
  const label = host.split(".")[0] ?? "";
  return /(^|\.)(?:lovableproject(?:-dev)?\.com|beta\.lovable\.dev)$/.test(host) ||
    (suffix && (/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(label) ||
      /^project--.+-dev$/.test(label) || /^live--[0-9a-f-]{36}(?:-thr[_-][a-z0-9]+)?$/.test(label)));
}

export function shouldRegister({ prod, inIframe, hostname, hasSW, disabled = false }: {
  prod: boolean; inIframe: boolean; hostname: string; hasSW: boolean; disabled?: boolean;
}): boolean {
  return prod && !inIframe && hasSW && !disabled && !isPreviewHost(hostname);
}

type State = { updateReady: boolean; ready: boolean };
const initial: State = { updateReady: false, ready: false };
let state = initial;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
function publish(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}
export const useOfflineReady = () => useSyncExternalStore(subscribe, () => state.ready, () => false);
export const useUpdateReady = () => useSyncExternalStore(subscribe, () => state.updateReady, () => false);
let registration: ServiceWorkerRegistration | undefined;
let applying = false;
let started = false;
let warming: Promise<void> | undefined;

function ownedCache(name: string) {
  return name.startsWith("iqra-") || (name.startsWith("workbox-") && name.endsWith(`${window.location.origin}/`));
}

async function removeWorker(clear: boolean) {
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(registrations.filter((item) =>
    [item.active, item.waiting, item.installing].some((worker) => worker && new URL(worker.scriptURL).pathname === "/sw.js"),
  ).map((item) => item.unregister()));
  if (clear && "caches" in window) {
    const names = await caches.keys();
    await Promise.all(names.filter(ownedCache).map((name) => caches.delete(name)));
  }
}

// Save exact-route HTML, never substitute the home HTML for a game during hydration.
async function warmPages(reg: ServiceWorkerRegistration) {
  if (warming) return warming;
  warming = (async () => {
    if (!("caches" in window)) return;
    const cache = await caches.open(`workbox-runtime-${reg.scope}`);
    const save = async (path: string, onlyMissing = false) => {
      if (onlyMissing && await cache.match(path)) return;
      try {
        const response = await fetch(path, { cache: "reload" });
        if (response.status === 200 && response.headers.get("content-type")?.includes("text/html")) {
          await cache.put(path, response);
        }
      } catch { /* One missing HTML page must not block saved games. */ }
    };
    await save(window.location.pathname, true);
    try {
      const response = await fetch("/offline-routes.json", { cache: "no-store" });
      const data: unknown = await response.json();
      if (typeof data !== "object" || data === null || !("pages" in data) || !Array.isArray(data.pages)) return;
      const paths = data.pages.filter((path): path is string => typeof path === "string" && /^\/(?!\/)[^?#]*$/.test(path));
      for (let index = 0; index < paths.length; index += 3) await Promise.all(paths.slice(index, index + 3).map((path) => save(path)));
    } catch { /* Already saved pages remain usable. */ }
  })().finally(() => { warming = undefined; });
  return warming;
}

async function refreshReady() {
  try {
    if (!navigator.serviceWorker.controller || !registration || !("caches" in window)) { publish({ ready: false }); return; }
    const names = await caches.keys();
    const precacheName = names.find((name) => name.startsWith("workbox-precache-") && name.endsWith(registration!.scope));
    const core = precacheName ? await caches.open(precacheName) : undefined;
    const cached = await core?.match("/offline.html", { ignoreSearch: true });
    publish({ ready: !!cached });
  } catch { publish({ ready: false }); }
}

/** Voice clips are saved only by a controlling worker; the code loads after the first idle moment. */
function startVoice() {
  if (!navigator.serviceWorker.controller) return;
  void import("@/lib/audio-save").then((voice) => voice.startVoiceSaving()).catch(() => {});
}

export function applyUpdate() {
  if (!registration?.waiting || window.location.pathname.startsWith("/games/")) return;
  applying = true;
  registration.waiting.postMessage({ type: "SKIP_WAITING" });
}

/** The only registrar. Browser APIs are touched only when RootComponent's effect calls this. */
export function startOffline(): () => void {
  if (started || !("serviceWorker" in navigator)) return () => {};
  started = true;
  let inIframe = true;
  try { inIframe = window.self !== window.top; } catch { /* Fail closed. */ }
  const repair = new URL(window.location.href).searchParams.get("sw") === "off";
  let disabled = repair;
  try {
    // The return to / must not immediately reinstall what the repair switch removed.
    if (repair) sessionStorage.setItem("iqra-sw-off", "1");
    disabled ||= sessionStorage.getItem("iqra-sw-off") === "1";
  } catch { /* The URL switch still works if temporary storage is unavailable. */ }
  if (!shouldRegister({ prod: import.meta.env.PROD, inIframe, hostname: window.location.hostname, hasSW: true, disabled })) {
    void removeWorker(disabled).then(() => { if (repair) window.location.replace("/"); }).catch(() => {});
    started = false;
    return () => {};
  }
  let disposed = false;
  let lastUpdate = Date.now();
  let idle: number | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const changed = () => {
    if (applying && !window.location.pathname.startsWith("/games/")) { applying = false; window.location.reload(); return; }
    void refreshReady();
    if (registration) void warmPages(registration);
    startVoice();
  };
  const visible = () => {
    if (document.visibilityState === "visible" && Date.now() - lastUpdate >= 30 * 60 * 1000) {
      lastUpdate = Date.now();
      void registration?.update().catch(() => {});
    }
  };
  const register = async () => {
    if (disposed) return;
    try {
      const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
      if (disposed) return;
      registration = reg;
      publish({ updateReady: !!reg.waiting && !!navigator.serviceWorker.controller });
      reg.addEventListener("updatefound", () => {
        const worker = reg.installing;
        worker?.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) publish({ updateReady: true });
          if (worker.state === "activated") changed();
        });
      });
      startVoice();
      // First page predates control: populate its exact HTML, then all game routes.
      if (reg.active) { await warmPages(reg); await refreshReady(); }
    } catch { publish({ ready: false }); }
  };
  const schedule = () => {
    if ("requestIdleCallback" in window) idle = window.requestIdleCallback(() => { void register(); });
    else timer = setTimeout(() => { void register(); }, 0);
  };
  navigator.serviceWorker.addEventListener("controllerchange", changed);
  document.addEventListener("visibilitychange", visible);
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
  return () => {
    disposed = true;
    started = false;
    window.removeEventListener("load", schedule);
    document.removeEventListener("visibilitychange", visible);
    navigator.serviceWorker.removeEventListener("controllerchange", changed);
    if (idle !== undefined) window.cancelIdleCallback(idle);
    if (timer !== undefined) clearTimeout(timer);
  };
}