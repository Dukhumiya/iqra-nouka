import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { toBn } from "@/lib/bangla";

export function Stars({ count, size = "md", animate = false }: { count: number; size?: "sm" | "md" | "lg"; animate?: boolean }) {
  const dim = size === "lg" ? "size-20" : size === "md" ? "size-8" : "size-5";
  return (
    <div className="flex items-center justify-center gap-1" role="img" aria-label={`৩টির মধ্যে ${toBn(count)}টি তারা`}>
      {[0, 1, 2].map((i) => (
        <Star
          key={i}
          aria-hidden
          style={animate ? { animationDelay: `${i * 0.25}s` } : undefined}
          className={cn(
            dim,
            i < count ? "fill-sun-deep text-sun-deep" : "fill-muted text-border",
            animate && i < count && "animate-kid-pop",
          )}
        />
      ))}
    </div>
  );
}
