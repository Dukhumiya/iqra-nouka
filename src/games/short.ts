// Short ways to write the rounds and quiz questions of a lesson that is mostly a table of facts.
import type { RawLesson, RawRound } from "./define";
import type { PickOption } from "./types";

/** A card that shows the text itself in large writing. */
export const g = (text: string): PickOption => ({ label: text, glyph: text });
/** A card that shows a picture beside its name. */
export const e = (label: string, emoji: string): PickOption => ({ label, emoji });

export function sort(id: string, title: string, stepIds: string[]): RawRound {
  return { type: "sort", id, title, stepIds };
}

export function pick(
  id: string,
  prompt: string,
  options: PickOption[],
  answerIndex: number,
  explain: string,
  say?: string,
): RawRound {
  return { type: "pick", id, prompt, ...(say ? { say } : {}), options, answerIndex, explain };
}

export function quiz(
  question: string,
  options: string[],
  answerIndex: number,
  explain: string,
  say?: string,
): RawLesson["quiz"][number] {
  return { question, options, answerIndex, explain, ...(say ? { say } : {}) };
}
