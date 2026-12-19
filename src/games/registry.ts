import type { GameMeta } from "./types";
import { wuduContent } from "./wudu";

// The 10 planned games. A game without `content` shows "শীঘ্রই আসছে".
export const GAMES: GameMeta[] = [
  { id: "wudu", title: "ওযু শিখি", tagline: "ধাপে ধাপে ওযু", emoji: "💧", tile: "bg-sky text-sky-foreground", content: wuduContent },
  { id: "namaz", title: "আমার নামাজ", tagline: "সালাত শিখি", emoji: "🕌", tile: "bg-leaf text-leaf-foreground" },
  { id: "food", title: "খাওয়ার সাথী", tagline: "খাওয়ার আদব", emoji: "🍽️", tile: "bg-coral text-coral-foreground" },
  { id: "prophets", title: "নবীদের গল্পের পথ", tagline: "গল্পে গল্পে শিখি", emoji: "🗺️", tile: "bg-sun text-sun-foreground" },
  { id: "letters", title: "হরফ বাগান", tagline: "আরবি হরফ চিনি", emoji: "🌷", tile: "bg-leaf text-leaf-foreground" },
  { id: "surah", title: "ছোট সূরা মুখস্থ", tagline: "ছোট ছোট সূরা", emoji: "📖", tile: "bg-sky text-sky-foreground" },
  { id: "adab", title: "আদবের শহর", tagline: "সুন্দর ব্যবহার", emoji: "🏡", tile: "bg-sun text-sun-foreground" },
  { id: "dua", title: "দোয়ার দিন", tagline: "সারা দিনের দোয়া", emoji: "🤲", tile: "bg-coral text-coral-foreground" },
  { id: "qibla", title: "কিবলা খোঁজো", tagline: "কিবলার দিক", emoji: "🧭", tile: "bg-sky text-sky-foreground" },
  { id: "sadaqah", title: "সদকার বাক্স", tagline: "দান করি", emoji: "🎁", tile: "bg-leaf text-leaf-foreground" },
];

export const TODAYS_LESSON_ID = "wudu";

export function findGame(id: string): GameMeta | undefined {
  return GAMES.find((game) => game.id === id);
}
