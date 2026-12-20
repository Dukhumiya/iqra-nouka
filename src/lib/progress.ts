// Progress and scores are kept on the device only (no database in this phase).

const STORAGE_KEY = "iqra-progress-v1";
/** The key used before the app was renamed; its data is moved to STORAGE_KEY once. */
const LEGACY_STORAGE_KEY = "noor-progress-v1";

export type GameRecord = {
  bestStars: number;
  bestScore: number;
  plays: number;
  /** The day this game was last finished; missing for lessons finished before it was recorded. */
  lastDay?: string;
};

export type Progress = {
  day: string;
  /** Kept for data saved earlier; nothing limits play by it. */
  lessonsToday: number;
  games: Record<string, GameRecord>;
};

export function emptyProgress(): Progress {
  return { day: "", lessonsToday: 0, games: {} };
}

/** Local calendar day, e.g. "2026-12-19". */
export function dayKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

function lessonsDoneToday(progress: Progress, today: string): number {
  return progress.day === today ? progress.lessonsToday : 0;
}

/** Every finished lesson earns at least one star, so no child leaves discouraged. */
export function starsFor(score: number, maxScore: number): 1 | 2 | 3 {
  if (maxScore <= 0) return 1;
  const ratio = score / maxScore;
  if (ratio >= 0.85) return 3;
  if (ratio >= 0.5) return 2;
  return 1;
}

export function recordLesson(
  progress: Progress,
  gameId: string,
  score: number,
  stars: number,
  today: string,
): Progress {
  const previous = progress.games[gameId];
  return {
    day: today,
    lessonsToday: lessonsDoneToday(progress, today) + 1,
    games: {
      ...progress.games,
      [gameId]: {
        bestStars: Math.max(previous?.bestStars ?? 0, stars),
        bestScore: Math.max(previous?.bestScore ?? 0, score),
        plays: (previous?.plays ?? 0) + 1,
        lastDay: today,
      },
    },
  };
}

export function loadProgress(): Progress {
  try {
    let raw = window.localStorage.getItem(STORAGE_KEY);
    const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw && legacy) {
      window.localStorage.setItem(STORAGE_KEY, legacy);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      raw = legacy;
    }
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as Partial<Progress>;
    return {
      day: typeof parsed.day === "string" ? parsed.day : "",
      lessonsToday: typeof parsed.lessonsToday === "number" ? parsed.lessonsToday : 0,
      games: parsed.games && typeof parsed.games === "object" ? parsed.games : {},
    };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress: Progress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage can be unavailable (private mode); the lesson still works.
  }
}

/** Removes the saved stars and scores from this device, under the old key too. */
export function clearProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Nothing was saved if storage is unavailable.
  }
}
