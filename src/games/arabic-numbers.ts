// "আরবি সংখ্যা" — one to ten in two small lessons. Digits are Arabic-Indic (U+0660–U+0669), not the Persian/Urdu forms.
// NOTE: wording, Bangla transliteration and sources must be reviewed by an alem/qari before publishing.
import cover from "@/assets/covers/letters.webp";
import { defineLesson, type RawRound } from "./define";
import type { GameContent } from "./types";

type Num = { id: string; glyph: string; bn: string; word: string; arabic: string; name: string };

const NUMBERS: Num[] = [
  { id: "one", glyph: "١", bn: "১", word: "এক", arabic: "واحد", name: "ওয়াহিদ" },
  { id: "two", glyph: "٢", bn: "২", word: "দুই", arabic: "اثنان", name: "ইছনান" },
  { id: "three", glyph: "٣", bn: "৩", word: "তিন", arabic: "ثلاثة", name: "সালাসা" },
  { id: "four", glyph: "٤", bn: "৪", word: "চার", arabic: "أربعة", name: "আরবা'আ" },
  { id: "five", glyph: "٥", bn: "৫", word: "পাঁচ", arabic: "خمسة", name: "খামসা" },
  { id: "six", glyph: "٦", bn: "৬", word: "ছয়", arabic: "ستة", name: "সিত্তা" },
  { id: "seven", glyph: "٧", bn: "৭", word: "সাত", arabic: "سبعة", name: "সাব'আ" },
  { id: "eight", glyph: "٨", bn: "৮", word: "আট", arabic: "ثمانية", name: "সামানিয়া" },
  { id: "nine", glyph: "٩", bn: "৯", word: "নয়", arabic: "تسعة", name: "তিস'আ" },
  { id: "ten", glyph: "١٠", bn: "১০", word: "দশ", arabic: "عشرة", name: "আশারা" },
];

function num(id: string): Num {
  const found = NUMBERS.find((n) => n.id === id);
  if (!found) throw new Error(`unknown number ${id}`);
  return found;
}

const explain = (n: Num) => `এটি ${n.word}। আরবিতে বলে ${n.name}।`;

/** "কোনটি ৩?" — tap the right Arabic digit. */
function pick(answer: string, ids: string[]): RawRound {
  const target = num(answer);
  return {
    type: "pick",
    id: answer,
    prompt: `কোনটি ${target.bn}?`,
    say: `কোনটি ${target.word}?`,
    options: ids.map(num).map((n) => ({ label: n.bn, glyph: n.glyph })),
    answerIndex: ids.indexOf(answer),
    explain: explain(target),
  };
}

/** Shows the digit and asks how many it is. */
function howMany(answer: string, ids: string[]) {
  const target = num(answer);
  return {
    question: "এটি কত?",
    say: `এটি কত? ${ids.map((id) => num(id).word).join(", ")}?`,
    glyph: target.glyph,
    options: ids.map((id) => num(id).bn),
    answerIndex: ids.indexOf(answer),
    explain: explain(target),
  };
}

/** Names the number in Bangla and asks for its digit. */
function which(answer: string, ids: string[]) {
  const target = num(answer);
  return {
    question: `${target.word} কোনটি?`,
    say: `${target.word} কোনটি?`,
    options: ids.map((id) => num(id).glyph),
    answerIndex: ids.indexOf(answer),
    explain: explain(target),
  };
}

function lesson(
  key: string,
  lessonTitle: string,
  range: string,
  from: number,
  rounds: RawRound[],
  quiz: (ReturnType<typeof howMany> | ReturnType<typeof which>)[],
): GameContent {
  const group = NUMBERS.slice(from, from + 5);
  return defineLesson(key, {
    lessonTitle,
    intro: {
      text: `চলো, আরবিতে গুনতে শিখি! আজ শিখব ${range}। আরবি সংখ্যার চিহ্নগুলো দেখতে একটু আলাদা।`,
      image: cover,
    },
    steps: group.map((n) => ({
      id: n.id,
      title: `${n.bn} — ${n.name}`,
      glyph: n.glyph,
      text: `এটি ${n.bn}। আরবিতে লেখে ${n.arabic}, আর পড়ি «${n.name}»।`,
      say: `${n.word}, ${n.name}। এটি ${n.word}। আরবিতে পড়ি ${n.name}।`,
    })),
    extras: [
      {
        id: "count",
        title: "গুনে গুনে মনে রাখি",
        emoji: "🧮",
        text: "প্রতিদিন কয়েকবার গুনলে সংখ্যাগুলো সহজে মনে থাকবে, ইনশাআল্লাহ।",
      },
    ],
    playIntro: "প্রথমে সংখ্যাগুলো ছোট থেকে বড় সাজাও। তারপর ঠিক সংখ্যাটিতে চাপ দাও।",
    reward: { emoji: "⭐", label: "তারা" },
    rounds: [
      { type: "sort", id: "order", title: "ছোট থেকে বড় সাজাও", stepIds: group.map((n) => n.id) },
      ...rounds,
    ],
    quiz,
    realLife: `এখন আঙুল গুনে আব্বু-আম্মুকে আরবিতে ${range} শোনাও!`,
  });
}

export const arabicNumbersLessons = [
  lesson(
    "arabic-numbers-1",
    "এক থেকে পাঁচ",
    "এক থেকে পাঁচ",
    0,
    [pick("three", ["two", "three", "five"]), pick("five", ["five", "one", "four"])],
    [
      howMany("five", ["three", "four", "five"]),
      which("two", ["one", "two", "three"]),
      howMany("one", ["one", "two", "three"]),
      which("four", ["three", "four", "five"]),
    ],
  ),
  lesson(
    "arabic-numbers-2",
    "ছয় থেকে দশ",
    "ছয় থেকে দশ",
    5,
    [pick("six", ["nine", "six", "seven"]), pick("ten", ["nine", "eight", "ten"])],
    [
      howMany("eight", ["six", "seven", "eight"]),
      which("seven", ["six", "seven", "eight"]),
      howMany("ten", ["eight", "nine", "ten"]),
      which("nine", ["seven", "eight", "nine"]),
    ],
  ),
];
