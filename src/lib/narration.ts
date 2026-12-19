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

export function playNarration(id: string): void {
  stopNarration();
  const audio = new Audio(`/audio/${id}.mp3`);
  current = audio;
  notify(id);
  const done = () => {
    if (current === audio) {
      current = null;
      notify(null);
    }
  };
  audio.addEventListener("ended", done);
  audio.addEventListener("error", done);
  void audio.play().catch(done);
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
