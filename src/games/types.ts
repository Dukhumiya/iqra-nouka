export type Citation = {
  arabic: string;
  /** Bangla transliteration of the Arabic. */
  transliteration: string;
  meaning: string;
  /** Surah:Ayah, or book and hadith number. */
  source: string;
};

export type StepKind = "ফরজ" | "ওয়াজিব" | "সুন্নত";

/** A card's picture: a drawing, one large Arabic glyph, or an emoji (never a face). */
export type Visual = { image?: string; glyph?: string; emoji?: string };

export type LessonStep = Visual & {
  id: string;
  title: string;
  kind?: StepKind;
  text: string;
  note?: string;
  /** Pictures shown one after another to show the movement; the last one is the finished pose. */
  frames?: string[];
  /** Bangla narration clip id. */
  audio: string;
  /** Narration wording when it differs from title + text. */
  say?: string;
  citation?: Citation;
  /** A real qari's recording (clip id under /audio). Never an AI voice. */
  recitation?: string;
};

export type ExtraCard = {
  id: string;
  title: string;
  emoji: string;
  text: string;
  tips?: string[];
  tipEmoji?: string;
  audio: string;
  say?: string;
  citation?: Citation;
};

export type PickOption = Visual & { label: string };

export type PlayRound =
  /** Drag the steps into the right order. */
  | { type: "sort"; id: string; title: string; stepIds: string[] }
  /** Tap the one right card. */
  | { type: "pick"; id: string; prompt: string; audio: string; say?: string; options: PickOption[]; answerIndex: number; explain: string }
  /** Screen-off audio story: the screen dims and only the voice plays. */
  | {
      type: "listen";
      id: string;
      title: string;
      text: string;
      /** The one dim line on the dark screen; defaults to the mealtime line. */
      darkLine?: string;
      parts: { audio: string; say: string }[];
    }
  /** Turn the prayer mat toward the landmark (degrees clockwise from the top of the scene). */
  | { type: "qibla"; id: string; title: string; hint: string; audio: string; say?: string; target: number; landmark: "kaaba" | "sunset" }
  // Free play: these four have no wrong answer; finishing always gives full points.
  /** Turn cards over and find the pairs. */
  | { type: "match"; id: string; prompt: string; audio: string; say?: string; pairs: MatchPair[]; done: string; doneAudio: string }
  /** Colour a pattern any way the child likes. */
  | { type: "colour"; id: string; prompt: string; audio: string; say?: string; pattern: PatternId; done: string; doneAudio: string }
  /** Steer the boat along the canal: "S" start, "G" goal, "." water, "*" water with a star, "#" land. */
  | { type: "maze"; id: string; prompt: string; audio: string; say?: string; grid: string[]; goal: string; done: string; doneAudio: string }
  /** Lift the covers and find what is hidden. */
  | { type: "find"; id: string; prompt: string; audio: string; say?: string; tiles: FindTile[]; done: string; doneAudio: string };

export type MatchPair = { id: string; a: PickOption; b: PickOption; say: string; audio: string };
export type FindTile = { id: string; cover: PickOption; hidden?: { emoji: string; say: string; audio: string } };
export type PatternId = "star-tile" | "flower-tile" | "arch-window" | "dome-mosque";

export type QuizQuestion = {
  id: string;
  question: string;
  /** Optional large Arabic glyph shown with the question. */
  glyph?: string;
  options: string[];
  answerIndex: number;
  /** Shown kindly after answering. */
  explain: string;
  audio: string;
  say?: string;
};

export type GameContent = {
  /** Shown as "পাঠ: …" when a game has several lessons. */
  lessonTitle?: string;
  intro: { text: string; audio: string; image: string; say?: string };
  steps: LessonStep[];
  extras: ExtraCard[];
  playIntro: { text: string; audio: string };
  /** Something the child collects, one per finished round (e.g. coins for the sadaqah box). */
  reward?: { emoji: string; label: string };
  rounds: PlayRound[];
  quiz: QuizQuestion[];
  realLife: { text: string; audio: string };
};

export type GameMeta = {
  id: string;
  title: string;
  tagline: string;
  emoji: string;
  /** Shows the letter garden, where a flower opens for each step learnt. */
  garden?: boolean;
  /** Home-screen section; games without one are listed under "সব খেলা". */
  group?: string;
  /** `false` until an alem/qari has reviewed the content. */
  verified?: boolean;
  /** Tile colour token classes. */
  tile: string;
  /** One or more lessons; the child gets the next one each time a lesson is finished. */
  lessons: GameContent[];
};
