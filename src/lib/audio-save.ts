// Keeps voice clips on the phone for offline play. The generated service worker stores a clip
// whenever it is fetched (vite.config.ts), so saving a pack is fetching its missing clips gently.
// Quietly: only on a connection without data saver. In bulk: only from the parent page.
import { useSyncExternalStore } from "react";
import type { GameMeta } from "@/games/types";
import { toBn } from "@/lib/bangla";
import { ALL_CLIPS, CORE_CLIPS, clipsForGame } from "@/lib/audio-packs";
import { readSettings, updateSettings } from "@/lib/settings";

export type AudioIndex = {
  hash: string;
  totalBytes: number;
  clips: Record<string, number>;
  sums: Record<string, string>;
};
export type VoiceJob = {
  label: string;
  done: number;
  total: number;
  failed: number;
  running: boolean;
};
type State = {
  index: AudioIndex | null;
  /** Clip ids in the phone's voice cache. */
  saved: ReadonlySet<string>;
  job: VoiceJob | null;
  /** A service worker controls this page, so clips can be kept. */
  available: boolean;
};

const PREFIX = "iqra-audio-";
const META = "/audio-index-saved.json";
const urlOf = (id: string) => `/audio/${id}.mp3`;

let state: State = { index: null, saved: new Set(), job: null, available: false };
const saved = new Set<string>();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
function publish(patch: Partial<State> = {}) {
  state = { ...state, ...patch, saved };
  listeners.forEach((listener) => listener());
}
const initial = state;
export const useVoice = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => initial,
  );

/** "প্রায় ১৩০ MB" needs only the number: one decimal under 10 MB, whole numbers above. */
export function formatMB(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return `${toBn(mb < 10 ? Math.round(mb * 10) / 10 : Math.round(mb))} MB`;
}

export function bytesOf(ids: readonly string[], index: AudioIndex | null): number {
  return ids.reduce((sum, id) => sum + (index?.clips[id] ?? 0), 0);
}

export type Connection = {
  onLine: boolean;
  controlled: boolean;
  saveData?: boolean | undefined;
  effectiveType?: string | undefined;
};
/** Quiet saving never runs offline, without the worker, with data saver on, or on a 2G connection. */
export function quietAllowed(connection: Connection): boolean {
  return (
    connection.onLine &&
    connection.controlled &&
    connection.saveData !== true &&
    connection.effectiveType !== "slow-2g" &&
    connection.effectiveType !== "2g"
  );
}

function controlled(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof window !== "undefined" &&
    "caches" in window &&
    !!navigator.serviceWorker?.controller
  );
}
function quietNow(): boolean {
  if (!controlled()) return false;
  const info = (
    navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
  ).connection;
  return quietAllowed({
    onLine: navigator.onLine,
    controlled: true,
    saveData: info?.saveData,
    effectiveType: info?.effectiveType,
  });
}

function isIndex(data: unknown): data is AudioIndex {
  return (
    typeof data === "object" &&
    data !== null &&
    "hash" in data &&
    typeof data.hash === "string" &&
    /^[0-9a-f]{10}$/.test(data.hash) &&
    "clips" in data &&
    typeof data.clips === "object" &&
    data.clips !== null &&
    "sums" in data &&
    typeof data.sums === "object" &&
    data.sums !== null
  );
}

let indexing: Promise<AudioIndex | null> | undefined;
// Through the worker this is the index saved with the running version, so the cache name matches it.
function loadIndex(fresh = false): Promise<AudioIndex | null> {
  if (fresh) indexing = undefined;
  indexing ??= (async () => {
    try {
      const data: unknown = await (await fetch("/audio-index.json")).json();
      if (!isIndex(data)) throw new Error("index");
      publish({ index: data });
      return data;
    } catch {
      indexing = undefined;
      return null;
    }
  })();
  return indexing;
}

const idOf = (request: Request) => /^\/audio\/(.+)\.mp3$/.exec(new URL(request.url).pathname)?.[1];

/** Older voice caches go only when the clips changed; clips that did not change are carried over. */
async function carryOver(index: AudioIndex, cache: Cache) {
  for (const name of (await caches.keys()).filter(
    (item) => item.startsWith(PREFIX) && item !== PREFIX + index.hash,
  )) {
    try {
      const old = await caches.open(name);
      const meta: unknown = await (await old.match(META))?.json();
      const sums = isIndex(meta) ? meta.sums : {};
      for (const request of await old.keys()) {
        const id = idOf(request);
        if (!id || !sums[id] || sums[id] !== index.sums[id] || (await cache.match(request)))
          continue;
        const response = await old.match(request);
        if (response) await cache.put(request, response);
      }
    } catch {
      /* A clip that could not be carried over is fetched again when needed. */
    }
    await caches.delete(name);
  }
  if (!(await cache.match(META)))
    await cache.put(
      META,
      new Response(JSON.stringify(index), { headers: { "Content-Type": "application/json" } }),
    );
}

/** Reads what is on the phone; safe to call anywhere in the browser. */
export async function refreshVoice(fresh = false): Promise<void> {
  const index = await loadIndex(fresh);
  const available = controlled();
  saved.clear();
  if (index && available) {
    try {
      const cache = await caches.open(PREFIX + index.hash);
      await carryOver(index, cache);
      for (const request of await cache.keys()) {
        const id = idOf(request);
        if (id) saved.add(id);
      }
    } catch {
      /* Storage can be unavailable; nothing is shown as saved. */
    }
  }
  publish({ available });
}

async function fetchClip(id: string, index: AudioIndex): Promise<boolean> {
  try {
    const response = await fetch(urlOf(id));
    if (response.status !== 200) return false;
    const bytes = await response.arrayBuffer();
    // The worker normally stores it; this makes sure the clip really is on the phone.
    const cache = await caches.open(PREFIX + index.hash);
    if (!(await cache.match(urlOf(id)))) {
      await cache.put(
        urlOf(id),
        new Response(bytes, {
          headers: { "Content-Type": "audio/mpeg", "Content-Length": String(bytes.byteLength) },
        }),
      );
    }
    saved.add(id);
    return true;
  } catch {
    return false;
  }
}

// Quiet lane: no progress shown, stops by itself when the connection no longer allows it.
const queue: string[] = [];
let quietRunning = false;
function quietSave(ids: readonly string[], first = false) {
  if (!quietNow()) return;
  const fresh = ids.filter((id) => !saved.has(id) && !queue.includes(id));
  if (first) queue.unshift(...fresh);
  else queue.push(...fresh);
  if (quietRunning || queue.length === 0) return;
  quietRunning = true;
  void (async () => {
    const index = await loadIndex();
    const worker = async () => {
      while (index && queue.length > 0 && quietNow()) {
        const id = queue.shift();
        if (id && !saved.has(id) && (await fetchClip(id, index))) publish();
      }
    };
    await Promise.all([worker(), worker()]);
    queue.length = 0;
    quietRunning = false;
  })();
}

let starting: Promise<void> | undefined;
/** After the first idle moment: the shared clips, and everything again if the parent chose so. */
export function startVoiceSaving(): Promise<void> {
  starting ??= refreshVoice(true)
    .then(() => {
      quietSave(CORE_CLIPS);
      if (readSettings().offlineAllAudio) quietSave(ALL_CLIPS);
    })
    .finally(() => {
      starting = undefined;
    });
  return starting;
}

/** When a game opens: its own voice, first lesson first. */
export function saveGameQuietly(game: GameMeta): void {
  if (!quietNow()) return;
  void (async () => {
    if (state.index === null || !state.available) await refreshVoice();
    quietSave(clipsForGame(game), true);
  })();
}

/** True when the phone has room for this many more bytes (or cannot tell). */
export async function hasRoomFor(bytes: number): Promise<boolean> {
  try {
    const estimate = await navigator.storage?.estimate?.();
    if (estimate?.quota === undefined || estimate.usage === undefined) return true;
    return estimate.quota - estimate.usage >= bytes;
  } catch {
    return true;
  }
}

export async function usedBytes(): Promise<number | null> {
  try {
    return (await navigator.storage?.estimate?.())?.usage ?? null;
  } catch {
    return null;
  }
}

let stop = false;
export type SaveResult = "done" | "no-room" | "unavailable" | "busy";
/** Started only by a parent's tap: saves the missing clips two at a time and reports progress. */
export async function saveVoice(ids: readonly string[], label: string): Promise<SaveResult> {
  if (state.job?.running) return "busy";
  await refreshVoice();
  const index = state.index;
  if (!index || !state.available) return "unavailable";
  const missing = ids.filter((id) => !saved.has(id));
  if (!(await hasRoomFor(bytesOf(missing, index)))) return "no-room";
  let job: VoiceJob = { label, done: 0, total: missing.length, failed: 0, running: true };
  publish({ job });
  stop = false;
  let next = 0;
  const worker = async () => {
    while (!stop && next < missing.length) {
      const id = missing[next++];
      if (!id) break;
      const ok = await fetchClip(id, index);
      job = { ...job, done: job.done + 1, failed: job.failed + (ok ? 0 : 1) };
      publish({ job });
      // Without internet every clip would fail one by one: stop calmly instead.
      if (!ok && !navigator.onLine) stop = true;
    }
  };
  await Promise.all([worker(), worker()]);
  publish({ job: { ...job, running: false } });
  return "done";
}

/** Stops after the clips in flight. */
export function stopSaving(): void {
  stop = true;
}

/** Removes only the saved voice; the app's pages stay on the phone. */
export async function deleteVoice(): Promise<void> {
  stop = true;
  queue.length = 0;
  updateSettings({ offlineAllAudio: false });
  try {
    const names = await caches.keys();
    await Promise.all(
      names.filter((name) => name.startsWith(PREFIX)).map((name) => caches.delete(name)),
    );
  } catch {
    /* Nothing was saved if storage is unavailable. */
  }
  saved.clear();
  publish({ job: null });
}
