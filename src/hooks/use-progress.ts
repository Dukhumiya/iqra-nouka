import { useCallback, useEffect, useState } from "react";
import { clearDeviceData } from "@/lib/device-data";
import {
  dayKey,
  emptyProgress,
  loadProgress,
  recordLesson,
  saveProgress,
  type Progress,
} from "@/lib/progress";

// Every place that shows progress (the top bar, the page) hears about a change at once.
const listeners = new Set<(progress: Progress) => void>();
function broadcast(progress: Progress): void {
  for (const listener of listeners) listener(progress);
}

/** Device-stored progress. `ready` turns true once the browser storage was read. */
export function useProgress() {
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [today, setToday] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setProgress(loadProgress());
    setToday(dayKey(new Date()));
    setReady(true);
    listeners.add(setProgress);
    return () => {
      listeners.delete(setProgress);
    };
  }, []);

  const finishLesson = useCallback((gameId: string, score: number, stars: number) => {
    const now = dayKey(new Date());
    const next = recordLesson(loadProgress(), gameId, score, stars, now);
    saveProgress(next);
    setToday(now);
    broadcast(next);
  }, []);

  /** Removes the stars and choices saved on this device. */
  const clearAll = useCallback(() => {
    clearDeviceData();
    broadcast(emptyProgress());
  }, []);

  return { progress, today, ready, finishLesson, clearAll };
}
