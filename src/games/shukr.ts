// "শুকরিয়ার বোতল" — saying alhamdulillah for each blessing.
// NOTE: wording, Bangla transliteration and sources must be reviewed by an alem before publishing.
import cover from "@/assets/covers/food.webp";
import { defineLesson } from "./define";

export const shukrLessons = [
  defineLesson("shukr", {
    intro: {
      text: "আল্লাহ আমাদের কত কিছু দিয়েছেন! প্রতিটি নিয়ামতের জন্য বলি «আলহামদুলিল্লাহ», আর বোতলে একটি আলো জমাই।",
      image: cover,
    },
    steps: [
      {
        id: "water",
        emoji: "💧",
        title: "পানি",
        text: "তেষ্টা পেলে ঠান্ডা পানি পাই। আলহামদুলিল্লাহ!",
      },
      {
        id: "food",
        emoji: "🍚",
        title: "খাবার",
        text: "ভাত, ডাল, ফল, সব আল্লাহর দেওয়া। আলহামদুলিল্লাহ!",
      },
      {
        id: "family",
        emoji: "🏡",
        title: "পরিবার",
        text: "আব্বু, আম্মু, ভাইবোন আমাকে ভালোবাসে। আলহামদুলিল্লাহ!",
      },
      {
        id: "rain",
        emoji: "🌧️",
        title: "বৃষ্টি",
        text: "বৃষ্টিতে ধানক্ষেত সবুজ হয়। আলহামদুলিল্লাহ!",
      },
      {
        id: "sleep",
        emoji: "🌙",
        title: "ঘুম",
        text: "রাতে আরামে ঘুমাই, সকালে নতুন শক্তি পাই। আলহামদুলিল্লাহ!",
        citation: {
          arabic: "لَئِنْ شَكَرْتُمْ لَأَزِيدَنَّكُمْ",
          transliteration: "লাইন শাকারতুম লাআযিদান্নাকুম",
          meaning: "তোমরা যদি কৃতজ্ঞ হও, আমি অবশ্যই তোমাদের আরও বাড়িয়ে দেব।",
          source: "সূরা ইবরাহিম, ১৪:৭",
        },
      },
    ],
    extras: [
      {
        id: "people",
        title: "মানুষকেও ধন্যবাদ",
        emoji: "💐",
        text: "যে আমাদের সাহায্য করে, তাকে বলি «জাযাকাল্লাহু খাইরান»। মানুষকে ধন্যবাদ দেওয়াও আল্লাহর শুকরিয়ার অংশ।",
        citation: {
          arabic: "لَا يَشْكُرُ اللّٰهَ مَنْ لَا يَشْكُرُ النَّاسَ",
          transliteration: "লা ইয়াশকুরুল্লাহা মান লা ইয়াশকুরুন নাস",
          meaning: "যে মানুষের প্রতি কৃতজ্ঞ নয়, সে আল্লাহর প্রতিও কৃতজ্ঞ নয়।",
          source: "সুনান আবু দাউদ, হাদিস ৪৮১১, মান: সহিহ",
        },
      },
    ],
    playIntro: "ঠিক উত্তরে চাপ দাও, আর বোতলে আলো জমাও।",
    reward: { emoji: "✨", label: "শুকরিয়ার আলো" },
    rounds: [
      {
        type: "pick",
        id: "after-food",
        prompt: "খাওয়া শেষে কী বলি?",
        options: [
          { label: "আলহামদুলিল্লাহ", emoji: "🤲" },
          { label: "কিছু বলি না", emoji: "🚫" },
          { label: "আরও চাই", emoji: "🍽️" },
        ],
        answerIndex: 0,
        explain: "খাওয়া শেষে বলি আলহামদুলিল্লাহ।",
      },
      {
        type: "pick",
        id: "gift",
        prompt: "কোনটি আল্লাহর নিয়ামত?",
        options: [
          { label: "বৃষ্টি", emoji: "🌧️" },
          { label: "ঝগড়া", emoji: "💢" },
          { label: "মিথ্যা কথা", emoji: "🗯️" },
        ],
        answerIndex: 0,
        explain: "বৃষ্টি আল্লাহর নিয়ামত।",
      },
      {
        type: "pick",
        id: "helper",
        prompt: "কেউ সাহায্য করলে কী বলি?",
        options: [
          { label: "জাযাকাল্লাহু খাইরান", emoji: "💐" },
          { label: "চুপ থাকি", emoji: "⏸️" },
          { label: "চলে যাই", emoji: "➡️" },
        ],
        answerIndex: 0,
        explain: "বলি জাযাকাল্লাহু খাইরান।",
      },
    ],
    quiz: [
      {
        question: "«আলহামদুলিল্লাহ» মানে কী?",
        options: ["সব প্রশংসা আল্লাহর", "শুরু করছি", "বিদায়"],
        answerIndex: 0,
        explain: "আলহামদুলিল্লাহ মানে সব প্রশংসা আল্লাহর।",
      },
      {
        question: "পানি কে দেন?",
        options: ["আল্লাহ", "কল নিজে নিজে", "কেউ না"],
        answerIndex: 0,
        explain: "পানি আল্লাহর নিয়ামত।",
      },
      {
        question: "কৃতজ্ঞ হলে আল্লাহ কী করেন?",
        options: ["আরও বাড়িয়ে দেন", "কমিয়ে দেন", "কিছুই না"],
        answerIndex: 0,
        explain: "আল্লাহ বলেছেন, কৃতজ্ঞ হলে আরও বাড়িয়ে দেবেন।",
      },
    ],
    realLife: "আজ রাতে পরিবারের সাথে তিনটি নিয়ামতের নাম বলো, প্রতিটির পরে «আলহামদুলিল্লাহ»।",
  }),
];
