import { useEffect, useState } from "react";

// Bangla narration clips live in /public/audio/<id>.mp3. Voice only, no instruments.
// A clip plays only as the direct result of a tap; nothing plays on its own.

let current: HTMLAudioElement | null = null;
let currentId: string | null = null;
const listeners = new Set<(id: string | null) => void>();

function notify(id: string | null) {
  currentId = id;
  for (const listener of listeners) listener(id);
}

export function stopNarration(): void {
  if (current) {
    current.pause();
    current = null;
  }
  notify(null);
}

/** `onEnded` runs only when this clip plays to its end (or cannot load), never when it is stopped. */
export function playNarration(id: string, onEnded?: () => void): void {
  stopNarration();
  const audio = new Audio(`/audio/${id}.mp3`);
  current = audio;
  notify(id);
  const done = () => {
    if (current === audio) {
      current = null;
      notify(null);
      onEnded?.();
    }
  };
  audio.addEventListener("ended", done);
  audio.addEventListener("error", done);
  void audio.play().catch(done);
}

/** Plays clips one after another as one story; started by a single tap. */
export function playSequence(ids: string[], onDone: () => void, onPart?: (index: number) => void): void {
  const step = (index: number) => {
    const id = ids[index];
    if (id === undefined) {
      onDone();
      return;
    }
    onPart?.(index);
    playNarration(id, () => step(index + 1));
  };
  step(0);
}

export function useNarration() {
  const [playingId, setPlayingId] = useState<string | null>(currentId);
  useEffect(() => {
    listeners.add(setPlayingId);
    return () => {
      listeners.delete(setPlayingId);
    };
  }, []);
  return { playingId, play: playNarration, stop: stopNarration };
}
