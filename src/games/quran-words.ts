// "কুরআনের চেনা শব্দ" — eight words that appear in the Qur'an, each with the ayah where it is found.
// Only the single word is shown, never a full ayah; no recitation clip is used.
// NOTE: wording, Bangla transliteration and sources must be reviewed by an alem/qari before publishing.
import cover from "@/assets/covers/letters.webp";
import { defineLesson, type RawRound } from "./define";

type Word = { id: string; glyph: string; name: string; meaning: string; source: string };

const WORDS: Word[] = [
  { id: "nur", glyph: "نُور", name: "নূর", meaning: "আলো", source: "সূরা আন-নূর ২৪:৩৫" },
  { id: "maa", glyph: "مَاء", name: "মা-উ", meaning: "পানি", source: "সূরা আল-আম্বিয়া ২১:৩০" },
  { id: "shams", glyph: "شَمْس", name: "শামস", meaning: "সূর্য", source: "সূরা আশ-শামস ৯১:১" },
  { id: "qamar", glyph: "قَمَر", name: "ক্বামার", meaning: "চাঁদ", source: "সূরা আশ-শামস ৯১:২" },
  { id: "najm", glyph: "نَجْم", name: "নাজম", meaning: "তারা", source: "সূরা আন-নাজম ৫৩:১" },
  { id: "bayt", glyph: "بَيْت", name: "বাইত", meaning: "ঘর", source: "সূরা কুরাইশ ১০৬:৩" },
  { id: "qalam", glyph: "قَلَم", name: "ক্বালাম", meaning: "কলম", source: "সূরা আল-আলাক ৯৬:৪" },
  { id: "bahr", glyph: "بَحْر", name: "বাহর", meaning: "সাগর", source: "সূরা আল-বাকারা ২:১৬৪" },
];

function word(id: string): Word {
  const found = WORDS.find((w) => w.id === id);
  if (!found) throw new Error(`unknown word ${id}`);
  return found;
}

const explain = (w: Word) => `এটি ${w.name}। মানে ${w.meaning}।`;

function pick(answer: string, ids: string[]): RawRound {
  const target = word(answer);
  return {
    type: "pick",
    id: answer,
    prompt: `কোনটি «${target.meaning}»?`,
    options: ids.map(word).map((w) => ({ label: `${w.name} — ${w.meaning}`, glyph: w.glyph })),
    answerIndex: ids.indexOf(answer),
    explain: explain(target),
  };
}

function ask(answer: string, options: string[]) {
  const target = word(answer);
  return {
    question: "এই শব্দের অর্থ কী?",
    glyph: target.glyph,
    options,
    answerIndex: options.indexOf(target.meaning),
    explain: explain(target),
  };
}

export const quranWordsLessons = [
  defineLesson("quran-words", {
    intro: {
      text: "আজ এমন কিছু শব্দ চিনব, যেগুলো কুরআনে আছে। শব্দগুলো চিনে রাখলে কুরআন পড়ার সময় খুঁজে পাবে, ইনশাআল্লাহ।",
      image: cover,
    },
    steps: WORDS.map((w) => ({
      id: w.id,
      title: w.name,
      glyph: w.glyph,
      text: `এই শব্দটি পড়ি «${w.name}»। মানে ${w.meaning}। শব্দটি কুরআনে আছে।`,
      citation: {
        arabic: w.glyph,
        transliteration: w.name,
        meaning: w.meaning,
        source: `শব্দটি আছে: ${w.source}`,
      },
    })),
    extras: [
      {
        id: "al",
        title: "শব্দের আগে «আল»",
        emoji: "📖",
        text: "কুরআনে এই শব্দগুলোর আগে প্রায়ই «আল» যুক্ত হয়ে আসে। আমরা এখানে শব্দের মূল রূপটি শিখছি।",
      },
    ],
    playIntro: "অর্থ শুনে ঠিক শব্দটিতে চাপ দাও।",
    rounds: [
      pick("nur", ["nur", "maa", "bahr"]),
      pick("maa", ["maa", "bayt", "qalam"]),
      pick("bayt", ["bayt", "shams", "najm"]),
      pick("bahr", ["qamar", "bahr", "nur"]),
    ],
    quiz: [
      ask("nur", ["আলো", "পানি", "ঘর"]),
      ask("maa", ["সাগর", "পানি", "চাঁদ"]),
      ask("qalam", ["তারা", "সূর্য", "কলম"]),
      ask("najm", ["তারা", "আলো", "ঘর"]),
    ],
    realLife:
      "এখন আব্বু-আম্মু বা শিক্ষকের সাথে কুরআন শরিফ খুলে আজকের একটি শব্দ খুঁজে বের করো, আর তার অর্থ বলো!",
  }),
];
