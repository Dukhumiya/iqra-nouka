import type {
  ExtraCard,
  GameContent,
  LessonStep,
  MatchPair,
  PickOption,
  PlayRound,
  QuizQuestion,
} from "./types";

// Lessons are written without clip ids; this fills them in from the lesson key,
// and scripts/narration.ts derives every Bangla narration line from the same data.
type NoAudio<T> = Omit<T, "audio"> & { audio?: string };
type Round<K extends PlayRound["type"]> = Extract<PlayRound, { type: K }>;
type Free<K extends "match" | "colour" | "maze" | "find"> = Omit<Round<K>, "audio" | "doneAudio">;
export type RawRound =
  | Round<"sort">
  | Round<"listen">
  | NoAudio<Round<"pick">>
  | NoAudio<Round<"qibla">>
  | (Omit<Free<"match">, "pairs"> & { pairs: Omit<MatchPair, "audio">[] })
  | Free<"colour">
  | Free<"maze">
  | (Omit<Free<"find">, "tiles"> & {
      tiles: { id: string; cover: PickOption; hidden?: { emoji: string; say: string } }[];
    });

export type RawLesson = {
  lessonTitle?: string;
  intro: { text: string; image: string; say?: string };
  steps: NoAudio<LessonStep>[];
  extras?: NoAudio<ExtraCard>[];
  playIntro: string;
  reward?: { emoji: string; label: string };
  rounds: RawRound[];
  quiz: (Omit<QuizQuestion, "audio" | "id"> & { audio?: string })[];
  realLife: string;
};

export function defineLesson(key: string, raw: RawLesson): GameContent {
  return {
    ...(raw.lessonTitle ? { lessonTitle: raw.lessonTitle } : {}),
    intro: { ...raw.intro, audio: `${key}-start` },
    steps: raw.steps.map((s) => ({ ...s, audio: s.audio ?? `${key}-s-${s.id}` })),
    extras: (raw.extras ?? []).map((x) => ({ ...x, audio: x.audio ?? `${key}-x-${x.id}` })),
    playIntro: { text: raw.playIntro, audio: `${key}-play` },
    ...(raw.reward ? { reward: raw.reward } : {}),
    rounds: raw.rounds.map((r): PlayRound => {
      if (r.type === "pick" || r.type === "qibla")
        return { ...r, audio: r.audio ?? `${key}-p-${r.id}` };
      if (r.type === "sort" || r.type === "listen") return r;
      const clips = { audio: `${key}-p-${r.id}`, doneAudio: `${key}-d-${r.id}` };
      if (r.type === "match")
        return {
          ...r,
          ...clips,
          pairs: r.pairs.map((pair) => ({ ...pair, audio: `${key}-m-${r.id}-${pair.id}` })),
        };
      if (r.type === "find")
        return {
          ...r,
          ...clips,
          tiles: r.tiles.map(({ hidden, ...tile }) =>
            hidden
              ? { ...tile, hidden: { ...hidden, audio: `${key}-f-${r.id}-${tile.id}` } }
              : tile,
          ),
        };
      return { ...r, ...clips };
    }),
    quiz: raw.quiz.map((q, i) => ({ ...q, id: `q${i + 1}`, audio: q.audio ?? `${key}-q${i + 1}` })),
    realLife: { text: raw.realLife, audio: `${key}-real` },
  };
}
