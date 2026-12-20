import { cn } from "@/lib/utils";
import { toBn } from "@/lib/bangla";
import { StarIcon } from "./Icons";

/** Zero to three stars. With `animate`, the earned stars light up one after another, softly. */
export function Stars({
  count,
  size = "md",
  animate = false,
}: {
  count: number;
  size?: "sm" | "md" | "lg";
  animate?: boolean;
}) {
  const dim = size === "lg" ? "size-20" : size === "md" ? "size-8" : "size-5";
  return (
    <div
      className="flex items-center justify-center gap-1"
      role="img"
      aria-label={`৩টির মধ্যে ${toBn(count)}টি তারা`}
    >
      {[0, 1, 2].map((i) => (
        <StarIcon
          key={i}
          style={animate ? { animationDelay: `${0.2 + i * 0.5}s` } : undefined}
          className={cn(
            dim,
            i < count ? "text-dawn" : "text-sand-deep",
            animate && i < count && "animate-star-light",
          )}
        />
      ))}
    </div>
  );
}
