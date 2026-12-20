import type { GameContent, GameMeta } from "./types";
import { wuduContent } from "./wudu";
import { namazLessons } from "./namaz";
import { foodLessons } from "./food";
import { prophetsLessons } from "./prophets";
import { lettersLessons } from "./letters";
import { surahLessons } from "./surah";
import { adabLessons } from "./adab";
import { duaLessons } from "./dua";
import { qiblaLessons } from "./qibla";
import { sadaqahLessons } from "./sadaqah";
import { harakatLessons } from "./harakat";
import { joiningLessons } from "./joining";
import { sukunShaddaLessons } from "./sukun-shadda";
import { firstWordsLessons } from "./first-words";
import { makhrajLessons } from "./makhraj";
import { quranWordsLessons } from "./quran-words";
import { arabicNumbersLessons } from "./arabic-numbers";
import { kalimaLessons } from "./kalima";
import { asmaLessons } from "./asma";
import { imanHouseLessons } from "./iman-house";
import { pillarsLessons } from "./pillars";
import { shukrLessons } from "./shukr";
import { bodyGiftLessons } from "./body-gift";

export const ARABIC_PREP = "আরবি ও কুরআন পাঠের প্রস্তুতি";
const prep = { group: ARABIC_PREP, verified: false } as const;

export const IMAN_BASICS = "ঈমানের মৌলিক বিষয়";
const iman = { group: IMAN_BASICS, verified: false } as const;

export const GAMES: GameMeta[] = [
  { id: "wudu", title: "ওযু শিখি", tagline: "ধাপে ধাপে ওযু", emoji: "💧", tile: "bg-sky text-sky-foreground", lessons: [wuduContent] },
  { id: "namaz", title: "আমার নামাজ", tagline: "সালাত শিখি", emoji: "🕌", tile: "bg-leaf text-leaf-foreground", lessons: namazLessons },
  { id: "food", title: "খাওয়ার সাথী", tagline: "খাওয়ার আদব ও গল্প", emoji: "🍽️", tile: "bg-coral text-coral-foreground", lessons: foodLessons },
  { id: "prophets", title: "নবীদের গল্পের পথ", tagline: "গল্পে গল্পে শিখি", emoji: "🗺️", tile: "bg-sun text-sun-foreground", lessons: prophetsLessons },
  { id: "letters", title: "হরফ বাগান", tagline: "আরবি হরফ চিনি", emoji: "🌷", tile: "bg-leaf text-leaf-foreground", garden: true, lessons: lettersLessons },
  { id: "surah", title: "ছোট সূরা মুখস্থ", tagline: "ছোট ছোট সূরা", emoji: "📖", tile: "bg-sky text-sky-foreground", lessons: surahLessons },
  { id: "adab", title: "আদবের শহর", tagline: "সুন্দর ব্যবহার", emoji: "🏡", tile: "bg-sun text-sun-foreground", lessons: adabLessons },
  { id: "dua", title: "দোয়ার দিন", tagline: "সারা দিনের দোয়া", emoji: "🤲", tile: "bg-coral text-coral-foreground", lessons: duaLessons },
  { id: "qibla", title: "কিবলা খোঁজো", tagline: "কিবলার দিক", emoji: "🧭", tile: "bg-sky text-sky-foreground", lessons: qiblaLessons },
  { id: "sadaqah", title: "সদকার বাক্স", tagline: "দান করি", emoji: "🎁", tile: "bg-leaf text-leaf-foreground", lessons: sadaqahLessons },
  { id: "harakat", title: "হরকতের বাগান", tagline: "যবর, যের, পেশ", emoji: "🌱", tile: "bg-sky text-sky-foreground", ...prep, lessons: harakatLessons },
  { id: "joining", title: "হরফ জোড়ার সেতু", tagline: "হরফ জোড়া লাগাই", emoji: "🌉", tile: "bg-leaf text-leaf-foreground", ...prep, lessons: joiningLessons },
  { id: "sukun-shadda", title: "সুকুন ও তাশদীদের দরজা", tagline: "থামা আর দ্বিগুণ", emoji: "🚪", tile: "bg-coral text-coral-foreground", ...prep, lessons: sukunShaddaLessons },
  { id: "first-words", title: "ছোট শব্দ পড়ি", tagline: "আমার প্রথম আরবি শব্দ", emoji: "📖", tile: "bg-sun text-sun-foreground", ...prep, lessons: firstWordsLessons },
  { id: "makhraj", title: "আওয়াজ কোথা থেকে", tagline: "গলা, ঠোঁট, জিহ্বা", emoji: "🔔", tile: "bg-sky text-sky-foreground", ...prep, lessons: makhrajLessons },
  { id: "quran-words", title: "কুরআনের চেনা শব্দ", tagline: "কুরআনে যে শব্দ আছে", emoji: "🌙", tile: "bg-leaf text-leaf-foreground", ...prep, lessons: quranWordsLessons },
  { id: "arabic-numbers", title: "আরবি সংখ্যা", tagline: "এক থেকে দশ", emoji: "🔢", tile: "bg-coral text-coral-foreground", ...prep, lessons: arabicNumbersLessons },
  { id: "kalima", title: "কালিমার চাবি", tagline: "লা ইলাহা ইল্লাল্লাহ", emoji: "🔑", tile: "bg-sun text-sun-foreground", ...iman, lessons: kalimaLessons },
  { id: "asma", title: "আল্লাহর নামের তারা", tagline: "আল্লাহর সুন্দর নাম", emoji: "⭐", tile: "bg-sky text-sky-foreground", ...iman, lessons: asmaLessons },
  { id: "iman-house", title: "ঈমানের ঘর", tagline: "ঈমানের ছয়টি খুঁটি", emoji: "🏠", tile: "bg-leaf text-leaf-foreground", ...iman, lessons: imanHouseLessons },
  { id: "pillars", title: "ইসলামের পাঁচ দরজা", tagline: "ইসলামের পাঁচ স্তম্ভ", emoji: "🚪", tile: "bg-coral text-coral-foreground", ...iman, lessons: pillarsLessons },
  { id: "shukr", title: "শুকরিয়ার বোতল", tagline: "আলহামদুলিল্লাহ বলি", emoji: "🫙", tile: "bg-sun text-sun-foreground", ...iman, lessons: shukrLessons },
  { id: "body-gift", title: "আমার শরীর আল্লাহর দান", tagline: "শরীর দিয়ে ভালো কাজ", emoji: "👐", tile: "bg-sky text-sky-foreground", ...iman, lessons: bodyGiftLessons },
];

export function findGame(id: string): GameMeta | undefined {
  return GAMES.find((game) => game.id === id);
}

/** The lesson a child gets next: lessons rotate each time one is finished. */
export function lessonIndexFor(game: GameMeta, plays: number): number {
  return game.lessons.length > 0 ? plays % game.lessons.length : 0;
}

export function lessonFor(game: GameMeta, plays: number): GameContent | undefined {
  return game.lessons[lessonIndexFor(game, plays)];
}

/** "আজকের পাঠ": the first game not played yet; once all are played, one game per calendar day in turn. */
export function todaysGame(playsById: Record<string, number>, dayNumber: number): GameMeta | undefined {
  return GAMES.find((game) => (playsById[game.id] ?? 0) === 0) ?? GAMES[dayNumber % GAMES.length];
}
