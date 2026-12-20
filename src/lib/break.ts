// A gentle break reminder instead of a lock: minutes are counted only while the app is on screen,
// only for this visit, and nothing is saved.

/** The times a parent may choose, in minutes; 0 turns the reminder off. */
export const BREAK_OPTIONS = [20, 30, 45, 0] as const;
export type BreakMinutes = (typeof BREAK_OPTIONS)[number];
export const DEFAULT_BREAK_MINUTES: BreakMinutes = 30;

/** A pause longer than this between two ticks (a sleeping phone) is not counted as play. */
const LONGEST_TICK = 60_000;

let activeMs = 0;
let last: number | null = null;

function visible(): boolean {
  return typeof document !== "undefined" && document.visibilityState === "visible";
}

function tick(): void {
  const now = Date.now();
  if (last !== null && visible()) activeMs += Math.min(now - last, LONGEST_TICK);
  last = visible() ? now : null;
}

export function isBreakDue(playedMs: number, minutes: number): boolean {
  return minutes > 0 && playedMs >= minutes * 60_000;
}

/** Minutes played with the app on screen since it was opened or since the last reminder. */
export function activeMinutes(): number {
  tick();
  return activeMs / 60_000;
}

export function breakDue(minutes: number): boolean {
  tick();
  return isBreakDue(activeMs, minutes);
}

export function restartBreakClock(): void {
  activeMs = 0;
  last = visible() ? Date.now() : null;
}

/** Starts counting; returns the function that stops it. */
export function startBreakClock(): () => void {
  tick();
  const timer = window.setInterval(tick, 10_000);
  document.addEventListener("visibilitychange", tick);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", tick);
  };
}
