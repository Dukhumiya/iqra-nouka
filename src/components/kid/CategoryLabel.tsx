import type { Category, CategoryTheme } from "@/games/categories";
import { Chip } from "./Chip";
import { GameIcon } from "./GameIcon";

const CATEGORY_ICON: Record<CategoryTheme, string> = {
  daily: "namaz",
  arabic: "surah",
  iman: "asma",
  stories: "prophets",
  adab: "truth",
  learning: "bangla-vowels",
  play: "memory-cards",
};
export function CategoryIcon({ theme, className }: { theme: CategoryTheme; className?: string }) {
  return <GameIcon id={CATEGORY_ICON[theme]} {...(className ? { className } : {})} />;
}
export function CategoryLabel({ category }: { category: Category }) {
  return (
    <Chip data-category-theme={category.theme} className="category-label max-w-full leading-snug">
      <CategoryIcon theme={category.theme} className="size-7" />
      {category.title}
    </Chip>
  );
}
