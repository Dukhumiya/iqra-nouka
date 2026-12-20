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
import { miswakLessons } from "./miswak";
import { bedtimeLessons } from "./bedtime";
import { truthLessons } from "./truth";
import { animalKindnessLessons } from "./animal-kindness";
import { saveWaterLessons } from "./save-water";
import { jumuahLessons } from "./jumuah";
import { adhanAnswerLessons } from "./adhan-answer";
import { banglaVowelsLessons } from "./bangla-vowels";
import { banglaConsonantsLessons } from "./bangla-consonants";
import { dharapatLessons } from "./dharapat";
import { dateMathsLessons } from "./date-maths";
import { twoCalendarsLessons } from "./two-calendars";
import { deshNatureLessons } from "./desh-nature";
import { shapesColoursLessons } from "./shapes-colours";
import { memoryCardsLessons } from "./memory-cards";
import { dayOrderLessons } from "./day-order";
import { patternColourLessons } from "./pattern-colour";
import { moonSkyLessons } from "./moon-sky";
import { honestShopLessons } from "./honest-shop";
import { halalKitchenLessons } from "./halal-kitchen";
import { masjidMazeLessons } from "./masjid-maze";
import { hiddenStarsLessons } from "./hidden-stars";

export const ARABIC_PREP = "আরবি ও কুরআন পাঠের প্রস্তুতি";
const prep = { group: ARABIC_PREP, verified: false } as const;

export const IMAN_BASICS = "ঈমানের মৌলিক বিষয়";
const iman = { group: IMAN_BASICS, verified: false } as const;

export const HABITS_ADAB = "ভালো অভ্যাস ও আদব";
const habits = { group: HABITS_ADAB, verified: false } as const;

export const LEARNING = "বাংলা, গণিত ও সাধারণ জ্ঞান";
const learning = { group: LEARNING, verified: false } as const;

export const PLAY_PUZZLE = "খোলা খেলা ও ধাঁধা";
const play = { group: PLAY_PUZZLE, verified: false } as const;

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
  { id: "miswak", title: "মিসওয়াক ও দাঁতের যত্ন", tagline: "ঝকঝকে দাঁত, সুন্নতের হাসি", emoji: "🪥", tile: "bg-sky text-sky-foreground", ...habits, lessons: miswakLessons },
  { id: "bedtime", title: "ঘুমের আগের রুটিন", tagline: "সুন্নত মেনে ঘুমাই", emoji: "🌙", tile: "bg-leaf text-leaf-foreground", ...habits, lessons: bedtimeLessons },
  { id: "truth", title: "সত্য বলার সাঁকো", tagline: "সত্য বলি, সাহসী হই", emoji: "🌉", tile: "bg-coral text-coral-foreground", ...habits, lessons: truthLessons },
  { id: "animal-kindness", title: "পশুপাখির প্রতি দয়া", tagline: "সব প্রাণীর প্রতি দয়া", emoji: "🐾", tile: "bg-sun text-sun-foreground", ...habits, lessons: animalKindnessLessons },
  { id: "save-water", title: "পানি বাঁচাই", tagline: "পানি আল্লাহর নিয়ামত", emoji: "🚰", tile: "bg-sky text-sky-foreground", ...habits, lessons: saveWaterLessons },
  { id: "jumuah", title: "জুমার দিন", tagline: "সপ্তাহের সেরা দিন", emoji: "🕌", tile: "bg-leaf text-leaf-foreground", ...habits, lessons: jumuahLessons },
  { id: "adhan-answer", title: "আজানের জবাব", tagline: "আজান শুনি, জবাব দিই", emoji: "📢", tile: "bg-coral text-coral-foreground", ...habits, lessons: adhanAnswerLessons },
  { id: "bangla-vowels", title: "স্বরবর্ণের ঘাট", tagline: "অ থেকে ঔ", emoji: "🔤", tile: "bg-sky text-sky-foreground", ...learning, lessons: banglaVowelsLessons },
  { id: "bangla-consonants", title: "ব্যঞ্জনবর্ণের নৌকা", tagline: "ক থেকে চন্দ্রবিন্দু", emoji: "⛵", tile: "bg-leaf text-leaf-foreground", ...learning, lessons: banglaConsonantsLessons },
  { id: "dharapat", title: "ধারাপাত ও গণনা", tagline: "এক থেকে একশো, নামতা", emoji: "🔢", tile: "bg-coral text-coral-foreground", ...learning, lessons: dharapatLessons },
  { id: "date-maths", title: "খেজুর বাগানের হিসাব", tagline: "খেজুর গুনে যোগ-বিয়োগ", emoji: "🌴", tile: "bg-sun text-sun-foreground", ...learning, lessons: dateMathsLessons },
  { id: "two-calendars", title: "বাংলা ও হিজরি মাস", tagline: "বারো মাস, ছয় ঋতু", emoji: "📅", tile: "bg-sky text-sky-foreground", ...learning, lessons: twoCalendarsLessons },
  { id: "desh-nature", title: "আমাদের দেশের ফল ও ফুল", tagline: "দেশ চিনি, নিয়ামত চিনি", emoji: "🥭", tile: "bg-leaf text-leaf-foreground", ...learning, lessons: deshNatureLessons },
  { id: "shapes-colours", title: "রং ও আকারের মসজিদ", tagline: "বৃত্ত, ত্রিভুজ, নানা রং", emoji: "🔺", tile: "bg-coral text-coral-foreground", ...learning, lessons: shapesColoursLessons },
  { id: "memory-cards", title: "স্মৃতির কার্ড", tagline: "উল্টাই, মিলাই, মনে রাখি", emoji: "🟦", tile: "bg-sky text-sky-foreground", ...play, lessons: memoryCardsLessons },
  { id: "day-order", title: "দিনের ধাপ সাজাই", tagline: "সকাল থেকে রাত", emoji: "🌅", tile: "bg-sun text-sun-foreground", ...play, lessons: dayOrderLessons },
  { id: "pattern-colour", title: "নকশা রঙ করি", tagline: "তারা, ফুল আর মসজিদের নকশা", emoji: "🎨", tile: "bg-coral text-coral-foreground", ...play, lessons: patternColourLessons },
  { id: "moon-sky", title: "চাঁদ ও আকাশ", tagline: "দিন, রাত আর চাঁদের রূপ", emoji: "🌙", tile: "bg-sky text-sky-foreground", ...play, lessons: moonSkyLessons },
  { id: "honest-shop", title: "সৎ দোকানদার", tagline: "ঠিক ওজন, ঠিক হিসাব", emoji: "⚖️", tile: "bg-leaf text-leaf-foreground", ...play, lessons: honestShopLessons },
  { id: "halal-kitchen", title: "হালাল রান্নাঘর", tagline: "পরিষ্কার হাতে, বিসমিল্লাহ বলে", emoji: "🥣", tile: "bg-sun text-sun-foreground", ...play, lessons: halalKitchenLessons },
  { id: "masjid-maze", title: "মসজিদের পথে নৌকা", tagline: "নদীর খাল ধরে মসজিদের ঘাটে", emoji: "⛵", tile: "bg-sky text-sky-foreground", ...play, lessons: masjidMazeLessons },
  { id: "hidden-stars", title: "লুকানো তারা", tagline: "খুঁজি, পাই, শিখি", emoji: "🔍", tile: "bg-coral text-coral-foreground", ...play, lessons: hiddenStarsLessons },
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
