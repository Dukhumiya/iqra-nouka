import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { TAB_LABELS } from "@/lib/app-words";
import { speakWord } from "@/lib/word-clips";
import { SPARKLE } from "./GameIcon";
import { BoatIcon, GuardianIcon, LanternIcon, MoonIcon } from "./Icons";

type Tone = "river" | "dawn" | "dusk" | "sky";

// Each tab has one colour family (`data-tab-tone`, colours in src/styles.css) and one small
// movement that plays once when the tab opens.
const TABS: {
  to: "/" | "/collection" | "/listen" | "/parent";
  label: string;
  tone: Tone;
  icon: ReactNode;
}[] = [
  { to: "/", label: TAB_LABELS.river, tone: "river", icon: <BoatIcon className="size-8" /> },
  {
    to: "/collection",
    label: TAB_LABELS.collection,
    tone: "dawn",
    icon: <LanternIcon className="size-8" />,
  },
  { to: "/listen", label: TAB_LABELS.listen, tone: "dusk", icon: <MoonIcon className="size-8" /> },
  { to: "/parent", label: TAB_LABELS.parent, tone: "sky", icon: <GuardianIcon className="size-8" /> },
];

/** What appears around the icon of the open tab, beside the pill. */
function Extra({ tone }: { tone: Tone }) {
  if (tone === "dawn") return <span aria-hidden className="tab-halo" />;
  if (tone === "sky") return <span aria-hidden className="tab-ring" />;
  if (tone === "dusk")
    return (
      <svg aria-hidden viewBox="-7 -7 14 14" className="tab-sparkle fill-dawn">
        <path d={SPARKLE} />
      </svg>
    );
  return null;
}

/** The four places of the app. Hidden while a game is open. */
export function TabBar() {
  return (
    <nav aria-label="অ্যাপের পাতা" className="pointer-events-none fixed inset-x-0 bottom-0 z-40">
      <ul
        data-testid="tab-row"
        className="pointer-events-auto mx-auto grid w-full max-w-md grid-cols-4 rounded-t-3xl border-x-2 border-t-2 border-sand-deep bg-card pb-[max(env(safe-area-inset-bottom),8px)] shadow-[0_-8px_24px_-16px_var(--ink)]"
      >
        {TABS.map((tab) => (
          <li key={tab.to} data-tab-tone={tab.tone}>
            <Link
              to={tab.to}
              activeOptions={{ exact: true }}
              activeProps={{ className: "tab-on" }}
              onClick={() => speakWord(tab.label)}
              className="tab flex min-h-[76px] flex-col items-center justify-center gap-0.5 rounded-t-3xl px-1 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-ring/40"
            >
              <span className="tab-icon relative flex h-10 w-16 items-center justify-center">
                <span aria-hidden data-testid="tab-pill" className="tab-pill" />
                <Extra tone={tab.tone} />
                <span className="tab-art relative flex">{tab.icon}</span>
              </span>
              <span className="tab-label type-small leading-tight">{tab.label}</span>
              <span aria-hidden className="tab-dot" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
