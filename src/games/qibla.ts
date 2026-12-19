// "কিবলা খোঁজো" — what the qibla is, then a light 3D scene where the child turns the prayer mat toward it.
// NOTE: wording and the ayah must be reviewed by an alem before publishing.
import cover from "@/assets/covers/qibla.webp";
import { defineLesson } from "./define";

export const qiblaLessons = [
  defineLesson("qibla", {
    intro: {
      text: "নামাজে (সালাতে) আমরা সবাই এক দিকে মুখ করে দাঁড়াই। সেই দিকটির নাম কিবলা। চলো, কিবলা খুঁজে বের করি!",
      image: cover,
    },
    steps: [
      { id: "kaaba", title: "কাবা ঘর", emoji: "🕋", text: "মক্কা শহরে আছে কাবা ঘর। এটি আল্লাহর ঘর।" },
      { id: "what", title: "কিবলা কী?", kind: "ফরজ", emoji: "🧭", text: "নামাজের সময় আমরা কাবা ঘরের দিকে মুখ করে দাঁড়াই। এই দিকটিই কিবলা।", note: "কিবলার দিকে মুখ করা নামাজের একটি ফরজ।" },
      {
        id: "world",
        title: "সবার কিবলা এক",
        emoji: "🌍",
        text: "পৃথিবীর যেখানেই থাকি, সব মুসলিম একই কিবলার দিকে মুখ করি।",
        citation: {
          arabic: "وَحَيْثُ مَا كُنْتُمْ فَوَلُّوا وُجُوهَكُمْ شَطْرَهُ",
          transliteration: "ওয়া হাইসু মা কুনতুম ফাওয়াল্লূ উজূহাকুম শাতরাহ।",
          meaning: "আর তোমরা যেখানেই থাকো, তোমাদের মুখ সেদিকেই ফেরাও।",
          source: "সূরা আল-বাকারা ২:১৪৪ (আয়াতের অংশ)",
        },
      },
      { id: "west", title: "বাংলাদেশ থেকে পশ্চিমে", emoji: "🌇", text: "বাংলাদেশ থেকে কিবলা পশ্চিম দিকে। সূর্য যেদিকে ডোবে, সেটিই পশ্চিম।" },
      { id: "mat", title: "জায়নামাজ বিছাই", emoji: "🌙", text: "জায়নামাজ কিবলার দিকে মুখ করে বিছাই। দিক না জানলে বড়দের জিজ্ঞেস করি, অথবা কম্পাস দেখি।" },
    ],
    playIntro: "তীর বোতামে চাপ দিয়ে জায়নামাজ ঘোরাও। জায়নামাজের মাথা কিবলার দিকে এলে সবুজ বোতামে চাপ দাও।",
    rounds: [
      { type: "qibla", id: "r1", title: "কাবার দিকে ঘোরাও", hint: "জায়নামাজের মাথা কাবা ঘরের দিকে ফেরাও।", target: 90, landmark: "kaaba" },
      { type: "qibla", id: "r2", title: "আবার খুঁজি", hint: "এবার কাবা ঘর অন্য দিকে। জায়নামাজ সেদিকে ফেরাও।", target: 225, landmark: "kaaba" },
      { type: "qibla", id: "r3", title: "সূর্য দেখে কিবলা", hint: "সূর্য পশ্চিমে ডুবছে। বাংলাদেশ থেকে কিবলা পশ্চিমে। জায়নামাজ সেদিকে ফেরাও।", target: 315, landmark: "sunset" },
    ],
    quiz: [
      { question: "নামাজে আমরা কোন দিকে মুখ করি?", options: ["কিবলার দিকে", "যেকোনো দিকে"], answerIndex: 0, explain: "নামাজে আমরা কিবলার দিকে, অর্থাৎ কাবা ঘরের দিকে মুখ করি।" },
      { question: "কাবা ঘর কোন শহরে?", options: ["ঢাকা", "মক্কা", "মদিনা"], answerIndex: 1, explain: "কাবা ঘর মক্কা শহরে।" },
      { question: "বাংলাদেশ থেকে কিবলা কোন দিকে?", options: ["পূর্ব দিকে", "পশ্চিম দিকে"], answerIndex: 1, explain: "বাংলাদেশ থেকে কিবলা পশ্চিম দিকে।" },
      { question: "সূর্য কোন দিকে ডোবে?", options: ["পশ্চিম দিকে", "উত্তর দিকে", "পূর্ব দিকে"], answerIndex: 0, explain: "সূর্য পশ্চিম দিকে ডোবে।" },
    ],
    realLife: "এখন আব্বু-আম্মুকে জিজ্ঞেস করো, তোমাদের ঘরে কিবলা কোন দিকে। তারপর জায়নামাজটি সেদিকে বিছিয়ে দেখাও!",
  }),
];
