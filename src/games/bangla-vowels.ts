// NOTE: Bangla spelling, maths, wording and Islamic sources must be reviewed before publishing.
// "স্বরবর্ণের ঘাট" — the eleven Bangla vowels in two lessons, built from one table.
import cover from "@/assets/covers/letters.webp";
import { defineLesson, type RawLesson } from "./define";
import { g, pick, quiz, sort } from "./short";

export const VOWELS = [
  ["o", "অ", "অ-তে অজু। সালাতের আগে অজু করি।"],
  ["aa", "আ", "আ-তে আম। আম মিষ্টি ফল।"],
  ["i", "ই", "ই-তে ইট। ইট দিয়ে ঘর বানানো হয়।"],
  ["ii", "ঈ", "ঈ-তে ঈদ। ঈদের দিন সবাই খুশি।"],
  ["u", "উ", "উ-তে উপহার। উপহার পেলে বলি জাযাকাল্লাহু খাইরান।"],
  ["uu", "ঊ", "ঊ-তে ঊষা। ঊষা মানে ভোরের আলো।"],
  ["ri", "ঋ", "ঋ-তে ঋতু। আমাদের দেশে ছয়টি ঋতু।"],
  ["e", "এ", "এ-তে এক। আল্লাহ এক।"],
  ["oi", "ঐ", "ঐ-তে «ঐ যে»। ঐ যে দূরে মসজিদ!"],
  ["oo", "ও", "ও-তে ওজন। দাঁড়িপাল্লায় ওজন মাপি।"],
  ["ou", "ঔ", "ঔ-তে ঔষধ। অসুখ হলে বড়দের কথামতো ঔষধ খাই।"],
] as const;

const steps = (from: number, to: number): RawLesson["steps"] =>
  VOWELS.slice(from, to).map(([id, letter, text]) => ({ id, glyph: letter, title: letter, text }));

const trace = (id: string) => ({
  id,
  title: "আঙুলে লিখি",
  emoji: "✍️",
  text: "বড় বর্ণটির উপর আঙুল বুলিয়ে বাতাসে একই রকম করে আঁকো। প্রথমে আস্তে, তারপর আরেকবার।",
});

const reward = { emoji: "🌷", label: "বর্ণের ফুল" };
const playIntro = "এবার বর্ণগুলো চিনে দেখাও।";

export const banglaVowelsLessons = [
  defineLesson("bangla-vowels-1", {
    lessonTitle: "অ থেকে ঊ",
    intro: {
      text: "নদীর ঘাটে আজ স্বরবর্ণের মেলা! বাংলায় স্বরবর্ণ এগারোটি। চলো, প্রথম ছয়টি চিনে নিই।",
      image: cover,
    },
    steps: steps(0, 6),
    extras: [trace("trace")],
    playIntro,
    reward,
    rounds: [
      sort("order", "স্বরবর্ণ ক্রমে সাজাই", ["o", "aa", "i", "ii", "u", "uu"]),
      pick("find-aa", "কোনটি «আ»?", [g("আ"), g("অ"), g("ই")], 0, "এটি আ। আ-তে আম।"),
      pick(
        "mango",
        "🥭 আম শব্দটি কোন বর্ণ দিয়ে শুরু?",
        [g("আ"), g("অ"), g("উ")],
        0,
        "আম শুরু হয় আ দিয়ে।",
        "আম শব্দটি কোন বর্ণ দিয়ে শুরু?",
      ),
      pick("find-ii", "কোনটি «ঈ»?", [g("ই"), g("ঈ"), g("উ")], 1, "এটি ঈ। ঈ-তে ঈদ।"),
    ],
    quiz: [
      quiz("স্বরবর্ণের প্রথম বর্ণ কোনটি?", ["অ", "আ", "ক"], 0, "স্বরবর্ণ শুরু হয় অ দিয়ে।"),
      quiz("ঈদ শব্দটি কোন বর্ণ দিয়ে শুরু?", ["ঈ", "ই", "এ"], 0, "ঈদ শুরু হয় ঈ দিয়ে।"),
      quiz("উপহার শব্দটি কোন বর্ণ দিয়ে শুরু?", ["উ", "ঊ", "ও"], 0, "উপহার শুরু হয় উ দিয়ে।"),
    ],
    realLife: "আজ খাতায় বা স্লেটে অ আর আ লিখে আব্বু বা আম্মুকে দেখাও।",
  }),
  defineLesson("bangla-vowels-2", {
    lessonTitle: "ঋ থেকে ঔ",
    intro: { text: "আরও পাঁচটি স্বরবর্ণ নৌকায় চড়ে এসেছে। চলো, চিনে নিই।", image: cover },
    steps: steps(6, 11),
    extras: [trace("trace-2")],
    playIntro,
    reward,
    rounds: [
      sort("order", "স্বরবর্ণ ক্রমে সাজাই", ["ri", "e", "oi", "oo", "ou"]),
      pick("find-oi", "কোনটি «ঐ»?", [g("এ"), g("ঐ"), g("ও")], 1, "এটি ঐ। ঐ যে দূরে মসজিদ!"),
      pick(
        "medicine",
        "💊 ঔষধ শব্দটি কোন বর্ণ দিয়ে শুরু?",
        [g("ও"), g("ঔ"), g("অ")],
        1,
        "ঔষধ শুরু হয় ঔ দিয়ে।",
        "ঔষধ শব্দটি কোন বর্ণ দিয়ে শুরু?",
      ),
      pick("find-ri", "কোনটি «ঋ»?", [g("ঋ"), g("র"), g("ই")], 0, "এটি ঋ। ঋ-তে ঋতু।"),
    ],
    quiz: [
      quiz(
        "বাংলায় স্বরবর্ণ কয়টি?",
        ["এগারোটি", "দশটি", "উনচল্লিশটি"],
        0,
        "বাংলায় স্বরবর্ণ এগারোটি।",
      ),
      quiz("স্বরবর্ণের শেষ বর্ণ কোনটি?", ["ঔ", "ঋ", "অ"], 0, "স্বরবর্ণের শেষ বর্ণ ঔ।"),
      quiz("ঋতু শব্দটি কোন বর্ণ দিয়ে শুরু?", ["ঋ", "র", "ই"], 0, "ঋতু শুরু হয় ঋ দিয়ে।"),
    ],
    realLife: "আজ ঘরে এমন একটি জিনিস খোঁজো, যার নাম স্বরবর্ণ দিয়ে শুরু, যেমন আম বা ইট।",
  }),
];
