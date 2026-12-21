import type { ComponentType, ReactNode, SVGProps } from "react";
import { cn } from "@/lib/utils";

/** The one heading look of a card: a small river icon, then the title. */
export function CardHeading({
  icon: Icon,
  id,
  className,
  children,
}: {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <h2
      {...(id ? { id } : {})}
      className={cn("flex items-center gap-2 text-xl font-bold", className)}
    >
      <Icon className="size-6 shrink-0 text-river-deep" />
      <span className="min-w-0">{children}</span>
    </h2>
  );
}
