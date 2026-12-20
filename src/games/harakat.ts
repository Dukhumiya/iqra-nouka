// "হরকতের বাগান" — the three short vowel marks: jabar, jer, pesh.
// NOTE: wording, Bangla transliteration and sources must be reviewed by an alem/qari before publishing.
import cover from "@/assets/covers/letters.webp";
import { defineLesson } from "./define";

export const harakatLessons = [
  defineLesson("harakat", {
    intro: {
      text: "হরকতের বাগানে স্বাগতম! হরফের উপরে আর নিচে ছোট ছোট চিহ্ন বসে। এদের নাম হরকত। হরকত বলে দেয়, হরফটি কীভাবে পড়ব।",
      image: cover,
    },
    steps: [
      {
        id: "jabar",
        title: "যবর",
        glyph: "بَ",
        text: "হরফের উপরে ছোট্ট একটি দাগ। এর নাম যবর। যবর থাকলে ছোট্ট «আ» আওয়াজ হয়। তাই পড়ি: বা।",
      },
      {
        id: "jer",
        title: "যের",
        glyph: "بِ",
        text: "হরফের নিচে ছোট্ট একটি দাগ। এর নাম যের। যের থাকলে ছোট্ট «ই» আওয়াজ হয়। তাই পড়ি: বি।",
      },
      {
        id: "pesh",
        title: "পেশ",
        glyph: "بُ",
        text: "হরফের উপরে ছোট্ট একটি বাঁকা চিহ্ন। এর নাম পেশ। পেশ থাকলে ছোট্ট «উ» আওয়াজ হয়। তাই পড়ি: বু।",
      },
      {
        id: "ta",
        title: "তা-এর সাথে তিন চিহ্ন",
        glyph: "تَ",
        text: "একই তিন চিহ্ন তা-এর সাথে বসলে: تَ تِ تُ — পড়ি তা, তি, তু।",
        say: "তা-এর সাথে তিন চিহ্ন। একই তিন চিহ্ন তা-এর সাথে বসলে পড়ি: তা, তি, তু।",
      },
      {
        id: "sa",
        title: "সা-এর সাথে তিন চিহ্ন",
        glyph: "ثَ",
        text: "একই তিন চিহ্ন সা-এর সাথে বসলে: ثَ ثِ ثُ — পড়ি সা, সি, সু।",
        say: "সা-এর সাথে তিন চিহ্ন। একই তিন চিহ্ন সা-এর সাথে বসলে পড়ি: সা, সি, সু।",
      },
    ],
    extras: [
      {
        id: "teacher",
        title: "ছোট করে পড়ি",
        emoji: "🌿",
        text: "যবর, যের, পেশ ছোট আর দ্রুত পড়া হয়। লম্বা করে টানা আর হরফের ঠিক আওয়াজ শিক্ষকের কাছে শিখে নিতে হবে, ইনশাআল্লাহ।",
      },
    ],
    playIntro: "এবার চিহ্ন দেখে ঠিক হরফটিতে চাপ দাও।",
    rounds: [
      {
        type: "pick",
        id: "jer",
        prompt: "যের কোনটি?",
        options: [
          { label: "বা", glyph: "بَ" },
          { label: "বি", glyph: "بِ" },
          { label: "বু", glyph: "بُ" },
        ],
        answerIndex: 1,
        explain: "এটি যের। যের হরফের নিচে বসে, আর আমরা পড়ি «বি»।",
      },
      {
        type: "pick",
        id: "tu",
        prompt: "কোনটি «তু»?",
        options: [
          { label: "তা", glyph: "تَ" },
          { label: "তি", glyph: "تِ" },
          { label: "তু", glyph: "تُ" },
        ],
        answerIndex: 2,
        explain: "তা-এর উপরে পেশ আছে, তাই পড়ি «তু»।",
      },
      {
        type: "pick",
        id: "sa",
        prompt: "কোনটি «সা»?",
        options: [
          { label: "সু", glyph: "ثُ" },
          { label: "সি", glyph: "ثِ" },
          { label: "সা", glyph: "ثَ" },
        ],
        answerIndex: 2,
        explain: "সা-এর উপরে যবর আছে, তাই পড়ি «সা»।",
      },
      {
        type: "pick",
        id: "pesh",
        prompt: "কোনটিতে পেশ আছে?",
        options: [
          { label: "বি", glyph: "بِ" },
          { label: "বু", glyph: "بُ" },
          { label: "তা", glyph: "تَ" },
          { label: "সি", glyph: "ثِ" },
        ],
        answerIndex: 1,
        explain: "এখানে বা-এর উপরে পেশ আছে, তাই পড়ি «বু»।",
      },
    ],
    quiz: [
      {
        question: "এটি কী পড়ব?",
        glyph: "بِ",
        options: ["বা", "বি", "বু"],
        answerIndex: 1,
        explain: "বা-এর নিচে যের আছে, তাই পড়ি «বি»।",
      },
      {
        question: "এটি কী পড়ব?",
        glyph: "تُ",
        options: ["তা", "তি", "তু"],
        answerIndex: 2,
        explain: "তা-এর উপরে পেশ আছে, তাই পড়ি «তু»।",
      },
      {
        question: "যবর হরফের কোথায় বসে?",
        options: ["উপরে", "নিচে", "ভেতরে"],
        answerIndex: 0,
        explain: "যবর হরফের উপরে বসে।",
      },
      {
        question: "যের হরফের কোথায় বসে?",
        options: ["নিচে", "উপরে", "পাশে"],
        answerIndex: 0,
        explain: "যের হরফের নিচে বসে।",
      },
    ],
    realLife:
      "এখন কায়দা খুলে যবর, যের আর পেশ খুঁজে বের করো। আব্বু-আম্মু বা শিক্ষককে বা, বি, বু পড়ে শোনাও!",
  }),
];
