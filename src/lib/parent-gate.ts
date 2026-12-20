import { toBn } from "@/lib/bangla";

// The parent gate: a small sum in Bangla digits, which a young child cannot yet work out.
export type GateQuestion = { text: string; answer: number };

/**
 * Two numbers from three to nine. Mostly a sum ("৮ + ৭ = ?"); sometimes a subtraction whose
 * answer is one of the two numbers ("১২ − ৫ = ?"), so it is never below three.
 */
export function makeGateQuestion(random: () => number = Math.random): GateQuestion {
  const pick = () => 3 + Math.min(6, Math.floor(random() * 7));
  const a = pick();
  const b = pick();
  if (random() < 0.3) return { text: `${toBn(a + b)} − ${toBn(b)} = ?`, answer: a };
  return { text: `${toBn(a)} + ${toBn(b)} = ?`, answer: a + b };
}

/** `typed` holds the real digits the parent tapped. */
export function gateOpens(question: GateQuestion, typed: string): boolean {
  return /^\d{1,2}$/.test(typed) && Number(typed) === question.answer;
}
