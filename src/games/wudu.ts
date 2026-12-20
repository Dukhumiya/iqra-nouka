// "ওযু শিখি" — Hanafi madhhab: 4 fard, with the sunnah steps in their order.
// NOTE: all religious wording and both citations below must be reviewed by an alem before publishing.
import step1 from "@/assets/wudu/step-1.webp";
import step2 from "@/assets/wudu/step-2.webp";
import step3 from "@/assets/wudu/step-3.webp";
import step4 from "@/assets/wudu/step-4.webp";
import step5 from "@/assets/wudu/step-5.webp";
import step6 from "@/assets/wudu/step-6.webp";
import step7 from "@/assets/wudu/step-7.webp";
import step8 from "@/assets/wudu/step-8.webp";
import step9 from "@/assets/wudu/step-9.webp";
import step10 from "@/assets/wudu/step-10.webp";
// Second pictures of the same step, used only to show the movement.
import step3b from "@/assets/wudu/step-3b.webp";
import step4b from "@/assets/wudu/step-4b.webp";
import step5b from "@/assets/wudu/step-5b.webp";
import step6b from "@/assets/wudu/step-6b.webp";
import step7b from "@/assets/wudu/step-7b.webp";
import step8b from "@/assets/wudu/step-8b.webp";
import step9b from "@/assets/wudu/step-9b.webp";
import step10b from "@/assets/wudu/step-10b.webp";
import type { GameContent } from "./types";

/** Washing is shown three times; wiping (masah) of the head and ears only once. */
const thrice = (a: string, b: string) => [a, b, a, b, a, b];


export const wuduContent: GameContent = {
  intro: {
    text: "ওযু করলে আমরা পরিষ্কার হই, আর নামাজের (সালাতের) জন্য তৈরি হই। প্রথমে ধাপগুলো শিখব, তারপর খেলব!",
    audio: "wudu-start",
    image: step3,
  },
  steps: [
    {
      id: "niyyah",
      title: "নিয়ত করি",
      kind: "সুন্নত",
      text: "মনে মনে ভাবি: আমি আল্লাহকে খুশি করার জন্য ওযু করছি।",
      image: step1,
      audio: "wudu-step-1",
    },
    {
      id: "bismillah",
      title: "বিসমিল্লাহ বলি",
      kind: "সুন্নত",
      text: "ওযুর শুরুতে বলি: বিসমিল্লাহ। মানে, আল্লাহর নামে শুরু করছি।",
      image: step2,
      audio: "wudu-step-2",
    },
    {
      id: "hands",
      title: "দুই হাত কবজি পর্যন্ত ধুই",
      kind: "সুন্নত",
      text: "৩ বার ধুই। আঙুলের ফাঁকেও পানি পৌঁছাই।",
      image: step3,
      frames: thrice(step3b, step3),
      audio: "wudu-step-3",
    },
    {
      id: "mouth",
      title: "কুলি করি",
      kind: "সুন্নত",
      text: "ডান হাতে পানি নিয়ে ৩ বার কুলি করি।",
      image: step4,
      frames: thrice(step4b, step4),
      audio: "wudu-step-4",
    },
    {
      id: "nose",
      title: "নাকে পানি দিই",
      kind: "সুন্নত",
      text: "ডান হাতে নাকে পানি দিই, বাম হাতে নাক পরিষ্কার করি। ৩ বার।",
      image: step5,
      frames: thrice(step5b, step5),
      audio: "wudu-step-5",
    },
    {
      id: "face",
      title: "পুরো মুখ ধুই",
      kind: "ফরজ",
      text: "কপাল থেকে থুতনি পর্যন্ত, আর এক কান থেকে অন্য কান পর্যন্ত ধুই।",
      note: "একবার ধোয়া ফরজ, ৩ বার ধোয়া সুন্নত।",
      image: step6,
      frames: thrice(step6b, step6),
      audio: "wudu-step-6",
    },
    {
      id: "arms",
      title: "দুই হাত কনুইসহ ধুই",
      kind: "ফরজ",
      text: "আগে ডান হাত, তারপর বাম হাত। কনুই যেন ভিজে যায়।",
      note: "একবার ধোয়া ফরজ, ৩ বার ধোয়া সুন্নত।",
      image: step7,
      frames: thrice(step7, step7b),
      audio: "wudu-step-7",
    },
    {
      id: "head",
      title: "মাথা মাসেহ করি",
      kind: "ফরজ",
      text: "ভেজা হাতে মাথা মুছি, ১ বার।",
      note: "মাথার চার ভাগের এক ভাগ মাসেহ করা ফরজ, পুরো মাথা মাসেহ করা সুন্নত।",
      image: step8,
      frames: [step8, step8b, step8],
      audio: "wudu-step-8",
    },
    {
      id: "ears",
      title: "কান মাসেহ করি",
      kind: "সুন্নত",
      text: "ভেজা আঙুল দিয়ে দুই কানের ভেতরে আর পেছনে মুছি।",
      image: step9,
      frames: [step9b, step9],
      audio: "wudu-step-9",
    },
    {
      id: "feet",
      title: "দুই পা টাখনুসহ ধুই",
      kind: "ফরজ",
      text: "আগে ডান পা, তারপর বাম পা। আঙুলের ফাঁকেও পানি পৌঁছাই।",
      note: "একবার ধোয়া ফরজ, ৩ বার ধোয়া সুন্নত।",
      image: step10,
      frames: thrice(step10, step10b),
      audio: "wudu-step-10",
    },
  ],
  extras: [
    {
      id: "water",
      title: "পানি বাঁচাই",
      emoji: "💧",
      text: "পানি আল্লাহর নিয়ামত। ওযুর সময় আমরা পানি নষ্ট করি না।",
      tipEmoji: "💧",
      tips: [
        "কল অল্প করে খুলি।",
        "হাত-মুখ ঘষার সময় কল বন্ধ রাখি।",
        "মগ বা বদনায় পানি নিয়েও ওযু করা যায়।",
      ],
      audio: "wudu-water",
      citation: {
        arabic:
          "كَانَ النَّبِيُّ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ يَغْسِلُ – أَوْ كَانَ يَغْتَسِلُ – بِالصَّاعِ إِلَى خَمْسَةِ أَمْدَادٍ، وَيَتَوَضَّأُ بِالْمُدِّ",
        transliteration:
          "কানান-নাবিয়্যু সাল্লাল্লাহু আলাইহি ওয়াসাল্লাম ইয়াগসিলু – আও কানা ইয়াগতাসিলু – বিস-সা‘ই ইলা খামসাতি আমদাদ, ওয়া ইয়াতাওয়াদ্দাউ বিল-মুদ্দ।",
        meaning:
          "নবী সাল্লাল্লাহু আলাইহি ওয়াসাল্লাম এক সা‘ থেকে পাঁচ মুদ্দ পানি দিয়ে গোসল করতেন, আর এক মুদ্দ (খুব অল্প) পানি দিয়ে ওযু করতেন।",
        source: "সহিহ বুখারি, হাদিস ২০১",
      },
    },
    {
      id: "dua",
      title: "ওযুর পরের দোয়া",
      emoji: "🤲",
      text: "ওযু শেষ হলে আমরা এই দোয়াটি পড়ি। আব্বু-আম্মুর সাথে শিখে নাও।",
      audio: "wudu-dua",
      citation: {
        arabic:
          "أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
        transliteration:
          "আশহাদু আল্লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারিকা লাহু, ওয়া আশহাদু আন্না মুহাম্মাদান আবদুহু ওয়া রাসুলুহু।",
        meaning:
          "আমি সাক্ষ্য দিচ্ছি, আল্লাহ ছাড়া কোনো মাবুদ নেই, তিনি এক, তাঁর কোনো শরিক নেই। আর আমি সাক্ষ্য দিচ্ছি, মুহাম্মাদ (সাল্লাল্লাহু আলাইহি ওয়াসাল্লাম) তাঁর বান্দা ও রাসুল।",
        source: "সহিহ মুসলিম, হাদিস ২৩৪",
      },
    },
  ],
  playIntro: {
    text: "ছবিগুলো টেনে টেনে ঠিক ক্রমে সাজাও। তারপর সবুজ বোতামে চাপ দাও।",
    audio: "wudu-play",
  },
  rounds: [
    { type: "sort", id: "first", title: "ওযুর শুরুর ধাপ", stepIds: ["niyyah", "bismillah", "hands", "mouth", "nose"] },
    { type: "sort", id: "last", title: "ওযুর শেষের ধাপ", stepIds: ["face", "arms", "head", "ears", "feet"] },
    { type: "sort", id: "fard", title: "ওযুর চার ফরজ", stepIds: ["face", "arms", "head", "feet"] },
  ],
  quiz: [
    {
      id: "q1",
      question: "ওযুর ফরজ কয়টি?",
      options: ["৩টি", "৪টি", "১০টি"],
      answerIndex: 1,
      explain: "ওযুর ফরজ ৪টি: মুখ ধোয়া, দুই হাত কনুইসহ ধোয়া, মাথা মাসেহ করা, দুই পা টাখনুসহ ধোয়া।",
      audio: "wudu-quiz-1",
    },
    {
      id: "q2",
      question: "ওযু শুরু করার সময় আমরা কী বলি?",
      options: ["বিসমিল্লাহ", "আলহামদুলিল্লাহ", "সুবহানাল্লাহ"],
      answerIndex: 0,
      explain: "ওযুর শুরুতে আমরা বলি: বিসমিল্লাহ।",
      audio: "wudu-quiz-2",
    },
    {
      id: "q3",
      question: "পুরো মুখ ধোয়ার পরে কী করি?",
      options: ["দুই পা ধুই", "দুই হাত কনুইসহ ধুই", "কুলি করি"],
      answerIndex: 1,
      explain: "মুখ ধোয়ার পরে দুই হাত কনুইসহ ধুই।",
      audio: "wudu-quiz-3",
    },
    {
      id: "q4",
      question: "হাত আর পা ধোয়ার সময় কোনটি আগে ধুই?",
      options: ["ডান দিক", "বাম দিক"],
      answerIndex: 0,
      explain: "আমরা ডান দিক থেকে শুরু করি। এটি সুন্নত।",
      audio: "wudu-quiz-4",
    },
    {
      id: "q5",
      question: "ওযুর সময় কল কেমন করে খুলব?",
      options: ["অল্প করে", "অনেক জোরে"],
      answerIndex: 0,
      explain: "কল অল্প করে খুলি, যেন পানি নষ্ট না হয়।",
      audio: "wudu-quiz-5",
    },
  ],
  realLife: {
    text: "এখন আব্বু-আম্মুর সাথে ওযু করে দেখাও। জাযাকাল্লাহু খাইরান!",
    audio: "wudu-real",
  },
};
