import { useCallback, useEffect, useState } from "react";
import {
  dayKey,
  emptyProgress,
  loadProgress,
  recordLesson,
  saveProgress,
  type Progress,
} from "@/lib/progress";

/** Device-stored progress. `ready` turns true once the browser storage was read. */
export function useProgress() {
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [today, setToday] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setProgress(loadProgress());
    setToday(dayKey(new Date()));
    setReady(true);
  }, []);

  const finishLesson = useCallback((gameId: string, score: number, stars: number) => {
    const now = dayKey(new Date());
    const next = recordLesson(loadProgress(), gameId, score, stars, now);
    saveProgress(next);
    setProgress(next);
    setToday(now);
  }, []);

  return { progress, today, ready, finishLesson };
}
