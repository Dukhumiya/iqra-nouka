// Every Arabic writing in the app is said by one Arabic voice, chosen by the owner
// (scripts/generate-male-narration.py --arabic). One clip per writing, shared by every game.
// Pure: no imports, so the narration and word-clip modules can both use it.

const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const BANGLA = /[\u0980-\u09FF]/;

/** Arabic script with no Bangla beside it: a letter, a word, an ayah, an Arabic-Indic number. */
export function isArabicOnly(text: string): boolean {
  return ARABIC.test(text) && !BANGLA.test(text);
}

/** What the Arabic voice is given: joining strokes removed, a dash read as a pause. */
export function spokenArabic(text: string): string {
  const clean = text
    .replace(/\u0640/g, "")
    .replace(/\s*[–—]\s*/g, "، ")
    .replace(/\s+/g, " ")
    .trim();
  // A lone hamza has no sound of its own, so the voice says its name.
  return clean === "ء" ? "هَمْزَة" : clean;
}

/** The same Arabic anywhere is the same clip: "ar-" and a 32-bit FNV-1a hash of what is spoken. */
export function arabicClipId(text: string): string {
  const spoken = spokenArabic(text);
  let hash = 2166136261;
  for (let i = 0; i < spoken.length; i++)
    hash = Math.imul(hash ^ spoken.charCodeAt(i), 16777619) >>> 0;
  return `ar-${hash.toString(16).padStart(8, "0")}`;
}

/**
 * Qur'an and dua wording written in Bangla letters on an answer card, and the Arabic it stands
 * for (each copied from the game data, kept so by test). The Arabic voice says it, never the
 * Bangla narrator. Keys are written exactly as cleanLine leaves them.
 */
export const ARABIC_FOR_WORD: Readonly<Record<string, string>> = {
  "কুল হুওয়াল্লাহু আহাদ।": "قُلْ هُوَ اللَّهُ أَحَدٌ",
  "আল্লাহুস সামাদ।": "اللَّهُ الصَّمَدُ",
  "লাম ইয়ালিদ ওয়া লাম ইউলাদ।": "لَمْ يَلِدْ وَلَمْ يُولَدْ",
  "ওয়া লাম ইয়াকুল্লাহূ কুফুওয়ান আহাদ।": "وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ",
  "ইন্না আ'তাইনাকাল কাওসার।": "إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ",
  "ফাসাল্লি লিরাব্বিকা ওয়ানহার।": "فَصَلِّ لِرَبِّكَ وَانْحَرْ",
  "ইন্না শানিআকা হুওয়াল আবতার।": "إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ",
  "লা হাওলা ওয়ালা কুওয়াতা ইল্লা বিল্লাহ": "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ",
  "আশহাদু আল লা ইলাহা ইল্লাল্লাহ": "أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ",
  "আশহাদু আন্না মুহাম্মাদার রাসুলুল্লাহ": "أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللّٰهِ",
  "হাইয়া আলাস সালাহ": "حَيَّ عَلَى الصَّلَاةِ",
  "হাইয়া আলাল ফালাহ": "حَيَّ عَلَى الْفَلَاحِ",
  "লা ইলাহা ইল্লাল্লাহ": "لَا إِلٰهَ إِلَّا اللّٰهُ",
};

/** Every Arabic writing in a piece of game data: citations, big card writing, labels, options. */
export function arabicTexts(value: unknown, out = new Set<string>()): Set<string> {
  if (typeof value === "string") {
    if (isArabicOnly(value)) out.add(value);
  } else if (Array.isArray(value)) {
    for (const item of value) arabicTexts(item, out);
  } else if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value))
      if (key === "arabic" || key === "glyph" || key === "label" || key === "options")
        arabicTexts(item, out);
      else if (typeof item === "object") arabicTexts(item, out);
  }
  return out;
}

/** The Arabic clips of a piece of game data: clip id and the Arabic the voice is given. */
export function arabicLines(value: unknown): [id: string, text: string][] {
  const lines = new Map<string, string>();
  for (const text of arabicTexts(value)) lines.set(arabicClipId(text), spokenArabic(text));
  return [...lines];
}
