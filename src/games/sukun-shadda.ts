// "সুকুন ও তাশদীদের দরজা" — sukun (a stop) and tashdid (a doubled letter).
// NOTE: wording, Bangla transliteration and sources must be reviewed by an alem/qari before publishing.
import cover from "@/assets/covers/letters.webp";
import { defineLesson } from "./define";

export const sukunShaddaLessons = [
  defineLesson("sukun-shadda", {
    intro: {
      text: "সুকুন ও তাশদীদের দরজায় স্বাগতম! আজ দুটি নতুন চিহ্ন চিনব। একটি থামতে বলে, আরেকটি দুবার পড়তে বলে।",
      image: cover,
    },
    steps: [
      {
        id: "sukun",
        title: "সুকুন",
        glyph: "بْ",
        text: "হরফের উপরে ছোট্ট গোল চিহ্নটির নাম সুকুন। সুকুন থাকলে হরফে কোনো হরকত থাকে না। হরফটি থেমে, আগের আওয়াজের সাথে মিলে যায়।",
      },
      {
        id: "sukun-words",
        title: "সুকুনের শব্দ",
        glyph: "شَمْس",
        text: "شَمْس — শামস, মানে সূর্য। بَحْر — বাহর, মানে সাগর। نَجْم — নাজম, মানে তারা। এখানে ম, র আর ম-এ সুকুন আছে।",
        say: "সুকুনের শব্দ। শামস, মানে সূর্য। বাহর, মানে সাগর। নাজম, মানে তারা। এখানে ম, র আর ম-এ সুকুন আছে।",
      },
      {
        id: "shadda",
        title: "তাশদীদ",
        glyph: "بّ",
        text: "হরফের উপরে ছোট্ট দাঁতের মতো চিহ্নটির নাম তাশদীদ। তাশদীদ থাকলে হরফটি দুবার পড়ি।",
      },
      {
        id: "shadda-words",
        title: "তাশদীদের শব্দ",
        glyph: "رَبّ",
        text: "رَبّ — রব্ব, মানে প্রতিপালক। أُمّ — উম্ম, মানে মা। حَجّ — হজ্জ।",
        say: "তাশদীদের শব্দ। রব্ব, মানে প্রতিপালক। উম্ম, মানে মা। আর হজ্জ।",
      },
    ],
    extras: [
      {
        id: "teacher",
        title: "শুনে শুনে শিখি",
        emoji: "📚",
        text: "সুকুন ও তাশদীদের ঠিক উচ্চারণ শিক্ষকের কাছে শুনে শিখতে হবে। শুনে শুনে পড়লে সুন্দর হবে, ইনশাআল্লাহ।",
      },
    ],
    playIntro: "এবার চিহ্ন দেখে ঠিক কার্ডে চাপ দাও।",
    rounds: [
      {
        type: "pick",
        id: "has-sukun",
        prompt: "কোনটিতে সুকুন আছে?",
        options: [
          { label: "নাজম", glyph: "نَجْم" },
          { label: "রব্ব", glyph: "رَبّ" },
          { label: "উম্ম", glyph: "أُمّ" },
        ],
        answerIndex: 0,
        explain: "এটি নাজম, মানে তারা। এখানে জীমের উপরে সুকুন আছে।",
      },
      {
        type: "pick",
        id: "has-shadda",
        prompt: "কোনটিতে তাশদীদ আছে?",
        options: [
          { label: "হজ্জ", glyph: "حَجّ" },
          { label: "শামস", glyph: "شَمْس" },
          { label: "বাহর", glyph: "بَحْر" },
        ],
        answerIndex: 0,
        explain: "এটি হজ্জ। এখানে জীমের উপরে তাশদীদ আছে।",
      },
      {
        type: "pick",
        id: "sukun-sign",
        prompt: "সুকুনের চিহ্ন কোনটি?",
        options: [
          { label: "সুকুন", glyph: "بْ" },
          { label: "তাশদীদ", glyph: "بّ" },
          { label: "যবর", glyph: "بَ" },
          { label: "যের", glyph: "بِ" },
        ],
        answerIndex: 0,
        explain: "এটি সুকুন। সুকুন থাকলে হরফটি থেমে পড়ি।",
      },
      {
        type: "pick",
        id: "shadda-sign",
        prompt: "তাশদীদের চিহ্ন কোনটি?",
        options: [
          { label: "যবর", glyph: "بَ" },
          { label: "তাশদীদ", glyph: "بّ" },
          { label: "সুকুন", glyph: "بْ" },
          { label: "পেশ", glyph: "بُ" },
        ],
        answerIndex: 1,
        explain: "এটি তাশদীদ। তাশদীদ থাকলে হরফটি দুবার পড়ি।",
      },
    ],
    quiz: [
      {
        question: "সুকুন থাকলে হরফে কী থাকে না?",
        options: ["হরকত", "নোকতা", "হরফ"],
        answerIndex: 0,
        explain: "সুকুন থাকলে হরফে কোনো হরকত থাকে না।",
      },
      {
        question: "তাশদীদ থাকলে হরফ কয়বার পড়ি?",
        options: ["১", "২", "৩"],
        answerIndex: 1,
        explain: "তাশদীদ থাকলে হরফটি দুবার পড়ি।",
      },
      {
        question: "এখানে কোন চিহ্নটি আছে?",
        glyph: "رَبّ",
        options: ["সুকুন", "তাশদীদ", "কোনোটিই নয়"],
        answerIndex: 1,
        explain: "এটি রব্ব। বা-এর উপরে তাশদীদ আছে।",
      },
      {
        question: "এই শব্দে কোন চিহ্নটি আছে?",
        glyph: "شَمْس",
        options: ["সুকুন", "তাশদীদ", "কোনোটিই নয়"],
        answerIndex: 0,
        explain: "এটি শামস। মীমের উপরে সুকুন আছে।",
      },
    ],
    realLife:
      "এখন কায়দা বা কুরআন শরিফ খুলে একটি সুকুন আর একটি তাশদীদ খুঁজে বের করো। আব্বু-আম্মু বা শিক্ষককে দেখাও!",
  }),
];
