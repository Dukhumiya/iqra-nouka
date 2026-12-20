// "আল্লাহর নামের তারা" — ten of Allah's beautiful names, five per lesson.
// NOTE: wording, Bangla transliteration and sources must be reviewed by an alem before publishing.
import cover from "@/assets/covers/surah.webp";
import { defineLesson, type RawLesson } from "./define";

type Name = {
  id: string;
  glyph: string;
  title: string;
  meaning: string;
  sentence: string;
  note: string;
};
type Quiz = RawLesson["quiz"][number];

const FATIHA = "সূরা আল-ফাতিহা, ১:৩";
const HASHR_23 = "সূরা আল-হাশর, ৫৯:২৩";
const SHURA = "সূরা আশ-শুরা, ৪২:১১";
const BURUJ = "সূরা আল-বুরুজ, ৮৫:১৪";

const FIRST: Name[] = [
  {
    id: "rahman",
    glyph: "الرَّحْمٰنُ",
    title: "আর-রহমান",
    meaning: "পরম দয়ালু",
    sentence: "আল্লাহ সবাইকে দয়া করেন।",
    note: FATIHA,
  },
  {
    id: "rahim",
    glyph: "الرَّحِيمُ",
    title: "আর-রহিম",
    meaning: "অতি দয়াময়",
    sentence: "আল্লাহর দয়া কখনো শেষ হয় না।",
    note: FATIHA,
  },
  {
    id: "malik",
    glyph: "الْمَلِكُ",
    title: "আল-মালিক",
    meaning: "সবকিছুর মালিক, মহান বাদশাহ",
    sentence: "আকাশ আর পৃথিবী সব আল্লাহর।",
    note: HASHR_23,
  },
  {
    id: "salam",
    glyph: "السَّلَامُ",
    title: "আস-সালাম",
    meaning: "শান্তিদাতা",
    sentence: "আল্লাহ আমাদের শান্তি দেন।",
    note: HASHR_23,
  },
  {
    id: "khaliq",
    glyph: "الْخَالِقُ",
    title: "আল-খালিক",
    meaning: "সৃষ্টিকর্তা",
    sentence: "গাছ, নদী, পাখি, আমাদের সবাইকে আল্লাহ সৃষ্টি করেছেন।",
    note: "সূরা আল-হাশর, ৫৯:২৪",
  },
];

const SECOND: Name[] = [
  {
    id: "razzaq",
    glyph: "الرَّزَّاقُ",
    title: "আর-রায্যাক",
    meaning: "রিযিকদাতা",
    sentence: "আমাদের খাবার, পানি সব আল্লাহ দেন।",
    note: "সূরা আয-যারিয়াত, ৫১:৫৮",
  },
  {
    id: "sami",
    glyph: "السَّمِيعُ",
    title: "আস-সামি'",
    meaning: "সব শোনেন",
    sentence: "আমরা চুপিচুপি দোয়া করলেও আল্লাহ শোনেন।",
    note: SHURA,
  },
  {
    id: "basir",
    glyph: "الْبَصِيرُ",
    title: "আল-বাসির",
    meaning: "সব দেখেন",
    sentence: "আমাদের ভালো কাজ আল্লাহ দেখেন।",
    note: SHURA,
  },
  {
    id: "ghafur",
    glyph: "الْغَفُورُ",
    title: "আল-গাফুর",
    meaning: "অনেক ক্ষমাশীল",
    sentence: "ভুল করলে «আস্তাগফিরুল্লাহ» বলি, আল্লাহ ক্ষমা করেন।",
    note: BURUJ,
  },
  {
    id: "wadud",
    glyph: "الْوَدُودُ",
    title: "আল-ওয়াদুদ",
    meaning: "অনেক ভালোবাসেন",
    sentence: "আল্লাহ ভালো মানুষদের ভালোবাসেন।",
    note: BURUJ,
  },
];

function lesson(
  key: string,
  names: Name[],
  raw: {
    lessonTitle: string;
    intro: string;
    picks: [string, string[]][];
    quiz: Quiz[];
    realLife: string;
  },
) {
  const byId = (id: string) => {
    const name = names.find((n) => n.id === id);
    if (!name) throw new Error(`Unknown name: ${id}`);
    return name;
  };
  return defineLesson(key, {
    lessonTitle: raw.lessonTitle,
    intro: { text: raw.intro, image: cover },
    steps: names.map((n) => ({
      id: n.id,
      glyph: n.glyph,
      title: n.title,
      text: `«${n.title}» মানে: ${n.meaning}। ${n.sentence}`,
      note: n.note,
    })),
    extras: [
      {
        id: "names",
        audio: "asma-x-names",
        title: "সুন্দর নামগুলো",
        emoji: "✨",
        text: "আল্লাহর অনেক সুন্দর নাম আছে। আমরা এই নামগুলো দিয়ে আল্লাহকে ডাকি।",
        citation: {
          arabic: "وَلِلّٰهِ الْأَسْمَاءُ الْحُسْنٰى فَادْعُوهُ بِهَا",
          transliteration: "ওয়া লিল্লাহিল আসমাউল হুসনা ফাদ'উহু বিহা",
          meaning: "আর আল্লাহর আছে সুন্দর সুন্দর নাম, সেই নামগুলো দিয়ে তাঁকে ডাকো।",
          source: "সূরা আল-আ'রাফ, ৭:১৮০",
        },
      },
    ],
    playIntro: "নাম শুনে ঠিক তারাটিতে চাপ দাও।",
    reward: { emoji: "⭐", label: "নামের তারা" },
    rounds: raw.picks.map(([answer, optionIds]) => {
      const name = byId(answer);
      return {
        type: "pick" as const,
        id: answer,
        prompt: `কোন নামের মানে «${name.meaning}»?`,
        options: optionIds.map((id) => ({ label: byId(id).title, glyph: byId(id).glyph })),
        answerIndex: optionIds.indexOf(answer),
        explain: `«${name.title}» মানে ${name.meaning}।`,
      };
    }),
    quiz: raw.quiz,
    realLife: raw.realLife,
  });
}

export const asmaLessons = [
  lesson("asma-1", FIRST, {
    lessonTitle: "প্রথম পাঁচ তারা",
    intro: "রাতের আকাশে তারা জ্বলে। চলো, আল্লাহর পাঁচটি সুন্দর নামের তারা জ্বালাই!",
    picks: [
      ["rahman", ["rahman", "khaliq", "salam"]],
      ["khaliq", ["malik", "khaliq", "rahim"]],
      ["salam", ["rahim", "malik", "salam"]],
    ],
    quiz: [
      {
        question: "আর-রহিম মানে কী?",
        glyph: "الرَّحِيمُ",
        options: ["অতি দয়াময়", "সৃষ্টিকর্তা", "মালিক"],
        answerIndex: 0,
        explain: "«আর-রহিম» মানে অতি দয়াময়।",
      },
      {
        question: "আকাশ আর পৃথিবীর মালিক কে?",
        options: ["আল্লাহ", "মানুষ", "সূর্য"],
        answerIndex: 0,
        explain: "আকাশ আর পৃথিবী সব আল্লাহর। তিনি আল-মালিক।",
      },
      {
        question: "গাছ আর পাখি কে সৃষ্টি করেছেন?",
        options: ["আল্লাহ", "কেউ না", "বাতাস"],
        answerIndex: 0,
        explain: "গাছ, পাখি, সবকিছু আল্লাহ সৃষ্টি করেছেন। তিনি আল-খালিক।",
      },
    ],
    realLife: "আজ কাউকে দয়া দেখাও, আর মনে মনে বলো: আল্লাহ আর-রহমান।",
  }),
  lesson("asma-2", SECOND, {
    lessonTitle: "আরও পাঁচ তারা",
    intro: "আরও পাঁচটি সুন্দর নামের তারা অপেক্ষা করছে। চলো জ্বালাই!",
    picks: [
      ["razzaq", ["razzaq", "basir", "wadud"]],
      ["sami", ["ghafur", "sami", "razzaq"]],
      ["ghafur", ["wadud", "basir", "ghafur"]],
    ],
    quiz: [
      {
        question: "আমাদের খাবার কে দেন?",
        say: "আমাদের খাবার কে দেন? আল্লাহ আর-রায্যাক, দোকান নিজে নিজে, নাকি কেউ না?",
        options: ["আল্লাহ, আর-রায্যাক", "দোকান নিজে নিজে", "কেউ না"],
        answerIndex: 0,
        explain: "আমাদের খাবার আল্লাহ দেন। তিনি আর-রায্যাক।",
      },
      {
        question: "আস-সামি' মানে কী?",
        glyph: "السَّمِيعُ",
        options: ["সব শোনেন", "সব দেখেন", "ক্ষমা করেন"],
        answerIndex: 0,
        explain: "«আস-সামি'» মানে সব শোনেন।",
      },
      {
        question: "ভুল করলে কী বলি?",
        options: ["আস্তাগফিরুল্লাহ", "কিছুই না", "রাগ করি"],
        answerIndex: 0,
        explain: "ভুল করলে বলি আস্তাগফিরুল্লাহ। আল্লাহ ক্ষমা করেন।",
      },
    ],
    realLife: "আজ খাবার খেয়ে বলো «আলহামদুলিল্লাহ», কারণ আল্লাহ আর-রায্যাক।",
  }),
];
