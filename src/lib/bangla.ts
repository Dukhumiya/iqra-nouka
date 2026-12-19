const DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

/** Writes a number with Bangla digits: 12 -> "১২". */
export function toBn(value: number): string {
  return String(value).replace(/\d/g, (d) => DIGITS[Number(d)] ?? d);
}
