import { Link } from "@tanstack/react-router";
import { GAMES } from "@/games/registry";
import { useProgress } from "@/hooks/use-progress";
import { toBn } from "@/lib/bangla";
import { collectionOf } from "@/lib/collection";
import { SITE } from "@/lib/site";
import { LogoMark, StarIcon } from "./Icons";
import { SoundToggle } from "./SoundToggle";

/** The small top bar: the app's mark and name, the stars collected so far, and the sound switch. */
export function AppHeader() {
  const { progress, ready } = useProgress();
  const { totalStars } = collectionOf(GAMES, progress);
  return (
    <header className="sticky top-0 z-30 border-b-2 border-sand-deep bg-card shadow-[0_6px_16px_-12px_var(--ink)]">
      <div className="mx-auto grid w-full max-w-md grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 px-4 py-2">
        <Link
          to="/"
          className="flex min-h-16 min-w-0 items-center gap-2 rounded-button focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40"
        >
          <LogoMark className="size-11 shrink-0" />
          <span className="truncate text-xl font-bold text-river-deep">{SITE.nameBn}</span>
        </Link>
        <p
          className="flex items-center gap-1 rounded-chip bg-dawn-light px-3 py-1.5 text-xl font-bold text-dawn-ink"
          data-testid="star-count"
        >
          <StarIcon className="size-6 text-dawn-deep" />
          <span className="sr-only">মোট তারা:</span>
          {ready ? toBn(totalStars) : "·"}
        </p>
        <SoundToggle />
      </div>
    </header>
  );
}
