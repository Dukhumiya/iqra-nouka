import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// One simple picture per game, drawn from soft filled shapes in two or three colours.
// No faces, no animals. Games about Arabic letters carry one large Amiri letter.

function Glyph({
  children,
  size = 34,
  x = 32,
  y = 43,
  bangla = false,
}: {
  children: string;
  size?: number;
  x?: number;
  y?: number;
  /** A Bangla letter: drawn in the Bangla font, left to right. */
  bangla?: boolean;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize={size}
      className={cn("fill-river-deep", bangla ? "font-sans font-bold" : "font-arabic")}
      lang={bangla ? "bn" : "ar"}
      {...(bangla ? {} : { direction: "rtl" })}
    >
      {children}
    </text>
  );
}

const STAR = "M0-7l2 4.3 4.7.6-3.4 3.3.8 4.7L0 3.6l-4.1 2.3.8-4.7-3.4-3.3 4.7-.6Z";

const SPARKLE = "M0-7l1.8 5.2L7 0 1.8 1.8 0 7l-1.8-5.2L-7 0l5.2-1.8Z";

const ICONS: Record<string, { tone: string; art: ReactNode }> = {
  "memory-cards": {
    tone: "bg-sky-light",
    art: (
      <>
        <rect x="5" y="12" width="25" height="40" rx="6" className="fill-river" />
        <g transform="translate(17.5 32) scale(1.15)">
          <path d={STAR} className="fill-card" />
        </g>
        <rect x="34" y="12" width="25" height="40" rx="6" className="fill-card" />
        <path d="M38.5 41a8 8 0 0 1 16 0Z" className="fill-dawn" />
        <rect x="38.5" y="41" width="16" height="6" rx="1.5" className="fill-dawn-deep" />
        <circle cx="46.5" cy="29.5" r="2" className="fill-dawn-deep" />
      </>
    ),
  },
  "day-order": {
    tone: "bg-dawn-light",
    art: (
      <>
        <circle cx="15" cy="42" r="10" className="fill-dawn" />
        <circle cx="15" cy="42" r="5" className="fill-dawn-deep" opacity=".45" />
        <circle cx="47" cy="42" r="10" className="fill-river-deep" />
        <circle cx="51.5" cy="38.5" r="8.5" className="fill-dawn-light" />
        <path
          d="M15 26C22 12 40 12 47 26"
          fill="none"
          className="stroke-river"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="1 6"
        />
        <g className="fill-river">
          <circle cx="20" cy="19" r="3" />
          <circle cx="31" cy="14" r="3" />
          <circle cx="42" cy="19" r="3" />
        </g>
      </>
    ),
  },
  "pattern-colour": {
    tone: "bg-lotus-light",
    art: (
      <>
        <rect x="4" y="4" width="56" height="56" rx="10" className="fill-lotus" />
        <path
          d="M32.0 7.0L39.3 14.3L49.7 14.3L49.7 24.7L57.0 32.0L49.7 39.3L49.7 49.7L39.3 49.7L32.0 57.0L24.7 49.7L14.3 49.7L14.3 39.3L7.0 32.0L14.3 24.7L14.3 14.3L24.7 14.3Z"
          className="fill-card"
        />
        <path
          d="M24.7 14.3L32.0 7.0L39.3 14.3Z M39.3 49.7L32.0 57.0L24.7 49.7Z"
          className="fill-dawn"
        />
        <path
          d="M39.3 14.3L49.7 14.3L49.7 24.7Z M24.7 49.7L14.3 49.7L14.3 39.3Z"
          className="fill-sky"
        />
        <circle cx="32" cy="32" r="7" className="fill-lotus-light" />
      </>
    ),
  },
  "moon-sky": {
    tone: "bg-sky-light",
    art: (
      <>
        <rect x="4" y="12" width="56" height="40" rx="12" className="fill-river-deep" />
        <circle cx="16" cy="32" r="7.5" className="fill-dawn-light" />
        <circle cx="19.5" cy="29.5" r="6.5" className="fill-river-deep" />
        <path d="M32 24.5a7.5 7.5 0 0 1 0 15Z" className="fill-dawn-light" />
        <circle cx="48" cy="32" r="7.5" className="fill-dawn-light" />
      </>
    ),
  },
  "honest-shop": {
    tone: "bg-paddy-light",
    art: (
      <>
        <rect x="30" y="12" width="4" height="40" rx="2" className="fill-river-deep" />
        <rect x="19" y="50" width="26" height="7" rx="3.5" className="fill-river-deep" />
        <rect x="8" y="14" width="48" height="4.5" rx="2.25" className="fill-river" />
        <circle cx="32" cy="16" r="4.5" className="fill-dawn" />
        <path
          d="M13 18 6 36M13 18l7 18M51 18l-7 18M51 18l7 18"
          fill="none"
          className="stroke-river"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path d="M3 36h20a10 8 0 0 1-20 0ZM41 36h20a10 8 0 0 1-20 0Z" className="fill-dawn" />
      </>
    ),
  },
  "halal-kitchen": {
    tone: "bg-dawn-light",
    art: (
      <>
        <path
          d="M32 4c-5 4 5 7 0 12"
          fill="none"
          className="stroke-river"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity=".55"
        />
        <circle cx="20" cy="29" r="8" className="fill-lotus" />
        <ellipse cx="36" cy="28" rx="10" ry="6.5" className="fill-dawn" />
        <path d="M44 30c0-8 5-12 13-12 0 8-5 12-13 12Z" className="fill-paddy" />
        <path d="M6 33h52a26 24 0 0 1-52 0Z" className="fill-river" />
        <rect x="22" y="54" width="20" height="5" rx="2.5" className="fill-river-deep" />
      </>
    ),
  },
  "masjid-maze": {
    tone: "bg-river-light",
    art: (
      <>
        <rect x="6" y="6" width="52" height="52" rx="8" className="fill-card" />
        <path
          d="M8 8h48v48H8ZM8 24h16M24 24v16M40 8v16M40 40h16M24 56V48M40 40v-4"
          fill="none"
          className="stroke-river"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="48" r="5" className="fill-dawn" />
        <path d="M43 20a5.5 5.5 0 0 1 11 0Z" className="fill-dawn-deep" />
        <circle cx="48.5" cy="12.5" r="1.5" className="fill-dawn-deep" />
      </>
    ),
  },
  "hidden-stars": {
    tone: "bg-paddy-light",
    art: (
      <>
        <g transform="translate(44 17) scale(2)">
          <path d={STAR} className="fill-dawn" />
        </g>
        <circle cx="38" cy="40" r="15" className="fill-paddy-deep" opacity=".55" />
        <circle cx="19" cy="42" r="14" className="fill-paddy" />
        <circle cx="33" cy="33" r="13" className="fill-paddy" />
        <circle cx="45" cy="46" r="12" className="fill-paddy" />
        <rect x="6" y="50" width="52" height="8" rx="4" className="fill-paddy-deep" />
      </>
    ),
  },
  "bangla-vowels": {
    tone: "bg-paddy-light",
    art: (
      <>
        <path d="M30 59C15 59 5 48 5 33 5 15 18 5 59 5c0 39-10 54-29 54Z" className="fill-paddy" />
        <path
          d="M52 12C40 22 30 33 22 48"
          fill="none"
          className="stroke-paddy-deep"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity=".5"
        />
        <circle cx="29" cy="35" r="18" className="fill-card" />
        <Glyph bangla size={28} x={29} y={45}>
          অ
        </Glyph>
      </>
    ),
  },
  "bangla-consonants": {
    tone: "bg-sky-light",
    art: (
      <>
        <path d="M34 4C49 10 56 23 57 40H34Z" className="fill-card" />
        <path d="M29 12L11 40h18Z" className="fill-dawn" />
        <rect x="30" y="4" width="3.5" height="40" rx="1.75" className="fill-river-deep" />
        <path d="M6 43h52l-8 13H14Z" className="fill-dawn-deep" />
        <path d="M2 57q7.5-5 15 0t15 0 15 0 15 0v5H2Z" className="fill-sky" />
        <Glyph bangla size={17} x={44} y={35}>
          ক
        </Glyph>
      </>
    ),
  },
  dharapat: {
    tone: "bg-lotus-light",
    art: (
      <>
        <path
          d="M8 16h48M8 32h48M8 48h48"
          className="stroke-river-deep"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <rect x="3" y="5" width="6" height="54" rx="3" className="fill-dawn-deep" />
        <rect x="55" y="5" width="6" height="54" rx="3" className="fill-dawn-deep" />
        <circle cx="18" cy="16" r="6.5" className="fill-dawn" />
        <g className="fill-lotus">
          <circle cx="18" cy="32" r="6.5" />
          <circle cx="32" cy="32" r="6.5" />
        </g>
        <g className="fill-river">
          <circle cx="18" cy="48" r="6.5" />
          <circle cx="32" cy="48" r="6.5" />
          <circle cx="46" cy="48" r="6.5" />
        </g>
      </>
    ),
  },
  "date-maths": {
    tone: "bg-dawn-light",
    art: (
      <>
        <rect x="24" y="24" width="6" height="35" rx="3" className="fill-dawn-deep" />
        <g className="fill-paddy">
          {[-80, -42, 0, 42, 80].map((angle) => (
            <ellipse
              key={angle}
              cx="27"
              cy="11"
              rx="4.5"
              ry="13"
              transform={`rotate(${angle} 27 24)`}
            />
          ))}
        </g>
        <g className="fill-dawn-ink">
          <circle cx="18" cy="29" r="3" />
          <circle cx="15.5" cy="34" r="3" />
          <circle cx="20.5" cy="34" r="3" />
          <circle cx="18" cy="39" r="3" />
          <circle cx="36" cy="29" r="3" />
          <circle cx="33.5" cy="34" r="3" />
          <circle cx="38.5" cy="34" r="3" />
          <circle cx="36" cy="39" r="3" />
        </g>
        <path
          d="M51 43v14M44 50h14"
          className="stroke-river"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      </>
    ),
  },
  "two-calendars": {
    tone: "bg-sky-light",
    art: (
      <>
        <g transform="rotate(-8 22 26)">
          <rect x="5" y="6" width="34" height="38" rx="6" className="fill-card" />
          <path d="M5 16v-4a6 6 0 0 1 6-6h22a6 6 0 0 1 6 6v4Z" className="fill-river" />
          <circle cx="22" cy="29" r="8.5" className="fill-dawn" />
          <circle cx="26" cy="26.5" r="7.5" className="fill-card" />
        </g>
        <rect x="24" y="21" width="35" height="38" rx="6" className="fill-card" />
        <path d="M24 31v-4a6 6 0 0 1 6-6h23a6 6 0 0 1 6 6v4Z" className="fill-lotus" />
        <g className="fill-dawn">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <rect
              key={angle}
              x="40.5"
              y="34"
              width="2"
              height="4.5"
              rx="1"
              transform={`rotate(${angle} 41.5 45)`}
            />
          ))}
          <circle cx="41.5" cy="45" r="5.5" />
        </g>
      </>
    ),
  },
  "desh-nature": {
    tone: "bg-river-light",
    art: (
      <>
        <path d="M17 16c9-1 15 7 14 19S24 56 15 55 2 46 4 34 9 17 17 16Z" className="fill-dawn" />
        <path d="M17 16c1-6 5-10 12-10-1 7-5 10-12 10Z" className="fill-paddy" />
        <circle cx="44" cy="41" r="18" className="fill-paddy" />
        <g className="fill-card">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <ellipse
              key={angle}
              cx="44"
              cy="31"
              rx="4"
              ry="10"
              transform={`rotate(${angle} 44 41)`}
            />
          ))}
        </g>
        <circle cx="44" cy="41" r="4.5" className="fill-dawn" />
      </>
    ),
  },
  "shapes-colours": {
    tone: "bg-paddy-light",
    art: (
      <>
        <path d="M11 34a14 14 0 0 1 28 0Z" className="fill-dawn" />
        <rect x="8" y="34" width="34" height="25" className="fill-river" />
        <rect x="46" y="22" width="10" height="37" className="fill-lotus" />
        <path d="M44 22l7-14 7 14Z" className="fill-dawn-deep" />
        <rect x="21" y="45" width="8" height="14" className="fill-card" />
      </>
    ),
  },
  miswak: {
    tone: "bg-sky-light",
    art: (
      <>
        <g transform="rotate(-35 32 34)">
          <rect x="6" y="29" width="42" height="10" rx="5" className="fill-dawn-deep" />
          <rect x="42" y="27" width="17" height="14" rx="4" className="fill-card" />
          <path
            d="M47 30v8M51 30v8M55 30v8"
            className="stroke-dawn"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
        <path d={SPARKLE} transform="translate(15 14)" className="fill-dawn" />
        <path d={SPARKLE} transform="translate(50 50) scale(.75)" className="fill-dawn" />
      </>
    ),
  },
  bedtime: {
    tone: "bg-river-light",
    art: (
      <>
        <path d="M37 5a15 15 0 1 0 15 21A12.5 12.5 0 0 1 37 5Z" className="fill-dawn" />
        <rect x="6" y="38" width="52" height="19" rx="9.5" className="fill-river" />
        <rect x="13" y="43" width="26" height="4" rx="2" className="fill-card" opacity=".75" />
        <path d={SPARKLE} transform="translate(13 15) scale(.6)" className="fill-card" />
      </>
    ),
  },
  truth: {
    tone: "bg-paddy-light",
    art: (
      <>
        <rect x="3" y="50" width="58" height="9" rx="4.5" className="fill-sky" />
        <path d="M4 37h56v8h-5a23 13 0 0 0-46 0H4Z" className="fill-dawn-deep" />
        <rect x="6" y="37" width="6" height="18" rx="2" className="fill-dawn-deep" />
        <rect x="52" y="37" width="6" height="18" rx="2" className="fill-dawn-deep" />
        <circle cx="32" cy="17" r="12" className="fill-paddy" />
        <path
          d="M26 17.5l4.3 4.3L38.5 13"
          fill="none"
          className="stroke-card"
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
  },
  "animal-kindness": {
    tone: "bg-dawn-light",
    art: (
      <>
        <path
          d="M24 5c5 6.2 7.5 9.8 7.5 13.5a7.5 7.5 0 0 1-15 0C16.5 14.8 19 11.2 24 5Z"
          className="fill-sky"
        />
        <path d="M6 38h36a18 18 0 0 1-36 0Z" className="fill-river" />
        <rect x="3" y="33" width="42" height="7" rx="3.5" className="fill-river-deep" />
        <g className="fill-dawn-deep">
          <ellipse cx="52" cy="50" rx="6.5" ry="5.5" />
          <circle cx="45" cy="41" r="2.8" />
          <circle cx="52" cy="37.5" r="2.8" />
          <circle cx="59" cy="41" r="2.8" />
        </g>
      </>
    ),
  },
  "save-water": {
    tone: "bg-paddy-light",
    art: (
      <>
        <path d="M5 24h34a9 9 0 0 1 9 9v7H37v-5H5Z" className="fill-river" />
        <rect x="18" y="14" width="7" height="12" className="fill-river-deep" />
        <rect x="9" y="9" width="25" height="7" rx="3.5" className="fill-dawn" />
        <rect x="35" y="39" width="15" height="4" rx="2" className="fill-river-deep" />
        <path
          d="M42.5 46c4 5 6 7.8 6 10.5a6 6 0 0 1-12 0c0-2.7 2-5.5 6-10.5Z"
          className="fill-sky"
        />
      </>
    ),
  },
  jumuah: {
    tone: "bg-lotus-light",
    art: (
      <>
        <circle cx="24" cy="8" r="3" className="fill-dawn" />
        <path d="M6 42a18 18 0 0 1 36 0Z" transform="translate(0 -1)" className="fill-paddy" />
        <rect x="4" y="40" width="40" height="17" rx="4" className="fill-paddy-deep" />
        <rect x="32" y="27" width="28" height="31" rx="5" className="fill-card" />
        <path d="M32 37v-5a5 5 0 0 1 5-5h18a5 5 0 0 1 5 5v5Z" className="fill-lotus" />
        <g transform="translate(46 48) scale(1.05)">
          <path d={STAR} className="fill-dawn" />
        </g>
      </>
    ),
  },
  "adhan-answer": {
    tone: "bg-sand-deep",
    art: (
      <>
        <circle cx="19" cy="6" r="2.5" className="fill-dawn" />
        <path d="M12 22v-5a7 7 0 0 1 14 0v5Z" className="fill-dawn" />
        <rect x="8" y="21" width="22" height="6" rx="3" className="fill-river-deep" />
        <rect x="12" y="26" width="14" height="33" rx="2" className="fill-river" />
        <path d="M15.5 59v-8a3.5 3.5 0 0 1 7 0v8Z" className="fill-card" />
        <path
          d="M36 20a8 8 0 0 1 0 13M42 14a17 17 0 0 1 0 25M48 8a26 26 0 0 1 0 37"
          fill="none"
          className="stroke-lotus"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      </>
    ),
  },
  kalima: {
    tone: "bg-dawn-light",
    art: (
      <>
        <circle cx="22" cy="23" r="15" className="fill-dawn" />
        <circle cx="22" cy="23" r="7" className="fill-card" />
        <path d="M30 31L52 53l7-7-6-6-5 5-5-5 5-5-10-10Z" className="fill-dawn-deep" />
      </>
    ),
  },
  asma: {
    tone: "bg-sky-light",
    art: (
      <>
        <g transform="translate(32 31) scale(3.1)">
          <path d={STAR} className="fill-dawn" />
        </g>
        <path
          d="M9 11v8M5 15h8M53 42v8M49 46h8"
          className="stroke-sky"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </>
    ),
  },
  "iman-house": {
    tone: "bg-river-light",
    art: (
      <>
        <rect x="12" y="27" width="40" height="30" rx="5" className="fill-river" />
        <path d="M7 29L32 7l25 22Z" className="fill-dawn" strokeLinejoin="round" />
        <path d="M26 57V43a6 6 0 0 1 12 0v14Z" className="fill-card" />
        <rect x="17" y="34" width="7" height="8" rx="2" className="fill-river-light" />
        <rect x="40" y="34" width="7" height="8" rx="2" className="fill-river-light" />
      </>
    ),
  },
  pillars: {
    tone: "bg-lotus-light",
    art: (
      <>
        <path d="M11 58V27a21 21 0 0 1 42 0v31Z" className="fill-lotus" />
        <path d="M17 58V28a15 15 0 0 1 30 0v30Z" className="fill-card" />
        <path d="M21 58V29l19-5v34Z" className="fill-river" />
        <circle cx="35" cy="42" r="2.5" className="fill-dawn" />
        <path d="M8 59h48" className="stroke-lotus-deep" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  shukr: {
    tone: "bg-dawn-light",
    art: (
      <>
        <rect x="14" y="19" width="36" height="39" rx="11" className="fill-sky" />
        <rect x="18" y="9" width="28" height="12" rx="4" className="fill-river" />
        <rect x="19" y="26" width="26" height="24" rx="7" className="fill-card" />
        <g transform="translate(32 39) scale(1.4)">
          <path d={STAR} className="fill-dawn" />
        </g>
      </>
    ),
  },
  "body-gift": {
    tone: "bg-lotus-light",
    art: (
      <>
        <path
          d="M32 30L17 16C4 2-4 27 32 44 68 27 60 2 47 16Z"
          className="fill-lotus"
          transform="translate(5 -1) scale(.85)"
        />
        <path
          d="M7 45l11-7c5-3 10-1 14 2l10 1c7 1 6 8 0 8H27l-2 2h19l12-8c5-3 9 3 4 7L44 60H23L7 54Z"
          className="fill-dawn"
        />
        <rect x="3" y="43" width="10" height="16" rx="3" className="fill-river" />
      </>
    ),
  },
  wudu: {
    tone: "bg-sky-light",
    art: (
      <>
        <path
          d="M32 7c11 13.5 17 22 17 31a17 17 0 0 1-34 0c0-9 6-17.5 17-31Z"
          className="fill-sky"
        />
        <ellipse
          cx="24.5"
          cy="39"
          rx="3"
          ry="6.5"
          transform="rotate(18 24.5 39)"
          className="fill-card"
          opacity=".7"
        />
        <path
          d="M52 8c2.6 3.2 4 5.2 4 7.3a4 4 0 0 1-8 0c0-2.1 1.4-4.1 4-7.3Z"
          className="fill-river"
        />
        <path d="M11 14c2 2.5 3 4 3 5.6a3 3 0 0 1-6 0c0-1.6 1-3.1 3-5.6Z" className="fill-river" />
      </>
    ),
  },
  namaz: {
    tone: "bg-river-light",
    art: (
      <>
        <rect x="15" y="6" width="34" height="52" rx="7" className="fill-river" />
        <rect
          x="20"
          y="11"
          width="24"
          height="42"
          rx="4"
          className="fill-river-light"
          opacity=".35"
        />
        <path d="M23 48V29a9 9 0 0 1 18 0v19Z" className="fill-dawn" />
        <circle cx="32" cy="17" r="2.5" className="fill-dawn-light" />
      </>
    ),
  },
  food: {
    tone: "bg-lotus-light",
    art: (
      <>
        <path
          d="M21 23c-4.5-4.5 2-7.5 0-13 5.5 3.5 4.5 8.5 0 13ZM32 21c-4.5-4.5 2-7.5 0-13 5.5 3.5 4.5 8.5 0 13ZM43 23c-4.5-4.5 2-7.5 0-13 5.5 3.5 4.5 8.5 0 13Z"
          className="fill-dawn"
        />
        <path d="M10 33h44c0 13-9 22-22 22S10 46 10 33Z" className="fill-lotus" />
        <rect x="7" y="28" width="50" height="7" rx="3.5" className="fill-lotus-deep" />
      </>
    ),
  },
  prophets: {
    tone: "bg-paddy-light",
    art: (
      <>
        <path d="M3 57c7-17 17-22 28-17s19 2 30-10v27Z" className="fill-paddy" />
        <path
          d="M24 57c2-8 12-9 10-16s-9-6-7-13"
          fill="none"
          className="stroke-dawn-light"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <g transform="translate(45 15) scale(1.5)">
          <path d={STAR} className="fill-dawn" />
        </g>
      </>
    ),
  },
  letters: {
    tone: "bg-lotus-light",
    art: (
      <>
        <g className="fill-lotus">
          {[0, 72, 144, 216, 288].map((angle) => (
            <circle key={angle} cx="32" cy="13" r="12" transform={`rotate(${angle} 32 32)`} />
          ))}
        </g>
        <circle cx="32" cy="32" r="19" className="fill-card" />
        <Glyph size={40} y={42}>
          ب
        </Glyph>
      </>
    ),
  },
  surah: {
    tone: "bg-river-light",
    art: (
      <>
        <rect x="4" y="17" width="56" height="38" rx="7" className="fill-river" />
        <path d="M8 19c8-4 16-4 24 1v31c-8-5-16-5-24-1Z" className="fill-card" />
        <path d="M56 19c-8-4-16-4-24 1v31c8-5 16-5 24-1Z" className="fill-dawn-light" />
        <g className="fill-river" opacity=".45">
          <rect x="13" y="27" width="14" height="3" rx="1.5" />
          <rect x="13" y="34" width="14" height="3" rx="1.5" />
          <rect x="37" y="27" width="14" height="3" rx="1.5" />
          <rect x="37" y="34" width="14" height="3" rx="1.5" />
        </g>
        <g transform="translate(32 9)">
          <path d={STAR} className="fill-dawn" />
        </g>
      </>
    ),
  },
  adab: {
    tone: "bg-dawn-light",
    art: (
      <>
        <rect x="13" y="28" width="38" height="28" rx="5" className="fill-card" />
        <path
          d="M8 31L32 10l24 21Z"
          className="fill-lotus stroke-lotus"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path d="M27 56V44a5 5 0 0 1 10 0v12Z" className="fill-river" />
        <circle cx="20.5" cy="40" r="3.5" className="fill-sky" />
        <circle cx="43.5" cy="40" r="3.5" className="fill-sky" />
      </>
    ),
  },
  dua: {
    tone: "bg-sky-light",
    art: (
      <>
        <g className="fill-dawn">
          {[-60, -30, 0, 30, 60].map((angle) => (
            <rect
              key={angle}
              x="30"
              y="9"
              width="4"
              height="10"
              rx="2"
              transform={`rotate(${angle} 32 42)`}
            />
          ))}
          <path d="M16 42a16 16 0 0 1 32 0Z" />
        </g>
        <rect x="6" y="42" width="52" height="7" rx="3.5" className="fill-river" />
        <rect x="16" y="52" width="32" height="5" rx="2.5" className="fill-river" opacity=".5" />
      </>
    ),
  },
  qibla: {
    tone: "bg-river-light",
    art: (
      <>
        <circle cx="32" cy="32" r="26" className="fill-river" />
        <circle cx="32" cy="32" r="19.5" className="fill-card" />
        <path d="M32 15l6.5 17h-13Z" className="fill-dawn" />
        <path d="M32 49l6.5-17h-13Z" className="fill-river-light" />
        <circle cx="32" cy="32" r="3.5" className="fill-river" />
      </>
    ),
  },
  sadaqah: {
    tone: "bg-paddy-light",
    art: (
      <>
        <circle cx="32" cy="12" r="8" className="fill-dawn" />
        <circle cx="32" cy="12" r="4" className="fill-dawn-light" />
        <rect x="10" y="28" width="44" height="28" rx="7" className="fill-paddy" />
        <rect x="7" y="22" width="50" height="11" rx="5.5" className="fill-paddy-deep" />
        <rect x="23" y="26" width="18" height="3.5" rx="1.75" className="fill-card" />
        <circle cx="32" cy="45" r="5" className="fill-paddy-light" />
      </>
    ),
  },
  harakat: {
    tone: "bg-paddy-light",
    art: (
      <>
        <circle cx="32" cy="32" r="26" className="fill-card" />
        <path d="M50 8c1 8-3 13-11 13-1-8 3-13 11-13Z" className="fill-paddy" />
        <Glyph size={46} y={50}>
          بَ
        </Glyph>
      </>
    ),
  },
  joining: {
    tone: "bg-sky-light",
    art: (
      <>
        <rect x="6" y="6" width="52" height="40" rx="12" className="fill-card" />
        <path d="M4 58V50h56v8H48a16 12 0 0 0-32 0Z" className="fill-sky" />
        <Glyph size={42} y={36}>
          ـبـ
        </Glyph>
      </>
    ),
  },
  "sukun-shadda": {
    tone: "bg-dawn-light",
    art: (
      <>
        <path d="M11 58V27a21 21 0 0 1 42 0v31Z" className="fill-dawn" />
        <path d="M16 58V28a16 16 0 0 1 32 0v30Z" className="fill-card" />
        <Glyph size={40} y={53}>
          بّ
        </Glyph>
      </>
    ),
  },
  "first-words": {
    tone: "bg-dawn-light",
    art: (
      <>
        <rect x="5" y="12" width="54" height="42" rx="8" className="fill-dawn" />
        <rect x="10" y="8" width="44" height="42" rx="6" className="fill-card" />
        <Glyph size={44} y={38}>
          ق
        </Glyph>
      </>
    ),
  },
  makhraj: {
    tone: "bg-lotus-light",
    art: (
      <>
        <circle cx="26" cy="32" r="20" className="fill-card" />
        <path
          d="M49 18a20 20 0 0 1 0 28M56 11a30 30 0 0 1 0 42"
          fill="none"
          className="stroke-lotus"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <Glyph size={42} x={26} y={40}>
          ع
        </Glyph>
      </>
    ),
  },
  "quran-words": {
    tone: "bg-river-light",
    art: (
      <>
        <circle cx="32" cy="34" r="24" className="fill-card" />
        <circle cx="48" cy="14" r="10" className="fill-dawn" />
        <circle cx="52.5" cy="11" r="9" className="fill-river-light" />
        <Glyph size={46} y={44}>
          ن
        </Glyph>
      </>
    ),
  },
  "arabic-numbers": {
    tone: "bg-sky-light",
    art: (
      <>
        <rect x="8" y="6" width="48" height="40" rx="12" className="fill-card" />
        <g className="fill-sky">
          <circle cx="16" cy="55" r="5" />
          <circle cx="32" cy="55" r="5" />
          <circle cx="48" cy="55" r="5" />
        </g>
        <Glyph size={46} y={40}>
          ٣
        </Glyph>
      </>
    ),
  },
};

const FALLBACK = {
  tone: "bg-dawn-light",
  art: (
    <g transform="translate(32 33) scale(3.2)">
      <path d={STAR} className="fill-dawn" />
    </g>
  ),
};

/** The background colour class that goes behind a game's icon. */
/** True when the game has a picture of its own rather than the shared fallback. */
export function hasGameIcon(id: string): boolean {
  return id in ICONS;
}

export function gameTone(id: string): string {
  return (ICONS[id] ?? FALLBACK).tone;
}

export function GameIcon({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={cn("shrink-0", className)}>
      {(ICONS[id] ?? FALLBACK).art}
    </svg>
  );
}
