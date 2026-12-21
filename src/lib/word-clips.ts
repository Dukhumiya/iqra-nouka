// One voice clip per answer word, shared by every game: tapping an option lets a child who
// cannot read yet hear it. Pure except for speakWord, which only plays as the result of a tap.
import { cleanLine } from "@/lib/narration-lines";
import { playNarration, playSequence } from "@/lib/narration";
import { ARABIC_FOR_WORD, arabicClipId, isArabicOnly } from "@/lib/arabic-clips";

const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

/**
 * Qur'an wording and full duas written in Bangla letters: never spoken by the Bangla narrator.
 * Where the app has their Arabic (ARABIC_FOR_WORD), the Arabic voice says them.
 */
// Written exactly as cleanLine leaves them (kept so by test).
export const NO_AI_VOICE: ReadonlySet<string> = new Set([
  "কুল হুওয়াল্লাহু আহাদ।",
  "আল্লাহুস সামাদ।",
  "লাম ইয়ালিদ ওয়া লাম ইউলাদ।",
  "ওয়া লাম ইয়াকুল্লাহূ কুফুওয়ান আহাদ।",
  "ইন্না আ'তাইনাকাল কাওসার।",
  "ফাসাল্লি লিরাব্বিকা ওয়ানহার।",
  "ইন্না শানিআকা হুওয়াল আবতার।",
  "সুবহানা রাব্বিয়াল আ'লা",
  "সুবহানা রাব্বিয়াল আযীম",
  "লা হাওলা ওয়ালা কুওয়াতা ইল্লা বিল্লাহ",
  // The adhan's phrases and the kalima.
  "আশহাদু আল লা ইলাহা ইল্লাল্লাহ",
  "আশহাদু আন্না মুহাম্মাদার রাসুলুল্লাহ",
  "হাইয়া আলাস সালাহ",
  "হাইয়া আলাল ফালাহ",
  "লা ইলাহা ইল্লাল্লাহ",
]);

/** The same word in any game is the same clip: "word-" and a 32-bit FNV-1a hash of the cleaned text. */
export function wordClipId(text: string): string {
  const clean = cleanLine(text);
  let hash = 2166136261;
  for (let i = 0; i < clean.length; i++)
    hash = Math.imul(hash ^ clean.charCodeAt(i), 16777619) >>> 0;
  return `word-${hash.toString(16).padStart(8, "0")}`;
}

/** True when the Bangla narrator may say it: no Arabic script, no protected wording. */
export function canVoiceWord(text: string): boolean {
  return !ARABIC.test(text) && !NO_AI_VOICE.has(cleanLine(text));
}

/** The clip a text plays when tapped: the narrator's word, the Arabic voice, or nothing. */
export function wordSoundId(text: string): string | null {
  if (isArabicOnly(text)) return arabicClipId(text);
  if (canVoiceWord(text)) return wordClipId(text);
  const arabic = ARABIC_FOR_WORD[cleanLine(text)];
  return arabic ? arabicClipId(arabic) : null;
}

/** A card with Arabic writing says the Arabic first, then its Bangla name. */
export function optionSoundIds(option: { label: string; glyph?: string }): string[] {
  const ids: string[] = [];
  if (option.glyph && isArabicOnly(option.glyph)) ids.push(arabicClipId(option.glyph));
  const label = wordSoundId(option.label);
  if (label && !ids.includes(label)) ids.push(label);
  return ids;
}

/** Says a card (see optionSoundIds), then calls `then`; a silent card calls `then` right away. */
export function speakOption(option: { label: string; glyph?: string }, then?: () => void): void {
  const ids = optionSoundIds(option);
  const only = ids[0];
  if (ids.length > 1) playSequence(ids, () => then?.());
  else if (only) playNarration(only, then);
  else then?.();
}

// How the voice says what the screen writes with digits and signs. A letter the voice cannot
// name from its shape alone is said by its name (the names in src/games/bangla-consonants.ts).
const NUMBERS: Record<string, string> = {
  "১০": "দশ",
  "১২": "বারো",
  "১৩": "তেরো",
  "১৪": "চৌদ্দ",
  "১৫": "পনেরো",
  "১৬": "ষোলো",
  "১৭": "সতেরো",
  "১৮": "আঠারো",
  "২০": "বিশ",
  "২৫": "পঁচিশ",
  "৩০": "ত্রিশ",
  "৩১": "একত্রিশ",
  "৩৫": "পঁয়ত্রিশ",
  "৪০": "চল্লিশ",
  "৫০": "পঞ্চাশ",
  "৯০": "নব্বই",
  "১০০": "একশো",
};
export const SPOKEN_AS: Readonly<Record<string, string>> = {
  ঙ: "উঙ",
  ঞ: "ইঞ",
  ণ: "মূর্ধন্য ণ",
  ন: "দন্ত্য ন",
  য: "অন্তঃস্থ য",
  শ: "তালব্য শ",
  ষ: "মূর্ধন্য ষ",
  স: "দন্ত্য স",
  ড়: "ড-য়ে শূন্য ড়",
  ঢ়: "ঢ-য়ে শূন্য ঢ়",
  য়: "অন্তঃস্থ য়",
  ৎ: "খণ্ড ত",
  "ং": "অনুস্বার",
  "ঃ": "বিসর্গ",
  "ঁ": "চন্দ্রবিন্দু",
};

/** The words the narrator records for an option: no digits, no signs. */
export function spokenWord(text: string): string {
  const named = SPOKEN_AS[text.trim()];
  if (named) return named;
  return cleanLine(
    text
      .replace(/[০-৯]{2,}/g, (n) => NUMBERS[n] ?? n)
      .replace(/৳\s*(\S+)/g, "$1 টাকা")
      .replace(/\s*—\s*/g, ", ")
      .replace(/(?<![০-৯])\s*:\s*/g, ", "),
  );
}

/** Says an option's word, then calls `then`; an option with no sound calls `then` right away. */
export function speakWord(text: string, then?: () => void): void {
  const id = wordSoundId(text);
  if (id) playNarration(id, then);
  else then?.();
}
