import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { TAB_LABELS } from "@/lib/app-words";
import { speakWord } from "@/lib/word-clips";
import { BoatIcon, GuardianIcon, LanternIcon, MoonIcon } from "./Icons";

const TABS: { to: "/" | "/collection" | "/listen" | "/parent"; label: string; icon: ReactNode }[] =
  [
    { to: "/", label: TAB_LABELS.river, icon: <BoatIcon className="size-8" /> },
    { to: "/collection", label: TAB_LABELS.collection, icon: <LanternIcon className="size-8" /> },
    { to: "/listen", label: TAB_LABELS.listen, icon: <MoonIcon className="size-8" /> },
    { to: "/parent", label: TAB_LABELS.parent, icon: <GuardianIcon className="size-8" /> },
  ];

/** The four places of the app. Hidden while a game is open. */
export function TabBar() {
  return (
    <nav
      aria-label="অ্যাপের পাতা"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-sand-deep bg-card pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid w-full max-w-md grid-cols-4">
        {TABS.map((tab) => (
          <li key={tab.to}>
            <Link
              to={tab.to}
              activeOptions={{ exact: true }}
              onClick={() => speakWord(tab.label)}
              className="group flex min-h-[76px] flex-col items-center justify-center gap-0.5 px-1 text-soft-ink focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-ring/40 aria-[current=page]:text-river-deep"
            >
              <span className="flex h-10 w-16 items-center justify-center rounded-chip transition-colors group-aria-[current=page]:bg-river-light">
                {tab.icon}
              </span>
              <span className="type-small font-bold leading-tight">{tab.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
