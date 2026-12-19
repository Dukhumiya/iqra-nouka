// "সদকার বাক্স" — sadaqah is more than money. Each right answer drops a coin into the box.
// Sources checked against the books: Tirmidhi 1956 (sahih), Bukhari 2989.
// NOTE: wording, transliteration and meanings must be reviewed by an alem before publishing.
import cover from "@/assets/covers/sadaqah.webp";
import { defineLesson } from "./define";

const BUKHARI_2989 = "সহিহ বুখারি, হাদিস ২৯৮৯ (হাদিসের অংশ)";

export const sadaqahLessons = [
  defineLesson("sadaqah", {
    intro: {
      text: "আল্লাহকে খুশি করার জন্য কাউকে কিছু দেওয়া বা কারো উপকার করাকে সদকা বলে। চলো, সদকার বাক্স ভরি!",
      image: cover,
    },
    steps: [
      { id: "give", title: "যার দরকার তাকে দিই", emoji: "🍚", text: "যার খাবার, কাপড় বা টাকা দরকার, তাকে নিজের জিনিস থেকে দিই।" },
      {
        id: "smile",
        title: "হাসিমুখও সদকা",
        emoji: "🌼",
        text: "কারো সাথে হাসিমুখে দেখা করলেও সদকার সওয়াব পাই।",
        citation: {
          arabic: "تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ",
          transliteration: "তাবাসসুমুকা ফী ওয়াজহি আখীকা লাকা সাদাকাহ।",
          meaning: "তোমার ভাইয়ের সামনে তোমার হাসিমুখ তোমার জন্য সদকা।",
          source: "জামে তিরমিযি, হাদিস ১৯৫৬ (হাদিসের অংশ)",
        },
      },
      {
        id: "word",
        title: "ভালো কথাও সদকা",
        emoji: "💬",
        text: "কাউকে সুন্দর, মিষ্টি কথা বললে সেটিও সদকা।",
        citation: { arabic: "وَالْكَلِمَةُ الطَّيِّبَةُ صَدَقَةٌ", transliteration: "ওয়াল কালিমাতুত তায়্যিবাতু সাদাকাহ।", meaning: "আর ভালো কথা বলাও সদকা।", source: BUKHARI_2989 },
      },
      {
        id: "road",
        title: "রাস্তা থেকে কষ্টের জিনিস সরাই",
        emoji: "🪨",
        text: "রাস্তায় কাঁটা, পাথর বা ময়লা দেখলে সরিয়ে দিই। এটিও সদকা।",
        citation: { arabic: "وَيُمِيطُ الأَذَى عَنِ الطَّرِيقِ صَدَقَةٌ", transliteration: "ওয়া ইউমীতুল আযা আনিত তারীকি সাদাকাহ।", meaning: "আর রাস্তা থেকে কষ্টদায়ক জিনিস সরিয়ে দেওয়াও সদকা।", source: BUKHARI_2989 },
      },
      { id: "help", title: "অন্যকে সাহায্য করি", emoji: "🤝", text: "কারো ভারী জিনিস তুলে দিই, আম্মুর কাজে হাত লাগাই। সাহায্য করাও সদকা।", note: BUKHARI_2989 },
    ],
    extras: [
      {
        id: "box",
        title: "নিজের সদকার বাক্স বানাই",
        emoji: "🎁",
        text: "একটি ছোট কৌটা বা বাক্সকে নিজের সদকার বাক্স বানাতে পারো।",
        tipEmoji: "🪙",
        tips: ["যখন পারি, বাক্সে কিছু টাকা রাখি।", "বাক্স ভরলে আব্বু-আম্মুর সাথে গিয়ে যার দরকার তাকে দিই।", "দেওয়ার সময় হাসিমুখে দিই।"],
      },
    ],
    playIntro: "কোনটি সদকা? ঠিক ছবিতে চাপ দাও। প্রতিবার ঠিক হলে বাক্সে একটি পয়সা জমবে!",
    reward: { emoji: "🪙", label: "সদকার বাক্স" },
    rounds: [
      {
        type: "pick",
        id: "food",
        prompt: "পাশের বাসার দাদু আজ কিছু খাননি। কোনটি সদকা?",
        options: [
          { label: "তাঁকে খাবার দিয়ে আসি", emoji: "🍚" },
          { label: "নিজে সব খেয়ে ফেলি", emoji: "🍽️" },
        ],
        answerIndex: 0,
        explain: "যার দরকার, তাকে খাবার দেওয়া সদকা।",
      },
      {
        type: "pick",
        id: "road",
        prompt: "রাস্তায় একটি কাঁটাওয়ালা ডাল পড়ে আছে। কোনটি সদকা?",
        options: [
          { label: "লাফিয়ে পার হয়ে যাই", emoji: "👣" },
          { label: "ডালটি সরিয়ে দিই", emoji: "🌿" },
          { label: "আরেকটি ডাল ফেলি", emoji: "🪵" },
        ],
        answerIndex: 1,
        explain: "রাস্তা থেকে কষ্টদায়ক জিনিস সরিয়ে দেওয়া সদকা।",
      },
      {
        type: "pick",
        id: "word",
        prompt: "তোমার বন্ধুর মন খারাপ। কোনটি সদকা?",
        options: [
          { label: "তাকে খেপাই", emoji: "⚡" },
          { label: "চুপ করে চলে যাই", emoji: "👣" },
          { label: "মিষ্টি করে কথা বলি", emoji: "💬" },
        ],
        answerIndex: 2,
        explain: "ভালো কথা বলাও সদকা।",
      },
      {
        type: "pick",
        id: "help",
        prompt: "আম্মু বাজারের ভারী ব্যাগ নিয়ে আসছেন। কোনটি সদকা?",
        options: [
          { label: "ব্যাগ ধরতে সাহায্য করি", emoji: "🤝" },
          { label: "বসে বসে দেখি", emoji: "🪑" },
        ],
        answerIndex: 0,
        explain: "অন্যকে সাহায্য করাও সদকা।",
      },
    ],
    quiz: [
      { question: "সদকা কাকে খুশি করার জন্য দিই?", options: ["আল্লাহকে", "নিজের নাম করার জন্য"], answerIndex: 0, explain: "সদকা শুধু আল্লাহকে খুশি করার জন্য দিই।" },
      { question: "হাসিমুখে কথা বলা কি সদকা?", options: ["হ্যাঁ", "না"], answerIndex: 0, explain: "হ্যাঁ! নবীজি বলেছেন, হাসিমুখও সদকা।" },
      { question: "কোনটি সদকা?", options: ["রাস্তায় ময়লা ফেলা", "রাস্তার কাঁটা সরানো"], answerIndex: 1, explain: "রাস্তা থেকে কষ্টদায়ক জিনিস সরানো সদকা।" },
      { question: "সদকা কি শুধু টাকা দিয়েই হয়?", options: ["হ্যাঁ, শুধু টাকা", "না, ভালো কাজও সদকা"], answerIndex: 1, explain: "ভালো কথা, সাহায্য, হাসিমুখ, এ সবই সদকা।" },
    ],
    realLife: "এখন আব্বু-আম্মুর সাথে একটি সদকার বাক্স বানাও, আর আজ অন্তত একজনকে সাহায্য করো। জাযাকাল্লাহু খাইরান!",
  }),
];
