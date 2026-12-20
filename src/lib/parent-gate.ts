// The parent gate: a sum written in Bangla words, which a small child cannot yet read and add.
const WORDS = ["শূন্য", "এক", "দুই", "তিন", "চার", "পাঁচ", "ছয়", "সাত", "আট", "নয়"];

export type GateQuestion = { a: number; b: number; text: string };

/** Two numbers from three to nine, e.g. "সাত যোগ পাঁচ". */
export function makeGateQuestion(random: () => number = Math.random): GateQuestion {
  const pick = () => 3 + Math.min(6, Math.floor(random() * 7));
  const a = pick();
  const b = pick();
  return { a, b, text: `${WORDS[a] ?? ""} যোগ ${WORDS[b] ?? ""}` };
}

/** `typed` holds the digits the parent tapped. */
export function gateOpens(question: GateQuestion, typed: string): boolean {
  return /^\d{1,2}$/.test(typed) && Number(typed) === question.a + question.b;
}
