// "আমার নামাজ" — Hanafi madhhab. The pictures show a boy; girls' postures differ slightly (see the extra card).
// NOTE: all religious wording and the ayah below must be reviewed by an alem before publishing.
import niyyah from "@/assets/namaz/niyyah.webp";
import takbir from "@/assets/namaz/takbir.webp";
import qiyam from "@/assets/namaz/qiyam.webp";
import ruku from "@/assets/namaz/ruku.webp";
import stand from "@/assets/namaz/stand.webp";
import sajdah from "@/assets/namaz/sajdah.webp";
import sit from "@/assets/namaz/sit.webp";
import salam from "@/assets/namaz/salam.webp";
// In-between pictures, used only to show the movement from one posture to the next.
import takbirMid from "@/assets/namaz/takbir-mid.webp";
import rukuMid from "@/assets/namaz/ruku-mid.webp";
import sajdahMid from "@/assets/namaz/sajdah-mid.webp";
import salamCenter from "@/assets/namaz/salam-center.webp";
import salamLeft from "@/assets/namaz/salam-left.webp";
import { defineLesson } from "./define";

export const namazLessons = [
  defineLesson("namaz", {
    intro: {
      text: "নামাজ (সালাত) হলো আল্লাহর সাথে কথা বলা। চলো, দুই রাকাত নামাজের ধাপগুলো শিখি!",
      image: qiyam,
    },
    steps: [
      {
        id: "niyyah",
        title: "কিবলার দিকে দাঁড়াই, নিয়ত করি",
        kind: "ফরজ",
        text: "ওযু করে, পরিষ্কার কাপড়ে, পরিষ্কার জায়গায় কিবলার দিকে দাঁড়াই। মনে মনে ভাবি: আমি আল্লাহর জন্য নামাজ পড়ছি।",
        image: niyyah,
      },
      {
        id: "takbir",
        title: "আল্লাহু আকবার বলি",
        kind: "ফরজ",
        text: "দুই হাত কান পর্যন্ত তুলে বলি: আল্লাহু আকবার। মানে, আল্লাহ সবচেয়ে বড়।",
        note: "«আল্লাহু আকবার» বলে নামাজ শুরু করা ফরজ, হাত তোলা সুন্নত।",
        image: takbir,
        frames: [niyyah, takbirMid, takbir],
      },
      {
        id: "qiyam",
        title: "দাঁড়িয়ে সূরা পড়ি",
        kind: "ফরজ",
        text: "হাত বেঁধে দাঁড়াই। প্রথমে সানা, তারপর সূরা ফাতিহা, তারপর আরেকটি ছোট সূরা পড়ি।",
        note: "দাঁড়ানো ও কুরআন পড়া ফরজ। সূরা ফাতিহা পড়া ওয়াজিব, সানা পড়া সুন্নত।",
        image: qiyam,
        frames: [takbir, takbirMid, qiyam],
      },
      {
        id: "ruku",
        title: "রুকু করি",
        kind: "ফরজ",
        text: "আল্লাহু আকবার বলে ঝুঁকে দুই হাঁটু ধরি, পিঠ সোজা রাখি। ৩ বার বলি: সুবহানা রাব্বিয়াল আযীম।",
        note: "রুকু করা ফরজ, তাসবিহ পড়া সুন্নত।",
        image: ruku,
        frames: [stand, rukuMid, ruku],
      },
      {
        id: "qawmah",
        title: "সোজা হয়ে দাঁড়াই",
        kind: "ওয়াজিব",
        text: "রুকু থেকে উঠতে উঠতে বলি: সামিআল্লাহু লিমান হামিদাহ। সোজা হয়ে বলি: রাব্বানা লাকাল হামদ।",
        image: stand,
        frames: [ruku, rukuMid, stand],
      },
      {
        id: "sajdah",
        title: "সিজদা করি",
        kind: "ফরজ",
        text: "আল্লাহু আকবার বলে কপাল ও নাক মাটিতে রাখি। ৩ বার বলি: সুবহানা রাব্বিয়াল আ'লা।",
        note: "সিজদা করা ফরজ, তাসবিহ পড়া সুন্নত।",
        image: sajdah,
        frames: [stand, sajdahMid, sajdah],
      },
      {
        id: "jalsa",
        title: "দুই সিজদার মাঝে বসি",
        kind: "ওয়াজিব",
        text: "আল্লাহু আকবার বলে উঠে সোজা হয়ে একটু বসি।",
        image: sit,
        frames: [sajdah, sajdahMid, sit],
      },
      {
        id: "sajdah2",
        title: "আরেকটি সিজদা করি",
        kind: "ফরজ",
        text: "আবার সিজদা করি। প্রতি রাকাতে দুটি সিজদা। তারপর দাঁড়িয়ে দ্বিতীয় রাকাত একইভাবে পড়ি।",
        image: sajdah,
        frames: [sit, sajdahMid, sajdah],
      },
      {
        id: "qadah",
        title: "শেষ বৈঠকে বসি",
        kind: "ফরজ",
        text: "শেষ রাকাতের দুই সিজদার পরে বসি। আত্তাহিয়্যাতু, তারপর দরুদ, তারপর দোয়া পড়ি।",
        note: "শেষ বৈঠকে বসা ফরজ, আত্তাহিয়্যাতু পড়া ওয়াজিব।",
        image: sit,
        frames: [sajdah, sajdahMid, sit],
      },
      {
        id: "salam",
        title: "সালাম ফিরাই",
        kind: "ওয়াজিব",
        text: "প্রথমে ডানে, তারপর বামে মুখ ফিরিয়ে বলি: আসসালামু আলাইকুম ওয়া রাহমাতুল্লাহ।",
        image: salam,
        frames: [salamCenter, salam, salamCenter, salamLeft],
      },
    ],
    extras: [
      {
        id: "five",
        title: "দিনে পাঁচ ওয়াক্ত নামাজ",
        emoji: "🕌",
        text: "আল্লাহ আমাদের দিনে পাঁচবার নামাজ পড়তে বলেছেন।",
        tipEmoji: "🕰️",
        tips: ["ফজর: ভোরে, ২ রাকাত ফরজ", "যোহর: দুপুরে, ৪ রাকাত ফরজ", "আসর: বিকেলে, ৪ রাকাত ফরজ", "মাগরিব: সূর্য ডোবার পরে, ৩ রাকাত ফরজ", "ইশা: রাতে, ৪ রাকাত ফরজ"],
        citation: {
          arabic: "وَأَقِمِ الصَّلَاةَ لِذِكْرِي",
          transliteration: "ওয়া আকিমিস সালাতা লিযিকরী।",
          meaning: "আর আমাকে স্মরণ করার জন্য সালাত কায়েম করো।",
          source: "সূরা ত্ব-হা ২০:১৪ (আয়াতের অংশ)",
        },
      },
      {
        id: "girls",
        title: "ছেলে ও মেয়ের নামাজ",
        emoji: "🌷",
        text: "ছবিতে একটি ছেলের নামাজ দেখানো হয়েছে। মেয়েদের দাঁড়ানো, রুকু ও সিজদার ভঙ্গি একটু আলাদা। আম্মু তোমাকে সুন্দর করে দেখিয়ে দেবেন।",
      },
    ],
    playIntro: "ছবিগুলো টেনে টেনে ঠিক ক্রমে সাজাও। তারপর সবুজ বোতামে চাপ দাও।",
    rounds: [
      { type: "sort", id: "start", title: "নামাজের শুরু", stepIds: ["niyyah", "takbir", "qiyam", "ruku"] },
      { type: "sort", id: "middle", title: "রুকুর পরে", stepIds: ["ruku", "qawmah", "sajdah", "jalsa"] },
      { type: "sort", id: "whole", title: "শুরু থেকে শেষ", stepIds: ["takbir", "qiyam", "ruku", "sajdah", "salam"] },
    ],
    quiz: [
      { question: "দিনে কয় ওয়াক্ত নামাজ ফরজ?", options: ["৩ ওয়াক্ত", "৫ ওয়াক্ত", "৭ ওয়াক্ত"], answerIndex: 1, explain: "ফজর, যোহর, আসর, মাগরিব ও ইশা: মোট ৫ ওয়াক্ত।" },
      { question: "নামাজ শুরু করার সময় কী বলি?", options: ["আল্লাহু আকবার", "আলহামদুলিল্লাহ", "আমীন"], answerIndex: 0, explain: "«আল্লাহু আকবার» বলে নামাজ শুরু করি।" },
      { question: "রুকুতে কী পড়ি?", options: ["সুবহানা রাব্বিয়াল আ'লা", "সুবহানা রাব্বিয়াল আযীম"], answerIndex: 1, explain: "রুকুতে পড়ি: সুবহানা রাব্বিয়াল আযীম।" },
      { question: "সিজদায় কী পড়ি?", options: ["সুবহানা রাব্বিয়াল আ'লা", "সুবহানা রাব্বিয়াল আযীম"], answerIndex: 0, explain: "সিজদায় পড়ি: সুবহানা রাব্বিয়াল আ'লা।" },
      { question: "নামাজ কী দিয়ে শেষ করি?", options: ["রুকু দিয়ে", "সালাম দিয়ে", "সিজদা দিয়ে"], answerIndex: 1, explain: "ডানে ও বামে সালাম ফিরিয়ে নামাজ শেষ করি।" },
    ],
    realLife: "এখন আব্বু-আম্মুর পাশে দাঁড়িয়ে দুই রাকাত নামাজ পড়ে দেখাও। জাযাকাল্লাহু খাইরান!",
  }),
];
