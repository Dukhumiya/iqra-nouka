import noor from "@/assets/noor.webp";
import { cn } from "@/lib/utils";

/** নূর — the faceless lantern friend who guides the child. */
export function Noor({ className, priority = false }: { className?: string; priority?: boolean }) {
  return (
    <img
      src={noor}
      alt="নূর, আমাদের লণ্ঠন বন্ধু"
      width={512}
      height={512}
      {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
      className={cn("animate-kid-float select-none", className)}
      draggable={false}
    />
  );
}
