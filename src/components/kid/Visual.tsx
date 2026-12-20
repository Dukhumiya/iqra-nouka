import type { Visual as VisualData } from "@/games/types";
import { cn } from "@/lib/utils";
import { WriteGlyph, hasStrokes } from "./WriteGlyph";

/** A card's picture: a drawing, one large Arabic glyph (a large letter writes itself), or an emoji. */
export function Visual({ visual, alt = "", size }: { visual: VisualData; alt?: string; size: "lg" | "md" | "sm" }) {
  if (visual.image) {
    return (
      <img
        src={visual.image}
        alt={alt}
        width={640}
        height={640}
        draggable={false}
        className={cn("shrink-0 object-cover", size === "lg" ? "aspect-square w-full max-w-72 rounded-3xl" : size === "md" ? "size-24 rounded-3xl" : "size-16 rounded-2xl")}
      />
    );
  }
  const box = cn(
    "flex shrink-0 items-center justify-center bg-secondary text-secondary-foreground",
    size === "lg" ? "size-44 rounded-[2.5rem]" : size === "md" ? "size-24 rounded-3xl" : "size-16 rounded-2xl",
  );
  if (visual.glyph && size === "lg" && hasStrokes(visual.glyph)) return <WriteGlyph glyph={visual.glyph} label={alt} />;
  if (visual.glyph) {
    return (
      <span lang="ar" dir="rtl" className={cn(box, "font-arabic leading-none", size === "lg" ? "pb-6 text-[6.5rem]" : size === "md" ? "pb-3 text-6xl" : "pb-2 text-4xl")}>
        {visual.glyph}
      </span>
    );
  }
  return (
    <span aria-hidden className={cn(box, size === "lg" ? "text-8xl" : size === "md" ? "text-5xl" : "text-4xl")}>
      {visual.emoji ?? "🌟"}
    </span>
  );
}
