// The narration lines one game speaks, derived from its lesson data. Pure: used by
// scripts/narration-lines.ts (the text that is recorded) and src/lib/audio-packs.ts (the clip ids).
import type { GameMeta } from "@/games/types";
import { correctFeedback, gentleFeedback } from "@/lib/feedback";
import { canVoiceWord, spokenWord, wordClipId } from "@/lib/word-clips";

export type Line = [id: string, text: string];

const WORDS: Record<string, string> = {
  "০": "শূন্য",
  "১": "এক",
  "২": "দুই",
  "৩": "তিন",
  "৪": "চার",
  "৫": "পাঁচ",
  "৬": "ছয়",
  "৭": "সাত",
  "৮": "আট",
  "৯": "নয়",
};
export const cleanLine = (text: string) =>
  text
    .replace(/(?<![০-৯:–])[০-৯](?![০-৯:–])/g, (d) => WORDS[d] ?? d)
    .replace(/[«»]/g, "")
    .replace(/…/g, "")
    .replace(/\s+/g, " ")
    .trim();
const isSource = (note: string) => /^(সূরা|সহিহ|জামে|সুনান)/.test(note);
const choices = (options: string[]) =>
  options.length < 2
    ? options.join("")
    : `${options.slice(0, -1).join(", ")}, নাকি ${options[options.length - 1] ?? ""}?`;

type Lesson = GameMeta["lessons"][number];

/** The spoken answer explanations of one lesson. */
export function lessonFeedbackLines(game: GameMeta, lesson: Lesson): Line[] {
  const lines: Line[] = [];
  for (const round of lesson.rounds) {
    if (round.type === "pick" || round.type === "qibla") {
      const feedback = correctFeedback(
        round.type === "pick" ? round.explain : "জায়নামাজ এখন কিবলার দিকে।",
      );
      lines.push([feedback.audio, feedback.text]);
    }
  }
  for (const question of lesson.quiz) {
    const feedback = correctFeedback(question.explain);
    lines.push([feedback.audio, feedback.text]);
    // The first ten games keep the shared "quiz-gentle" clip for a wrong answer; grouped games explain it in voice.
    if (game.group) {
      const gentle = gentleFeedback(question.explain);
      lines.push([gentle.audio, gentle.text]);
    }
  }
  return lines;
}

/** The teaching lines of one lesson (wudu's are written by hand in scripts/narration.json). */
export function lessonLines(lesson: Lesson): Line[] {
  const lines: Line[] = [];
  const add = (id: string, text: string) => lines.push([id, text]);
  add(lesson.intro.audio, lesson.intro.say ?? lesson.intro.text);
  for (const s of lesson.steps)
    add(
      s.audio,
      s.say ?? `${s.title}। ${s.text}${s.note && !isSource(s.note) ? ` ${s.note}` : ""}`,
    );
  for (const x of lesson.extras)
    add(x.audio, x.say ?? `${x.title}। ${x.text} ${(x.tips ?? []).join("। ")}`);
  add(lesson.playIntro.audio, lesson.playIntro.text);
  for (const r of lesson.rounds) {
    if (r.type === "pick") add(r.audio, r.say ?? r.prompt);
    if (r.type === "qibla") add(r.audio, r.say ?? r.hint);
    if (r.type === "listen") for (const part of r.parts) add(part.audio, part.say);
    if (r.type === "match" || r.type === "colour" || r.type === "maze" || r.type === "find") {
      add(r.audio, r.say ?? r.prompt);
      add(r.doneAudio, r.done);
    }
    if (r.type === "match") for (const pair of r.pairs) add(pair.audio, pair.say);
    if (r.type === "find")
      for (const tile of r.tiles) if (tile.hidden) add(tile.hidden.audio, tile.hidden.say);
  }
  for (const q of lesson.quiz) add(q.audio, q.say ?? `${q.question} ${choices(q.options)}`);
  add(lesson.realLife.audio, lesson.realLife.text);
  return lines;
}

/** Every answer a child can tap in one lesson: its quiz options and the names on its pick cards. */
export function lessonWordTexts(lesson: Lesson): string[] {
  const texts = new Set<string>();
  for (const question of lesson.quiz) for (const option of question.options) texts.add(option);
  for (const round of lesson.rounds)
    if (round.type === "pick") for (const option of round.options) texts.add(option.label);
  return [...texts];
}

/** One spoken word per answer the narrator may say; the same word is the same clip in every game. */
export function lessonWordLines(lesson: Lesson): Line[] {
  const lines = new Map<string, string>();
  for (const text of lessonWordTexts(lesson))
    if (canVoiceWord(text)) lines.set(wordClipId(text), spokenWord(text));
  return [...lines];
}
