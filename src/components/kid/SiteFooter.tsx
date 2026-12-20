import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

/** The pages for parents: who made the app, its promises and how to reach us. */
export const POLICY_LINKS = [
  { to: "/about", label: "আমাদের সম্পর্কে" },
  { to: "/privacy", label: "গোপনীয়তা নীতি" },
  { to: "/terms", label: "ব্যবহারের শর্ত" },
  { to: "/contact", label: "যোগাযোগ ও সহায়তা" },
  { to: "/parents-note", label: "অভিভাবকের জন্য নোট" },
] as const;

/** Small text links for grown-ups, kept below everything a child plays with. */
export function PolicyLinks({ className }: { className?: string }) {
  return (
    <nav aria-label="নীতিমালা ও যোগাযোগ" className={className}>
      <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
        {POLICY_LINKS.map((link) => (
          <li key={link.to}>
            <Link
              to={link.to}
              className={cn(
                "inline-flex min-h-12 items-center rounded-lg px-1 font-semibold type-small underline underline-offset-4",
                "focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40",
              )}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
