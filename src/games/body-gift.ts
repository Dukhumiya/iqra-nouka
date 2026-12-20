// "আমার শরীর আল্লাহর দান" — good deeds with the eyes, ears, hands, feet, speech and heart.
// NOTE: wording, Bangla transliteration and sources must be reviewed by an alem before publishing.
import cover from "@/assets/covers/adab.webp";
import { defineLesson } from "./define";

export const bodyGiftLessons = [
  defineLesson("body-gift", {
    intro: {
      text: "আল্লাহ আমাদের চোখ, কান, হাত, পা আর একটি সুন্দর অন্তর দিয়েছেন। চলো দেখি, এগুলো দিয়ে কী কী ভালো কাজ করা যায়!",
      image: cover,
    },
    steps: [
      {
        id: "eyes",
        emoji: "👁️",
        title: "চোখ",
        text: "চোখ দিয়ে আল্লাহর সুন্দর সৃষ্টি দেখি, কুরআন দেখি। আলহামদুলিল্লাহ!",
      },
      {
        id: "ears",
        emoji: "👂",
        title: "কান",
        text: "কান দিয়ে আজান শুনি, ভালো কথা শুনি। আলহামদুলিল্লাহ!",
      },
      {
        id: "hands",
        emoji: "👐",
        title: "হাত",
        text: "হাত দিয়ে আম্মুকে সাহায্য করি, ডান হাতে খাই। আলহামদুলিল্লাহ!",
      },
      {
        id: "feet",
        emoji: "🦶",
        title: "পা",
        text: "পা দিয়ে মসজিদে যাই, বন্ধুর কাছে যাই। আলহামদুলিল্লাহ!",
      },
      {
        id: "speech",
        emoji: "💬",
        title: "কথা",
        text: "মুখের কথায় সালাম দিই, সত্য বলি। আলহামদুলিল্লাহ!",
      },
      {
        id: "heart",
        emoji: "❤️",
        title: "অন্তর",
        text: "অন্তর দিয়ে আল্লাহকে ভালোবাসি, সবার ভালো চাই। আলহামদুলিল্লাহ!",
        citation: {
          arabic:
            "وَجَعَلَ لَكُمُ السَّمْعَ وَالْأَبْصَارَ وَالْأَفْئِدَةَ لَعَلَّكُمْ تَشْكُرُونَ",
          transliteration:
            "ওয়া জাআলা লাকুমুস সাম'আ ওয়াল আবসারা ওয়াল আফইদাতা লাআল্লাকুম তাশকুরুন",
          meaning:
            "আর তিনি তোমাদের দিয়েছেন শোনার শক্তি, দেখার শক্তি ও অন্তর, যাতে তোমরা কৃতজ্ঞ হও।",
          source: "সূরা আন-নাহল, ১৬:৭৮",
        },
      },
    ],
    extras: [
      {
        id: "care",
        title: "শরীরের যত্ন",
        emoji: "🪥",
        text: "শরীর আল্লাহর আমানত। তাই দাঁত মাজি, পরিষ্কার থাকি, সময়মতো ঘুমাই।",
      },
    ],
    playIntro: "কোন অঙ্গ দিয়ে কোন ভালো কাজ? ঠিকটিতে চাপ দাও।",
    rounds: [
      {
        type: "pick",
        id: "adhan",
        prompt: "আজান শুনি কী দিয়ে?",
        options: [
          { label: "কান", emoji: "👂" },
          { label: "পা", emoji: "🦶" },
          { label: "হাত", emoji: "👐" },
        ],
        answerIndex: 0,
        explain: "আজান শুনি কান দিয়ে।",
      },
      {
        type: "pick",
        id: "masjid",
        prompt: "মসজিদে যাই কী দিয়ে?",
        options: [
          { label: "চোখ", emoji: "👁️" },
          { label: "পা", emoji: "🦶" },
          { label: "কান", emoji: "👂" },
        ],
        answerIndex: 1,
        explain: "পা দিয়ে হেঁটে মসজিদে যাই।",
      },
      {
        type: "pick",
        id: "help",
        prompt: "আম্মুকে সাহায্য করি কী দিয়ে?",
        options: [
          { label: "কান", emoji: "👂" },
          { label: "চোখ", emoji: "👁️" },
          { label: "হাত", emoji: "👐" },
        ],
        answerIndex: 2,
        explain: "হাত দিয়ে সাহায্য করি।",
      },
    ],
    quiz: [
      {
        question: "কোন হাতে খাই?",
        options: ["ডান হাতে", "বাম হাতে", "যেকোনো হাতে"],
        answerIndex: 0,
        explain: "আমরা ডান হাতে খাই।",
      },
      {
        question: "আমাদের শরীর কে দিয়েছেন?",
        options: ["আল্লাহ", "কেউ না", "দোকান"],
        answerIndex: 0,
        explain: "শরীর আল্লাহর দান।",
      },
      {
        question: "মুখ দিয়ে কোন কাজটি ভালো?",
        options: ["সত্য বলা", "মিথ্যা বলা", "ঝগড়া করা"],
        answerIndex: 0,
        explain: "আমরা সবসময় সত্য বলি।",
      },
    ],
    realLife: "আজ হাত দিয়ে ঘরের একটি কাজে সাহায্য করো, আর বলো «আলহামদুলিল্লাহ»।",
  }),
];
