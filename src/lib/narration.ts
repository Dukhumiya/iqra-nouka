import { useEffect, useState } from "react";
import { soundOn } from "@/lib/settings";

// Bangla narration clips live in /public/audio/<id>.mp3. Voice only, no instruments.
// A clip plays only as the direct result of a tap; nothing plays on its own.

let current: HTMLAudioElement | null = null;
let currentId: string | null = null;
const listeners = new Set<(id: string | null) => void>();

function notify(id: string | null) {
  currentId = id;
  for (const listener of listeners) listener(id);
}

// Noor's light follows the loudness of the voice. Measured on the device; a clip is only wired
// to the meter when the meter is already running, so a clip is never silenced by it.
let context: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let samples: Uint8Array<ArrayBuffer> | null = null;
let metered: HTMLAudioElement | null = null;

function meter(audio: HTMLAudioElement): void {
  try {
    if (typeof window === "undefined" || !("AudioContext" in window)) return;
    if (!context) {
      context = new AudioContext();
      analyser = context.createAnalyser();
      analyser.fftSize = 256;
      analyser.connect(context.destination);
      samples = new Uint8Array(analyser.fftSize);
    }
    if (context.state !== "running") {
      void context.resume();
      return;
    }
    if (analyser) {
      context.createMediaElementSource(audio).connect(analyser);
      metered = audio;
    }
  } catch {
    // No meter on this device: Noor's light pulses gently instead.
  }
}

/** How loud the voice is right now, 0 to 1; `null` when it cannot be measured. */
export function voiceLevel(): number | null {
  if (!analyser || !samples || !current || metered !== current) return null;
  analyser.getByteTimeDomainData(samples);
  let sum = 0;
  for (const sample of samples) sum += ((sample - 128) / 128) ** 2;
  return Math.min(1, Math.sqrt(sum / samples.length) * 5);
}

/** The Bangla narrator is speaking (a qari's recitation is not Noor's voice). */
export function isNarratorClip(id: string | null): boolean {
  return id !== null && !id.startsWith("qari/");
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
  // Sound switched off by the family: nothing plays, and nothing is reported as heard.
  if (!soundOn()) return;
  const audio = new Audio(`/audio/${id}.mp3`);
  current = audio;
  meter(audio);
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
