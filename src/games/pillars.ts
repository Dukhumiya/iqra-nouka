// "ইসলামের পাঁচ দরজা" — the five pillars of Islam.
// NOTE: wording, Bangla transliteration and sources must be reviewed by an alem before publishing.
import cover from "@/assets/covers/qibla.webp";
import { defineLesson } from "./define";

export const pillarsLessons = [
  defineLesson("pillars", {
    intro: {
      text: "ইসলাম একটি সুন্দর ঘরের মতো, যা পাঁচটি স্তম্ভের উপর দাঁড়িয়ে আছে। চলো, পাঁচটি দরজা একে একে খুলি!",
      image: cover,
    },
    steps: [
      {
        id: "shahadah",
        emoji: "☝️",
        title: "কালিমার সাক্ষ্য",
        text: "মন থেকে বিশ্বাস করি ও মুখে বলি: আল্লাহ ছাড়া কোনো উপাস্য নেই, মুহাম্মাদ সাল্লাল্লাহু আলাইহি ওয়াসাল্লাম আল্লাহর রাসুল।",
      },
      {
        id: "salah",
        emoji: "🕌",
        title: "সালাত",
        text: "দিনে পাঁচ ওয়াক্ত সালাত আদায় করি। সালাতে আমরা আল্লাহকে স্মরণ করি।",
      },
      {
        id: "zakat",
        emoji: "🎁",
        title: "যাকাত",
        text: "যাদের সম্পদ বেশি, তারা বছরে একবার গরিবদের নির্দিষ্ট একটি অংশ দেয়। এর নাম যাকাত।",
      },
      {
        id: "sawm",
        emoji: "🌙",
        title: "রমজানের রোজা",
        text: "রমজান মাসে বড়রা ভোর থেকে সূর্য ডোবা পর্যন্ত না খেয়ে রোজা রাখে। ছোটরাও ধীরে ধীরে চেষ্টা করে।",
      },
      {
        id: "hajj",
        emoji: "🕋",
        title: "হজ",
        text: "যাদের সামর্থ্য আছে, তারা জীবনে একবার মক্কায় কাবা ঘরে গিয়ে হজ করে।",
        citation: {
          arabic: "بُنِيَ الْإِسْلَامُ عَلَى خَمْسٍ",
          transliteration: "বুনিয়াল ইসলামু আলা খামস",
          meaning: "ইসলাম পাঁচটি বিষয়ের উপর দাঁড়িয়ে আছে।",
          source: "সহিহ মুসলিম, হাদিস ১৬; সহিহ বুখারি, হাদিস ৮, মান: সহিহ",
        },
      },
    ],
    extras: [
      {
        id: "practice",
        title: "আমি কোনটা পারি?",
        emoji: "🌱",
        text: "ছোটরা এখন থেকেই কালিমা বলি, সালাত শিখি, আর সদকা দিই। বড় হয়ে সবগুলো পালন করব, ইনশাআল্লাহ।",
      },
    ],
    playIntro: "এবার পাঁচটি দরজা ঠিক ক্রমে সাজাও।",
    rounds: [
      {
        type: "sort",
        id: "doors",
        title: "পাঁচ দরজা সাজাই",
        stepIds: ["shahadah", "salah", "zakat", "sawm", "hajj"],
      },
      {
        type: "pick",
        id: "daily",
        prompt: "কোনটি আমরা প্রতিদিন পাঁচবার করি?",
        options: [
          { label: "সালাত", emoji: "🕌" },
          { label: "হজ", emoji: "🕋" },
          { label: "যাকাত", emoji: "🎁" },
        ],
        answerIndex: 0,
        explain: "সালাত প্রতিদিন পাঁচ ওয়াক্ত।",
      },
      {
        type: "pick",
        id: "ramadan",
        prompt: "রমজান মাসে বড়রা কী করে?",
        options: [
          { label: "হজ", emoji: "🕋" },
          { label: "রোজা", emoji: "🌙" },
          { label: "যাকাত", emoji: "🎁" },
        ],
        answerIndex: 1,
        explain: "রমজান মাসে রোজা রাখা হয়।",
      },
    ],
    quiz: [
      {
        question: "ইসলামের স্তম্ভ কয়টি?",
        options: ["৫টি", "৬টি", "৩টি"],
        answerIndex: 0,
        explain: "ইসলামের স্তম্ভ ৫টি।",
      },
      {
        question: "হজ করতে কোথায় যাই?",
        options: ["মক্কায়, কাবা ঘরে", "বাজারে", "নদীর ঘাটে"],
        answerIndex: 0,
        explain: "হজ হয় মক্কায়, কাবা ঘরে।",
      },
      {
        question: "গরিবদের সম্পদের নির্দিষ্ট অংশ দেওয়াকে কী বলে?",
        options: ["যাকাত", "সালাত", "হজ"],
        answerIndex: 0,
        explain: "এর নাম যাকাত।",
      },
    ],
    realLife: "আজ এক ওয়াক্ত সালাতে আব্বু বা আম্মুর পাশে দাঁড়াও।",
  }),
];
