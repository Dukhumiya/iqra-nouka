import type { Visual as VisualData } from "@/games/types";
import { cn } from "@/lib/utils";
import { WriteGlyph, hasStrokes } from "./WriteGlyph";

/** A card's picture: a drawing, one large Arabic glyph (a large letter writes itself), or an emoji. */
export function Visual({
  visual,
  alt = "",
  size,
}: {
  visual: VisualData;
  alt?: string;
  size: "lg" | "md" | "sm";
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
  if (visual.glyph && size === "lg" && hasStrokes(visual.glyph))
    return <WriteGlyph glyph={visual.glyph} label={alt} />;
  if (visual.glyph) {
    // Only a bare single letter fills the box; a letter with marks, a pair, a whole word or two words are drawn smaller so nothing is cut off.
    const letters = visual.glyph.replace(/[\u064B-\u0652\u0640]/g, "").length;
    const fit = /\s/.test(visual.glyph)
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
    }[fit][size];
    return (
      <span lang="ar" dir="rtl" className={cn(box, "font-arabic leading-none", text)}>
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
