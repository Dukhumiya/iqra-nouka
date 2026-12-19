// "হরফ বাগান" — the 28 Arabic letters in four small lessons of seven.
// The Bangla names follow common Bangladeshi qaida usage; an alem/qari should confirm them.
// The narration only says each letter's name in Bangla; real makhraj must be learnt from a teacher.
import cover from "@/assets/covers/letters.webp";
import { defineLesson, type RawRound } from "./define";
import type { GameContent } from "./types";

type Letter = { key: string; glyph: string; name: string; hint: string };

export const LETTERS: Letter[] = [
  { key: "alif", glyph: "ا", name: "আলিফ", hint: "একটি সোজা দাগের মতো। কোনো নোকতা নেই।" },
  { key: "ba", glyph: "ب", name: "বা", hint: "নৌকার মতো। নিচে ১টি নোকতা।" },
  { key: "ta", glyph: "ت", name: "তা", hint: "নৌকার মতো। উপরে ২টি নোকতা।" },
  { key: "tha", glyph: "ث", name: "সা", hint: "নৌকার মতো। উপরে ৩টি নোকতা।" },
  { key: "jim", glyph: "ج", name: "জীম", hint: "পেটের ভেতরে ১টি নোকতা।" },
  { key: "hha", glyph: "ح", name: "বড় হা", hint: "জীমের মতো, কিন্তু কোনো নোকতা নেই।" },
  { key: "kha", glyph: "خ", name: "খা", hint: "জীমের মতো, কিন্তু নোকতা উপরে, ১টি।" },
  { key: "dal", glyph: "د", name: "দাল", hint: "ছোট্ট বাঁকা হরফ। কোনো নোকতা নেই।" },
  { key: "dhal", glyph: "ذ", name: "যাল", hint: "দালের মতো। উপরে ১টি নোকতা।" },
  { key: "ra", glyph: "ر", name: "রা", hint: "নিচের দিকে বাঁকা। কোনো নোকতা নেই।" },
  { key: "zay", glyph: "ز", name: "যা", hint: "রা-এর মতো। উপরে ১টি নোকতা।" },
  { key: "sin", glyph: "س", name: "সীন", hint: "তিনটি ছোট দাঁত আছে। কোনো নোকতা নেই।" },
  { key: "shin", glyph: "ش", name: "শীন", hint: "সীনের মতো। উপরে ৩টি নোকতা।" },
  { key: "sad", glyph: "ص", name: "সোয়াদ", hint: "সামনে একটি ডিমের মতো গোল। কোনো নোকতা নেই।" },
  { key: "dad", glyph: "ض", name: "দোয়াদ", hint: "সোয়াদের মতো। উপরে ১টি নোকতা।" },
  { key: "tta", glyph: "ط", name: "তোয়া", hint: "গোলের উপরে একটি খাড়া দাগ। কোনো নোকতা নেই।" },
  { key: "zza", glyph: "ظ", name: "যোয়া", hint: "তোয়া-এর মতো। উপরে ১টি নোকতা।" },
  { key: "ain", glyph: "ع", name: "আইন", hint: "উপরে খোলা মুখ। কোনো নোকতা নেই।" },
  { key: "ghain", glyph: "غ", name: "গাইন", hint: "আইনের মতো। উপরে ১টি নোকতা।" },
  { key: "fa", glyph: "ف", name: "ফা", hint: "ছোট গোল মাথা। উপরে ১টি নোকতা।" },
  { key: "qaf", glyph: "ق", name: "ক্বাফ", hint: "গোল মাথা। উপরে ২টি নোকতা।" },
  { key: "kaf", glyph: "ك", name: "কাফ", hint: "লম্বা হরফ, ভেতরে ছোট একটি চিহ্ন। কোনো নোকতা নেই।" },
  { key: "lam", glyph: "ل", name: "লাম", hint: "লম্বা, নিচে বাঁকা হুকের মতো। কোনো নোকতা নেই।" },
  { key: "mim", glyph: "م", name: "মীম", hint: "ছোট গোল মাথা, নিচে লম্বা লেজ। কোনো নোকতা নেই।" },
  { key: "nun", glyph: "ن", name: "নূন", hint: "বাটির মতো। উপরে ১টি নোকতা।" },
  { key: "waw", glyph: "و", name: "ওয়াও", hint: "গোল মাথা, নিচে বাঁকা লেজ। কোনো নোকতা নেই।" },
  { key: "ha", glyph: "ه", name: "ছোট হা", hint: "ছোট গোল হরফ। কোনো নোকতা নেই।" },
  { key: "ya", glyph: "ي", name: "ইয়া", hint: "হাঁসের মতো বাঁকা। নিচে ২টি নোকতা।" },
];

const BEDS = ["প্রথম বাগান", "দ্বিতীয় বাগান", "তৃতীয় বাগান", "চতুর্থ বাগান"];
const GROUP = 7;

function at(group: Letter[], i: number): Letter {
  const letter = group[i % group.length];
  if (!letter) throw new Error("empty letter group");
  return letter;
}

function lesson(index: number): GameContent {
  const group = LETTERS.slice(index * GROUP, index * GROUP + GROUP);
  // Each question shows the right letter with its two neighbours, in a fixed rotating position.
  const trio = (i: number) => {
    const others = [at(group, i + 1), at(group, i + 2)];
    const answerIndex = i % 3;
    const options = [...others];
    options.splice(answerIndex, 0, at(group, i));
    return { options, answerIndex };
  };
  const rounds: RawRound[] = [0, 2, 4, 6].map((i) => {
    const { options, answerIndex } = trio(i);
    const target = at(group, i);
    return {
      type: "pick",
      id: target.key,
      audio: `letters-p-${target.key}`,
      prompt: `«${target.name}» কোনটি?`,
      say: `${target.name} কোনটি? খুঁজে বের করো।`,
      options: options.map((l) => ({ label: l.name, glyph: l.glyph })),
      answerIndex,
      explain: `এটিই ${target.name}। ${target.hint}`,
    };
  });
  return defineLesson("letters", {
    lessonTitle: BEDS[index] ?? "",
    intro: {
      text: "হরফ বাগানে স্বাগতম! এখানে আরবি হরফগুলো ফুলের মতো ফুটে আছে। চলো, আজ ৭টি হরফ চিনি।",
      image: cover,
      say: "হরফ বাগানে স্বাগতম! এখানে আরবি হরফগুলো ফুলের মতো ফুটে আছে। চলো, আজ সাতটি হরফ চিনি।",
    },
    steps: group.map((l) => ({ id: l.key, audio: `letters-s-${l.key}`, title: l.name, glyph: l.glyph, text: l.hint, say: `এই হরফের নাম ${l.name}। ${l.hint}` })),
    extras: [
      {
        id: "teacher",
        audio: "letters-x-teacher",
        title: "হরফের আসল আওয়াজ",
        emoji: "👂",
        text: "প্রতিটি হরফের নিজস্ব সুন্দর আওয়াজ আছে। ঠিক আওয়াজটি হুজুর, উস্তাযা বা আব্বু-আম্মুর মুখে শুনে শিখে নাও।",
      },
    ],
    playIntro: "নাম শুনে ঠিক হরফটিতে চাপ দাও।",
    rounds,
    quiz: [1, 3, 5, 0].map((i) => {
      const { options, answerIndex } = trio(i);
      const target = at(group, i);
      return {
        audio: "letters-quiz",
        say: "এই হরফটির নাম কী?",
        question: "এই হরফটির নাম কী?",
        glyph: target.glyph,
        options: options.map((l) => l.name),
        answerIndex,
        explain: `এটি ${target.name}। ${target.hint}`,
      };
    }),
    realLife: "এখন কায়দা বা কুরআন শরিফ খুলে আজকের হরফগুলো খুঁজে বের করো, আর আব্বু-আম্মুকে নামগুলো শোনাও!",
  });
}

export const lettersLessons = [0, 1, 2, 3].map(lesson);
