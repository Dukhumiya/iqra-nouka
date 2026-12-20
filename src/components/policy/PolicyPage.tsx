import { Link, useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Button } from "@/components/kid/Button";

/** The date the policy pages were last changed. */
export const POLICY_UPDATED = "২০২৬-১২-২০";

export const REVIEW_NOTE = "এই অ্যাপের ইসলামি বিষয়বস্তু যোগ্য আলেমের যাচাইয়ের অপেক্ষায় আছে।";

/** Shown wherever the app speaks about its Islamic content. */
export function ReviewNote() {
  return (
    <p className="rounded-card border-2 border-dawn bg-dawn-light p-4 type-body text-dawn-ink">
      {REVIEW_NOTE}
    </p>
  );
}

/** A link inside a policy page's text. */
export function TextLink({
  to,
  children,
}: {
  to: "/privacy" | "/terms" | "/contact" | "/parent";
  children: ReactNode;
}) {
  return (
    <Link to={to} className="font-bold text-river-deep underline underline-offset-4">
      {children}
    </Link>
  );
}

/** One layout for every policy page: a big title, short paragraphs, the date and a way back. */
export function PolicyPage({ title, children }: { title: string; children: ReactNode }) {
  const router = useRouter();
  return (
    <main className="mx-auto flex w-full max-w-prose flex-col gap-5 px-5 pb-32 pt-6">
      <h1 className="type-display leading-snug text-river-deep">{title}</h1>
      <div className="flex flex-col gap-4 type-body text-ink [&_h2]:mt-2 [&_h2]:text-xl [&_h2]:font-bold">
        {children}
      </div>
      <p className="type-body text-soft-ink">শেষ হালনাগাদ: {POLICY_UPDATED}</p>
      <Button
        variant="ghost"
        onClick={() => {
          if (window.history.length > 1) router.history.back();
          else void router.navigate({ to: "/" });
        }}
      >
        ফিরে যাই
      </Button>
    </main>
  );
}
