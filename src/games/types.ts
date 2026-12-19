export type Citation = {
  arabic: string;
  /** Bangla transliteration of the Arabic. */
  transliteration: string;
  meaning: string;
  /** Surah:Ayah, or book and hadith number. */
  source: string;
};

export type LessonStep = {
  id: string;
  title: string;
  /** e.g. ফরজ / সুন্নত */
  kind: "ফরজ" | "সুন্নত";
  text: string;
  note?: string;
  image: string;
  audio: string;
};

export type ExtraCard = {
  id: string;
  title: string;
  emoji: string;
  text: string;
  tips?: string[];
  audio: string;
  citation?: Citation;
};

export type SortRound = {
  id: string;
  title: string;
  /** Step ids in the correct order. */
  stepIds: string[];
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  /** Shown kindly after answering. */
  explain: string;
  audio: string;
};

export type GameContent = {
  intro: { text: string; audio: string; image: string };
  steps: LessonStep[];
  extras: ExtraCard[];
  playIntro: { text: string; audio: string };
  rounds: SortRound[];
  quiz: QuizQuestion[];
  realLife: { text: string; audio: string };
};

export type GameMeta = {
  id: string;
  title: string;
  tagline: string;
  emoji: string;
  /** Tile colour token classes. */
  tile: string;
  content?: GameContent;
};
