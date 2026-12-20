// "ছোট শব্দ পড়ি" — six first Arabic words, read in their stopping form.
// NOTE: wording, Bangla transliteration and sources must be reviewed by an alem/qari before publishing.
import cover from "@/assets/covers/letters.webp";
import { defineLesson, type RawRound } from "./define";

type Word = { id: string; glyph: string; name: string; meaning: string; emoji: string };

const WORDS: Word[] = [
  { id: "shajar", glyph: "شَجَر", name: "শাজার", meaning: "গাছ", emoji: "🌳" },
  { id: "nahar", glyph: "نَهَر", name: "নাহার", meaning: "নদী", emoji: "🌊" },
  { id: "qamar", glyph: "قَمَر", name: "ক্বামার", meaning: "চাঁদ", emoji: "🌙" },
  { id: "qalam", glyph: "قَلَم", name: "ক্বালাম", meaning: "কলম", emoji: "✏️" },
  { id: "shams", glyph: "شَمْس", name: "শামস", meaning: "সূর্য", emoji: "☀️" },
  { id: "najm", glyph: "نَجْم", name: "নাজম", meaning: "তারা", emoji: "⭐" },
];

function word(id: string): Word {
  const found = WORDS.find((w) => w.id === id);
  if (!found) throw new Error(`unknown word ${id}`);
  return found;
}

const explain = (w: Word) => `এটি ${w.name}। মানে ${w.meaning}।`;

function pick(answer: string, ids: string[]): RawRound {
  const target = word(answer);
  return {
    type: "pick",
    id: answer,
    prompt: `কোনটি «${target.meaning}»?`,
    options: ids.map(word).map((w) => ({ label: `${w.name} — ${w.meaning}`, glyph: w.glyph })),
    answerIndex: ids.indexOf(answer),
    explain: explain(target),
  };
}

function ask(answer: string, options: string[]) {
  const target = word(answer);
  return {
    question: "এই শব্দের অর্থ কী?",
    glyph: target.glyph,
    options,
    answerIndex: options.indexOf(target.meaning),
    explain: explain(target),
  };
}

export const firstWordsLessons = [
  defineLesson("first-words", {
    intro: {
      text: "মাশাআল্লাহ, তুমি হরকত শিখেছ! এবার ছোট ছোট আরবি শব্দ পড়ব। শব্দের শেষে আমরা থেমে পড়ব।",
      image: cover,
    },
    steps: WORDS.map((w) => ({
      id: w.id,
      title: `${w.name} ${w.emoji}`,
      glyph: w.glyph,
      text: `এই শব্দটি পড়ি «${w.name}»। মানে ${w.meaning}।`,
      say: `${w.name}। এই শব্দটি পড়ি ${w.name}। মানে ${w.meaning}।`,
    })),
    extras: [
      {
        id: "around",
        title: "চারপাশের আরবি নাম",
        emoji: "🌳",
        text: "আমাদের দেশের নদী, গাছ, চাঁদ আর তারার আরবি নাম এখন তুমি জানো। আলহামদুলিল্লাহ!",
      },
    ],
    playIntro: "অর্থ শুনে ঠিক আরবি শব্দটিতে চাপ দাও।",
    rounds: [
      pick("shajar", ["shajar", "nahar", "qamar"]),
      pick("nahar", ["qalam", "nahar", "shams"]),
      pick("qamar", ["qamar", "najm", "shajar"]),
      pick("qalam", ["shams", "qalam", "nahar"]),
    ],
    quiz: [
      ask("shams", ["সূর্য", "চাঁদ", "তারা"]),
      ask("najm", ["তারা", "নদী", "গাছ"]),
      ask("qalam", ["কলম", "গাছ", "চাঁদ"]),
      ask("shajar", ["গাছ", "নদী", "কলম"]),
    ],
    realLife:
      "এখন বাইরে তাকিয়ে গাছ, চাঁদ বা তারা খুঁজে দেখো, আর আব্বু-আম্মুকে তার আরবি নাম শোনাও!",
  }),
];
