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
