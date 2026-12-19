/** A sorting round: 2 points when right on the first try, otherwise 1 for finishing it. */
export function roundPoints(firstTry: boolean): number {
  return firstTry ? 2 : 1;
}

export const MAX_SORT_TRIES = 3;

/** Ids that sit in the wrong place, in the child's current order. */
export function misplaced(order: string[], correct: string[]): string[] {
  return order.filter((id, index) => id !== correct[index]);
}

export function maxScore(roundCount: number, questionCount: number): number {
  return roundCount * 2 + questionCount;
}
