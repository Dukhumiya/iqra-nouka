const DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

/** Writes a number with Bangla digits: 12 -> "১২". */
export function toBn(value: number): string {
  return String(value).replace(/\d/g, (d) => DIGITS[Number(d)] ?? d);
}

/** True when the text holds Arabic script, which is drawn right to left in the Arabic font. */
export function hasArabic(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

/** How many written units a Bangla text has: "কাঁঠাল" is three, a lone mark is one. */
export function graphemeCount(text: string): number {
  return [...new Intl.Segmenter("bn", { granularity: "grapheme" }).segment(text)].length;
}

export type BanglaFit = "letter" | "marked" | "word" | "phrase";

/** Which size a large Bangla writing takes on a card, so nothing is cut off. */
export function banglaFit(text: string): BanglaFit {
  if (/\s/.test(text)) return "phrase";
  const count = graphemeCount(text);
  return count > 3 ? "word" : count >= 2 ? "marked" : "letter";
}
