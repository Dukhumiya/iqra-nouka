import { cn } from "@/lib/utils";

/** One bead per step: finished beads turn gold. No timer, no countdown. */
export function ProgressBeads({
  steps,
  current,
  label,
  className,
}: {
  steps: string[];
  current: number;
  label: string;
  className?: string;
}) {
  return (
    <ol
      aria-label={label}
      className={cn("flex min-w-0 items-center justify-center gap-2", className)}
    >
      {steps.map((step, i) => (
        <li
          key={step}
          aria-current={i === current ? "step" : undefined}
          className={cn(
            "rounded-full transition-all",
            i < current
              ? "size-4 bg-dawn"
              : i === current
                ? "size-5 bg-river ring-4 ring-river-light"
                : "size-4 bg-sand-deep",
          )}
        >
          <span className="sr-only">{step}</span>
        </li>
      ))}
    </ol>
  );
}
