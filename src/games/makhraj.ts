// "আওয়াজ কোথা থেকে" — three broad places a letter's sound comes from: throat, lips, tongue.
// No picture of a mouth or body: only letters and three coloured boxes.
// NOTE: wording, Bangla transliteration and sources must be reviewed by an alem/qari before publishing.
import cover from "@/assets/covers/letters.webp";
import { defineLesson, type RawRound } from "./define";

const ZONES = [
  { label: "গলা", emoji: "🟩" },
  { label: "ঠোঁট", emoji: "🟨" },
  { label: "জিহ্বা", emoji: "🟦" },
];
const NAMES = ZONES.map((z) => z.label);

function zoneIndex(zone: string): number {
  const index = NAMES.indexOf(zone);
  if (index < 0) throw new Error(`unknown zone ${zone}`);
  return index;
}

// Explanations name the letter in Bangla, so the narrator never has to read Arabic script.
const explain = (name: string, zone: string) => `${name} হরফের আওয়াজ ${zone} থেকে ওঠে।`;

function pick(id: string, glyph: string, name: string, zone: string): RawRound {
  return {
    type: "pick",
    id,
    prompt: `${glyph} হরফের আওয়াজ কোথা থেকে ওঠে?`,
    say: `${name} হরফের আওয়াজ কোথা থেকে ওঠে?`,
    options: ZONES,
    answerIndex: zoneIndex(zone),
    explain: explain(name, zone),
  };
}

function ask(glyph: string, name: string, zone: string) {
  return {
    question: "এই হরফের আওয়াজ কোথা থেকে ওঠে?",
    glyph,
    options: NAMES,
    answerIndex: zoneIndex(zone),
    explain: explain(name, zone),
  };
}

export const makhrajLessons = [
  defineLesson("makhraj", {
    intro: {
      text: "প্রতিটি হরফের আওয়াজ একটি নির্দিষ্ট জায়গা থেকে ওঠে। এই জায়গাকে বলে মাখরাজ। চলো, আজ তিনটি বড় জায়গা চিনি: গলা, ঠোঁট আর জিহ্বা।",
      image: cover,
    },
    steps: [
      {
        id: "intro",
        title: "আওয়াজের জায়গা",
        glyph: "ء",
        text: "প্রতিটি হরফের আওয়াজের নিজের জায়গা আছে। ঠিক আওয়াজটি ক্বারী বা শিক্ষকের কাছে শুনে শিখতে হবে।",
      },
      {
        id: "throat",
        title: "গলার হরফ",
        glyph: "ع",
        text: "এই হরফগুলোর আওয়াজ গলা থেকে ওঠে: ء ه ع ح غ خ।",
        say: "গলার হরফ। এই হরফগুলোর আওয়াজ গলা থেকে ওঠে: হামযা, ছোট হা, আইন, বড় হা, গাইন আর খা।",
      },
      {
        id: "lips",
        title: "ঠোঁটের হরফ",
        glyph: "ب",
        text: "এই হরফগুলোর আওয়াজ ঠোঁট থেকে ওঠে: ب م و।",
        say: "ঠোঁটের হরফ। এই হরফগুলোর আওয়াজ ঠোঁট থেকে ওঠে: বা, মীম আর ওয়াও।",
      },
      {
        id: "tongue",
        title: "জিহ্বার হরফ",
        glyph: "ت",
        text: "অনেক হরফের আওয়াজ জিহ্বা থেকে ওঠে। যেমন: ت د ر ل ن। আরও আছে।",
        say: "জিহ্বার হরফ। অনেক হরফের আওয়াজ জিহ্বা থেকে ওঠে। যেমন: তা, দাল, রা, লাম আর নূন। আরও আছে।",
      },
    ],
    extras: [
      {
        id: "teacher",
        title: "দেখে ও শুনে শিখি",
        emoji: "📚",
        text: "নিজে নিজে অনুমান করে নয়। শিক্ষকের মুখ দেখে আর শুনে অনুশীলন করো। ধীরে ধীরে সুন্দর হবে, ইনশাআল্লাহ।",
      },
    ],
    playIntro: "হরফ দেখে বলো, আওয়াজটি কোন ঘর থেকে ওঠে: গলা, ঠোঁট, নাকি জিহ্বা?",
    rounds: [
      pick("ba", "ب", "বা", "ঠোঁট"),
      pick("ain", "ع", "আইন", "গলা"),
      pick("mim", "م", "মীম", "ঠোঁট"),
      pick("hha", "ح", "বড় হা", "গলা"),
      pick("ta", "ت", "তা", "জিহ্বা"),
    ],
    quiz: [
      ask("ه", "ছোট হা", "গলা"),
      ask("و", "ওয়াও", "ঠোঁট"),
      ask("د", "দাল", "জিহ্বা"),
      {
        question: "সঠিক আওয়াজ কার কাছে শিখব?",
        options: ["ক্বারী বা শিক্ষক", "নিজে নিজে", "ছোট ভাইয়ের কাছে"],
        answerIndex: 0,
        explain: "সঠিক আওয়াজ ক্বারী বা শিক্ষকের কাছে শুনে শিখতে হয়।",
      },
    ],
    realLife:
      "এখন শিক্ষক বা আব্বু-আম্মুর কাছে একটি গলার হরফ আর একটি ঠোঁটের হরফের আওয়াজ শুনে নাও, তারপর তাঁদের সাথে বলো!",
  }),
];
