// "ছোট সূরা মুখস্থ" — Al-Ikhlas and Al-Kawthar, ayah by ayah.
// Arabic text: Qur'an (simple script). Recitation: recordings of Shaykh Mahmoud Khalil Al-Husary (muallim),
// bundled in /public/audio/qari. No AI voice ever recites the Qur'an; the Bangla narration reads only the meaning.
// NOTE: transliteration and meanings must be reviewed by an alem before publishing.
import cover from "@/assets/covers/surah.webp";
import { defineLesson, type RawLesson } from "./define";
import type { Citation } from "./types";

type Ayah = Citation & { id: string; file: string };

function surahLesson(key: string, name: string, about: string, ayat: Ayah[], quiz: RawLesson["quiz"]) {
  const first = ayat[0];
  const last = ayat[ayat.length - 1];
  const options = (answer: Ayah | undefined, shift: number) => {
    const list = ayat.map((a) => ({ label: a.transliteration }));
    const index = answer ? ayat.indexOf(answer) : 0;
    // Rotate so the answer is not always in the same place.
    const rotated = [...list.slice(shift), ...list.slice(0, shift)];
    return { options: rotated, answerIndex: (index - shift + list.length) % list.length };
  };
  return defineLesson(key, {
    lessonTitle: `সূরা ${name}`,
    intro: {
      text: `আজ আমরা সূরা ${name} শিখব। ${about} প্রতিটি আয়াত কারী সাহেবের তিলাওয়াতে শুনব, তারপর সাথে সাথে পড়ব।`,
      image: cover,
    },
    steps: [
      {
        id: "bismillah",
        title: "শুরুতে বিসমিল্লাহ",
        emoji: "🌙",
        text: "সূরা শুরু করার আগে আমরা বিসমিল্লাহ পড়ি।",
        say: "সূরা শুরু করার আগে আমরা বিসমিল্লাহ পড়ি। এর অর্থ: পরম করুণাময়, অতি দয়ালু আল্লাহর নামে। তিলাওয়াত শুনতে নিচের বোতামে চাপ দাও।",
        recitation: "qari/001001",
        citation: {
          arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
          transliteration: "বিসমিল্লাহির রাহমানির রাহীম।",
          meaning: "পরম করুণাময়, অতি দয়ালু আল্লাহর নামে।",
          source: "সূরা আল-ফাতিহা ১:১",
        },
      },
      ...ayat.map((a, i) => ({
        id: a.id,
        title: a.transliteration,
        emoji: "📖",
        text: `আয়াত ${["১", "২", "৩", "৪"][i] ?? ""}। তিলাওয়াত শোনো, তারপর ৩ বার নিজে পড়ো।`,
        say: `এই আয়াতের অর্থ: ${a.meaning} তিলাওয়াত শুনতে নিচের বোতামে চাপ দাও, তারপর তিনবার নিজে পড়ো।`,
        recitation: `qari/${a.file}`,
        citation: { arabic: a.arabic, transliteration: a.transliteration, meaning: a.meaning, source: a.source },
      })),
    ],
    extras: [
      {
        id: "tips",
        title: "মুখস্থ করার সহজ উপায়",
        emoji: "💡",
        text: "একটু একটু করে পড়লে সূরা সহজে মনে থাকে।",
        tipEmoji: "🌟",
        tips: ["একটি আয়াত কয়েকবার শুনি।", "না দেখে বলার চেষ্টা করি।", "তারপর পরের আয়াত যোগ করি।", "নামাজে সূরাটি পড়ি।"],
      },
    ],
    playIntro: "আয়াতগুলো টেনে টেনে ঠিক ক্রমে সাজাও। তারপর সবুজ বোতামে চাপ দাও।",
    rounds: [
      { type: "sort", id: "order", title: `সূরা ${name}: আয়াত সাজাই`, stepIds: ayat.map((a) => a.id) },
      { type: "pick", id: "first", prompt: `সূরা ${name}-এর প্রথম আয়াত কোনটি?`, ...options(first, 1), explain: `প্রথম আয়াত: ${first?.transliteration ?? ""}` },
      { type: "pick", id: "last", prompt: `সূরা ${name}-এর শেষ আয়াত কোনটি?`, ...options(last, 2), explain: `শেষ আয়াত: ${last?.transliteration ?? ""}` },
    ],
    quiz,
    realLife: `এখন আব্বু-আম্মুকে সূরা ${name} না দেখে শোনাও, আর আজকের নামাজে এটি পড়ো। জাযাকাল্লাহু খাইরান!`,
  });
}

const ikhlas: Ayah[] = [
  { id: "a1", file: "112001", arabic: "قُلْ هُوَ اللَّهُ أَحَدٌ", transliteration: "কুল হুওয়াল্লাহু আহাদ।", meaning: "বলো, তিনি আল্লাহ, এক।", source: "সূরা আল-ইখলাস ১১২:১" },
  { id: "a2", file: "112002", arabic: "اللَّهُ الصَّمَدُ", transliteration: "আল্লাহুস সামাদ।", meaning: "আল্লাহ কারো মুখাপেক্ষী নন, সবাই তাঁর মুখাপেক্ষী।", source: "সূরা আল-ইখলাস ১১২:২" },
  { id: "a3", file: "112003", arabic: "لَمْ يَلِدْ وَلَمْ يُولَدْ", transliteration: "লাম ইয়ালিদ ওয়া লাম ইউলাদ।", meaning: "তিনি কাউকে জন্ম দেননি, আর তাঁকেও কেউ জন্ম দেয়নি।", source: "সূরা আল-ইখলাস ১১২:৩" },
  { id: "a4", file: "112004", arabic: "وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ", transliteration: "ওয়া লাম ইয়াকুল্লাহূ কুফুওয়ান আহাদ।", meaning: "আর তাঁর সমান কেউ নেই।", source: "সূরা আল-ইখলাস ১১২:৪" },
];

const kawsar: Ayah[] = [
  { id: "a1", file: "108001", arabic: "إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ", transliteration: "ইন্না আ'তাইনাকাল কাওসার।", meaning: "নিশ্চয়ই আমি তোমাকে কাওসার দান করেছি।", source: "সূরা আল-কাওসার ১০৮:১" },
  { id: "a2", file: "108002", arabic: "فَصَلِّ لِرَبِّكَ وَانْحَرْ", transliteration: "ফাসাল্লি লিরাব্বিকা ওয়ানহার।", meaning: "তাই তোমার রবের জন্য সালাত পড়ো ও কুরবানি করো।", source: "সূরা আল-কাওসার ১০৮:২" },
  { id: "a3", file: "108003", arabic: "إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ", transliteration: "ইন্না শানিআকা হুওয়াল আবতার।", meaning: "নিশ্চয়ই তোমার শত্রুই শিকড়-কাটা।", source: "সূরা আল-কাওসার ১০৮:৩" },
];

export const surahLessons = [
  surahLesson("ikhlas", "আল-ইখলাস", "এই সূরায় আল্লাহ নিজের পরিচয় দিয়েছেন: আল্লাহ এক।", ikhlas, [
    { question: "সূরা আল-ইখলাসে কয়টি আয়াত?", options: ["৩টি", "৪টি", "৭টি"], answerIndex: 1, explain: "সূরা আল-ইখলাসে ৪টি আয়াত।" },
    { question: "প্রথম আয়াতের অর্থ কী?", options: ["বলো, তিনি আল্লাহ, এক।", "সব প্রশংসা আল্লাহর।"], answerIndex: 0, explain: "প্রথম আয়াতের অর্থ: বলো, তিনি আল্লাহ, এক।" },
    { question: "আল্লাহর সমান কি কেউ আছে?", options: ["হ্যাঁ, আছে", "না, কেউ নেই"], answerIndex: 1, explain: "আল্লাহর সমান কেউ নেই। শেষ আয়াতে এ কথাই আছে।" },
    { question: "সূরা শুরু করার আগে কী পড়ি?", options: ["বিসমিল্লাহ", "আমীন"], answerIndex: 0, explain: "সূরার শুরুতে বিসমিল্লাহির রাহমানির রাহীম পড়ি।" },
  ]),
  surahLesson("kawsar", "আল-কাওসার", "এটি কুরআনের সবচেয়ে ছোট সূরা।", kawsar, [
    { question: "সূরা আল-কাওসারে কয়টি আয়াত?", options: ["৩টি", "৫টি", "৬টি"], answerIndex: 0, explain: "সূরা আল-কাওসারে ৩টি আয়াত।" },
    { question: "কুরআনের সবচেয়ে ছোট সূরা কোনটি?", options: ["সূরা আল-ইখলাস", "সূরা আল-কাওসার"], answerIndex: 1, explain: "সূরা আল-কাওসার সবচেয়ে ছোট সূরা, মাত্র ৩ আয়াত।" },
    { question: "দ্বিতীয় আয়াতে আল্লাহ কী করতে বলেছেন?", options: ["সালাত পড়তে", "ঘুমাতে"], answerIndex: 0, explain: "আল্লাহ বলেছেন: তোমার রবের জন্য সালাত পড়ো ও কুরবানি করো।" },
  ]),
];
