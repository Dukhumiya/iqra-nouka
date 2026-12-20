import { useEffect, useState } from "react";
import { BREAK_OPTIONS, DEFAULT_BREAK_MINUTES, type BreakMinutes } from "@/lib/break";

// A family's choices are kept on the device only, like the scores.
const STORAGE_KEY = "iqra-settings-v1";

export type Settings = {
  /** Off: no clip plays at all. */
  sound: boolean;
  /** On: all movement stops, as with the device's own "reduce motion" setting. */
  calm: boolean;
  /** After this many minutes of play the app kindly suggests a break; 0 is off. */
  breakMinutes: BreakMinutes;
  /** The parent chose to keep every game's voice on this phone; new clips are then saved quietly. */
  offlineAllAudio: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  sound: true,
  calm: false,
  breakMinutes: DEFAULT_BREAK_MINUTES,
  offlineAllAudio: false,
};

let state: Settings = DEFAULT_SETTINGS;
let loaded = false;
const listeners = new Set<(settings: Settings) => void>();

function apply(settings: Settings): void {
  if (typeof document !== "undefined")
    document.documentElement.classList.toggle("calm-motion", settings.calm);
}

export function readSettings(): Settings {
  if (loaded || typeof window === "undefined") return state;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Settings>;
      state = {
        sound: typeof parsed.sound === "boolean" ? parsed.sound : DEFAULT_SETTINGS.sound,
        calm: typeof parsed.calm === "boolean" ? parsed.calm : DEFAULT_SETTINGS.calm,
        breakMinutes:
          BREAK_OPTIONS.find((option) => option === parsed.breakMinutes) ??
          DEFAULT_SETTINGS.breakMinutes,
        offlineAllAudio: parsed.offlineAllAudio === true,
      };
    }
  } catch {
    // Storage can be unavailable (private mode); the defaults apply.
  }
  apply(state);
  return state;
}

export function updateSettings(patch: Partial<Settings>): Settings {
  state = { ...readSettings(), ...patch };
  loaded = true;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // The choice still holds until the page is closed.
  }
  apply(state);
  for (const listener of listeners) listener(state);
  return state;
}

/** Forgets the family's choices on this device and goes back to the defaults. */
export function resetSettings(): Settings {
  state = DEFAULT_SETTINGS;
  loaded = true;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing was saved if storage is unavailable.
  }
  apply(state);
  for (const listener of listeners) listener(state);
  return state;
}

export function soundOn(): boolean {
  return readSettings().sound;
}

/** True when movement should stay still: the parent's switch or the device's own setting. */
export function prefersCalm(): boolean {
  if (typeof window === "undefined") return false;
  return readSettings().calm || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Starts from the defaults so the server and the first browser render agree, then reads the device. */
export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  useEffect(() => {
    setSettings(readSettings());
    listeners.add(setSettings);
    return () => {
      listeners.delete(setSettings);
    };
  }, []);
  return { settings, update: updateSettings };
}
