// Every Bangla narration line: the fixed lines in scripts/narration.json plus the lines derived
// from the lessons in src/games. Printed as JSON by scripts/narration.ts.
// Qur'an recitation is never generated: those clips are a qari's recordings in public/audio/qari.
import fixed from "./narration.json";
import { GAMES } from "../src/games/registry";
import { CORRECT_PRAISE, correctFeedback, gentleFeedback } from "../src/lib/feedback";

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
const clean = (text: string) =>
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

export function narrationLines(): Record<string, string> {
  const lines: Record<string, string> = { ...fixed };
  lines["play-right"] = CORRECT_PRAISE;
  lines["quiz-right"] = CORRECT_PRAISE;
  const add = (id: string, text: string) => {
    if (!(id in lines)) lines[id] = clean(text);
  };

  for (const game of GAMES) {
    for (const lesson of game.lessons) {
      for (const round of lesson.rounds) {
        if (round.type === "pick" || round.type === "qibla") {
          const feedback = correctFeedback(
            round.type === "pick" ? round.explain : "জায়নামাজ এখন কিবলার দিকে।",
          );
          add(feedback.audio, feedback.text);
        }
      }
      for (const question of lesson.quiz) {
        const feedback = correctFeedback(question.explain);
        add(feedback.audio, feedback.text);
        // The first ten games keep the shared "quiz-gentle" clip for a wrong answer; grouped games explain it in voice.
        if (game.group) {
          const gentle = gentleFeedback(question.explain);
          add(gentle.audio, gentle.text);
        }
      }
    }
    if (game.id === "wudu") continue; // written by hand in narration.json
    for (const lesson of game.lessons) {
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
      }
      for (const q of lesson.quiz) add(q.audio, q.say ?? `${q.question} ${choices(q.options)}`);
      add(lesson.realLife.audio, lesson.realLife.text);
    }
  }
  return lines;
}
