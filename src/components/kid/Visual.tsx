import type { Visual as VisualData } from "@/games/types";
import { banglaFit, hasArabic } from "@/lib/bangla";
import { cn } from "@/lib/utils";
import { WriteGlyph, hasStrokes } from "./WriteGlyph";

/** A card's picture: a drawing, one large Arabic glyph (a large letter writes itself), or an emoji. */
export function Visual({
  visual,
  alt = "",
  size,
  still = false,
  onTap,
}: {
  visual: VisualData;
  alt?: string;
  size: "lg" | "md" | "sm";
  /** Inside a button: the large letter is shown written, without its pen strokes and "again" button. */
  still?: boolean;
  /** For the letter that writes itself, which holds its own button and so cannot sit inside one. */
  onTap?: () => void;
}) {
  if (visual.image) {
    return (
      <img
        src={visual.image}
        alt={alt}
        width={640}
        height={640}
        draggable={false}
        className={cn(
          "shrink-0 object-cover",
          size === "lg"
            ? "aspect-square w-full max-w-72 rounded-card"
            : size === "md"
              ? "size-24 rounded-button"
              : "size-16 rounded-2xl",
        )}
      />
    );
  }
  const box = cn(
    "flex shrink-0 items-center justify-center bg-river-light text-river-deep",
    size === "lg"
      ? "size-44 rounded-[2.5rem]"
      : size === "md"
        ? "size-24 rounded-button"
        : "size-16 rounded-2xl",
  );
  if (visual.glyph && !hasArabic(visual.glyph)) {
    // Bangla letters, digits and sums: left to right in the Bangla font, never the Arabic pen strokes.
    const fit = banglaFit(visual.glyph);
    const digits = /^[০-৯]+$/.test(visual.glyph);
    const text = {
      letter: { lg: "text-[6.5rem]", md: "text-6xl", sm: "text-4xl" },
      // Two or three digits are narrow; a short word such as "কাঁঠাল" needs smaller writing to stay inside.
      marked: digits
        ? { lg: "text-[5.5rem]", md: "text-5xl", sm: "text-3xl" }
        : { lg: "text-5xl", md: "text-[1.75rem]", sm: "text-lg" },
      word: { lg: "text-[2.5rem]", md: "text-[1.375rem]", sm: "text-sm" },
      // A sum such as "৫ × ১০ = ৫০" stays on one line in a wider box.
      phrase: {
        lg: "h-auto min-h-44 w-full max-w-72 px-3 text-5xl whitespace-nowrap",
        md: "text-lg whitespace-nowrap",
        sm: "text-[0.6875rem] whitespace-nowrap",
      },
    }[fit][size];
    return (
      <span
        lang="bn"
        dir="ltr"
        className={cn(box, "font-sans font-bold leading-none", text)}
        data-glyph-fit={fit}
      >
        {visual.glyph}
      </span>
    );
  }
  if (visual.glyph && size === "lg" && !still && hasStrokes(visual.glyph))
    return <WriteGlyph glyph={visual.glyph} label={alt} {...(onTap ? { onTap } : {})} />;
  if (visual.glyph) {
    // Only a bare single letter fills the box; a letter with marks, a pair, a whole word or several words are drawn smaller so nothing is cut off.
    const letters = visual.glyph.replace(/[\u064B-\u0652\u0640]/g, "").length;
    const fit = /\s\S+\s/.test(visual.glyph)
      ? "lines"
      : /\s/.test(visual.glyph)
        ? "phrase"
        : letters >= 3
          ? "word"
          : letters === 2 || /[\u064B-\u0652]/.test(visual.glyph)
            ? "marked"
            : "letter";
    const text = {
      letter: { lg: "pb-6 text-[6.5rem]", md: "pb-3 text-6xl", sm: "pb-2 text-4xl" },
      marked: { lg: "pb-2 text-[5.5rem]", md: "text-5xl", sm: "pb-1 text-3xl" },
      word: { lg: "pb-2 text-7xl", md: "text-4xl", sm: "text-2xl" },
      phrase: {
        lg: "pb-2 text-[2.5rem] whitespace-nowrap",
        md: "text-[1.375rem] whitespace-nowrap",
        sm: "text-sm whitespace-nowrap",
      },
      // Three words or more: a wider box, the words wrap and the lines stay tall enough for the marks.
      lines: {
        lg: "h-auto min-h-44 w-full max-w-72 px-4 py-5 text-center text-[2rem] leading-[1.9] text-balance",
        md: "px-1 text-center text-base leading-[1.8]",
        sm: "px-0.5 text-center text-[0.5625rem] leading-[1.9]",
      },
    }[fit][size];
    return (
      <span
        lang="ar"
        dir="rtl"
        className={cn(box, "font-arabic leading-none", text)}
        data-glyph-fit={fit}
      >
        {visual.glyph}
      </span>
    );
  }
  return (
    <span
      aria-hidden
      className={cn(box, size === "lg" ? "text-8xl" : size === "md" ? "text-5xl" : "text-4xl")}
    >
      {visual.emoji ?? "🌟"}
    </span>
  );
}
