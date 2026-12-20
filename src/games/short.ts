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

type Free<K extends "match" | "colour" | "maze" | "find"> = Extract<RawRound, { type: K }>;
const said = (say?: string) => (say ? { say } : {});

/** Free play: turn cards over and find the pairs. */
export function match(
  id: string,
  prompt: string,
  pairs: Free<"match">["pairs"],
  done: string,
  say?: string,
): RawRound {
  return { type: "match", id, prompt, ...said(say), pairs, done };
}

/** Free play: colour one of the patterns in src/games/patterns.ts. */
export function colour(
  id: string,
  pattern: Free<"colour">["pattern"],
  prompt: string,
  done: string,
): RawRound {
  return { type: "colour", id, prompt, pattern, done };
}

/** Free play: steer the boat to the goal along the water of the grid. */
export function maze(
  id: string,
  goal: string,
  prompt: string,
  grid: string[],
  done: string,
): RawRound {
  return { type: "maze", id, prompt, grid, goal, done };
}

/** Free play: lift the covers to find what is hidden. */
export function find(
  id: string,
  prompt: string,
  tiles: Free<"find">["tiles"],
  done: string,
  say?: string,
): RawRound {
  return { type: "find", id, prompt, ...said(say), tiles, done };
}
