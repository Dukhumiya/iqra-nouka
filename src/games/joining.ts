// "হরফ জোড়ার সেতু" — how letters change shape and join inside a word.
// NOTE: wording, Bangla transliteration and sources must be reviewed by an alem/qari before publishing.
import cover from "@/assets/covers/letters.webp";
import { defineLesson } from "./define";

export const joiningLessons = [
  defineLesson("joining", {
    intro: {
      text: "হরফ জোড়ার সেতুতে স্বাগতম! আরবি হরফ শব্দের শুরুতে, মাঝে আর শেষে একটু আলাদা রূপ নেয়। চলো, দেখি হরফগুলো কীভাবে হাত ধরে।",
      image: cover,
    },
    steps: [
      {
        id: "ba",
        title: "বা-এর চার রূপ",
        glyph: "ب",
        text: "বা-এর চারটি রূপ: ب একা, بـ শুরুতে, ـبـ মাঝে, ـب শেষে।",
      },
      {
        id: "lam",
        title: "লাম-এর চার রূপ",
        glyph: "ل",
        text: "লাম-এর চারটি রূপ: ل একা, لـ শুরুতে, ـلـ মাঝে, ـل শেষে।",
      },
      {
        id: "mim",
        title: "মীম-এর চার রূপ",
        glyph: "م",
        text: "মীম-এর চারটি রূপ: م একা, مـ শুরুতে, ـمـ মাঝে, ـم শেষে।",
      },
      {
        id: "stop",
        title: "যে ছয় হরফ জোড়া লাগে না",
        glyph: "د",
        text: "ছয়টি হরফ সামনের হরফের সাথে জোড়া লাগে না: ا د ذ ر ز و। এদের পরে হরফ নতুন করে শুরু হয়।",
      },
      {
        id: "bayt",
        title: "বাইত",
        glyph: "بيت",
        text: "ب + ي + ت জোড়া লেগে হয় «বাইত»। মানে ঘর।",
      },
      {
        id: "qalam",
        title: "ক্বালাম",
        glyph: "قلم",
        text: "ق + ل + م জোড়া লেগে হয় «ক্বালাম»। মানে কলম।",
      },
    ],
    extras: [
      {
        id: "teacher",
        title: "শিক্ষকের কাছে দেখে নাও",
        emoji: "📚",
        text: "কোন হরফ কোন রূপে কেমন দেখায়, তা শিক্ষকের কাছে দেখে নিতে পারো। ধীরে ধীরে সব চেনা হয়ে যাবে, ইনশাআল্লাহ।",
      },
    ],
    playIntro: "এবার হরফের ঠিক রূপটিতে চাপ দাও।",
    rounds: [
      {
        type: "pick",
        id: "ba-start",
        prompt: "ب-এর শুরুর রূপ কোনটি?",
        options: [
          { label: "শুরুর রূপ", glyph: "بـ" },
          { label: "মাঝের রূপ", glyph: "ـبـ" },
          { label: "শেষের রূপ", glyph: "ـب" },
          { label: "একা রূপ", glyph: "ب" },
        ],
        answerIndex: 0,
        explain: "শব্দের শুরুতে বা এমন দেখায়, আর পরের হরফের হাত ধরে।",
      },
      {
        type: "pick",
        id: "lam-end",
        prompt: "ل-এর শেষের রূপ কোনটি?",
        options: [
          { label: "শুরুর রূপ", glyph: "لـ" },
          { label: "মাঝের রূপ", glyph: "ـلـ" },
          { label: "শেষের রূপ", glyph: "ـل" },
          { label: "একা রূপ", glyph: "ل" },
        ],
        answerIndex: 2,
        explain: "শব্দের শেষে লাম এমন দেখায়।",
      },
      {
        type: "pick",
        id: "stop",
        prompt: "কোনটি সামনের হরফের সাথে জোড়া লাগে না?",
        options: [
          { label: "বা", glyph: "ب" },
          { label: "মীম", glyph: "م" },
          { label: "দাল", glyph: "د" },
          { label: "লাম", glyph: "ل" },
        ],
        answerIndex: 2,
        explain: "এটি দাল। দাল সামনের হরফের সাথে জোড়া লাগে না।",
      },
      {
        type: "pick",
        id: "mim-middle",
        prompt: "م-এর মাঝের রূপ কোনটি?",
        options: [
          { label: "মাঝের রূপ", glyph: "ـمـ" },
          { label: "শুরুর রূপ", glyph: "مـ" },
          { label: "শেষের রূপ", glyph: "ـم" },
          { label: "একা রূপ", glyph: "م" },
        ],
        answerIndex: 0,
        explain: "শব্দের মাঝে মীম দুই পাশের হরফের হাত ধরে।",
      },
    ],
    quiz: [
      {
        question: "এই শব্দ কী পড়ে?",
        glyph: "بيت",
        options: ["বাইত", "নূর", "ক্বালাম"],
        answerIndex: 0,
        explain: "ب + ي + ت জোড়া লেগে হয় «বাইত»। মানে ঘর।",
      },
      {
        question: "আরবি হরফের কয়টি রূপ?",
        options: ["২", "৪", "৬"],
        answerIndex: 1,
        explain: "চারটি রূপ: একা, শুরু, মাঝ আর শেষ।",
      },
      {
        question: "কয়টি হরফ সামনের হরফের সাথে জোড়া লাগে না?",
        options: ["৪", "৬", "৮"],
        answerIndex: 1,
        explain: "ছয়টি হরফ: ا د ذ ر ز و।",
      },
      {
        question: "এই হরফ কী করে?",
        glyph: "د",
        options: ["সামনের হরফের সাথে জোড়া লাগে না", "সবসময় জোড়া লাগে", "শুধু শুরুতে বসে"],
        answerIndex: 0,
        explain: "এটি দাল। দাল সামনের হরফের সাথে জোড়া লাগে না।",
      },
    ],
    realLife:
      "এখন কায়দা বা কুরআন শরিফ খুলে একটি শব্দে বা, লাম বা মীম খুঁজে বের করো। আব্বু-আম্মু বা শিক্ষককে দেখাও, হরফটি কোন রূপে আছে!",
  }),
];
