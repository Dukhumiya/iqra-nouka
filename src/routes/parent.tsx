import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/kid/Card";
import { GameIcon, gameTone } from "@/components/kid/GameIcon";
import { InstallApp } from "@/components/kid/InstallApp";
import { ParentGate } from "@/components/kid/ParentGate";
import { Stars } from "@/components/kid/Stars";
import { GAMES } from "@/games/registry";
import { useProgress } from "@/hooks/use-progress";
import { toBn } from "@/lib/bangla";
import { collectionOf } from "@/lib/collection";
import { stopNarration } from "@/lib/narration";
import { DAILY_LESSON_LIMIT, lessonsDoneToday } from "@/lib/progress";
import { useSettings } from "@/lib/settings";
import { pageTitle } from "@/lib/site";
import { cn } from "@/lib/utils";

const TITLE = pageTitle("অভিভাবক");
const DESCRIPTION =
  "অভিভাবকের পাতা: শিশুর অগ্রগতি, শব্দ ও নড়াচড়ার পছন্দ, আর অ্যাপ ইনস্টল করার নিয়ম।";

export const Route = createFileRoute("/parent")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ParentPage,
});

/** "2026-12-19" → "১৯/১২/২০২৬". */
function banglaDay(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  if (!year || !month || !date) return "জানা নেই";
  return `${toBn(date)}/${toBn(month)}/${toBn(year)}`;
}

function Switch({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="grid min-h-16 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-button text-left focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40"
    >
      <span className="min-w-0">
        <span className="block type-body font-bold">{label}</span>
        <span className="block type-small text-soft-ink">{hint}</span>
      </span>
      <span
        className={cn(
          "flex h-9 w-16 items-center rounded-chip p-1 transition-colors",
          checked ? "bg-river" : "bg-sand-deep",
        )}
      >
        <span
          className={cn(
            "size-7 rounded-full bg-card transition-transform",
            checked && "translate-x-7",
          )}
        />
      </span>
    </button>
  );
}

function ParentPage() {
  // The gate closes again whenever the parent leaves this page.
  const [open, setOpen] = useState(false);
  const { progress, today, ready } = useProgress();
  const { settings, update } = useSettings();
  const { stickers, totalStars, maxStars } = collectionOf(GAMES, progress);

  if (!open) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 pb-32 pt-5">
        <ParentGate onOpen={() => setOpen(true)} />
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-5 px-4 pb-32 pt-5">
      <h1 className="type-title">অভিভাবকের পাতা</h1>

      <Card className="grid grid-cols-2 gap-3 text-center">
        <div className="rounded-button bg-river-light p-3 text-river-deep">
          <p className="type-display leading-tight" data-testid="lessons-today">
            {ready ? toBn(Math.min(lessonsDoneToday(progress, today), DAILY_LESSON_LIMIT)) : "·"} /{" "}
            {toBn(DAILY_LESSON_LIMIT)}
          </p>
          <p className="type-small font-bold">আজকের পাঠ</p>
        </div>
        <div className="rounded-button bg-dawn-light p-3 text-dawn-ink">
          <p className="type-display leading-tight">
            {ready ? toBn(totalStars) : "·"} / {toBn(maxStars)}
          </p>
          <p className="type-small font-bold">মোট তারা</p>
        </div>
      </Card>

      <Card aria-labelledby="parent-settings" role="group" className="flex flex-col gap-2">
        <h2 id="parent-settings" className="text-xl font-bold">
          পছন্দ
        </h2>
        <Switch
          label="শব্দ"
          hint="বন্ধ রাখলে কোনো কণ্ঠ বা তিলাওয়াত বাজবে না।"
          checked={settings.sound}
          onChange={(sound) => {
            if (!sound) stopNarration();
            update({ sound });
          }}
        />
        <Switch
          label="নড়াচড়া কমাও"
          hint="চালু রাখলে মেঘ, ঢেউ ও ছবির নড়াচড়া থেমে থাকবে।"
          checked={settings.calm}
          onChange={(calm) => update({ calm })}
        />
      </Card>

      <Card aria-labelledby="parent-progress" role="group" className="flex flex-col gap-3">
        <h2 id="parent-progress" className="text-xl font-bold">
          প্রতিটি খেলার অগ্রগতি
        </h2>
        <ul className="flex flex-col divide-y-2 divide-sand">
          {stickers.map(({ game, stars, plays, lastDay }) => (
            <li
              key={game.id}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3"
              data-testid="parent-game"
            >
              <span
                className={cn(
                  "flex size-12 items-center justify-center rounded-full",
                  gameTone(game.id),
                )}
              >
                <GameIcon id={game.id} className="size-9" />
              </span>
              <span className="min-w-0">
                <span className="block type-body font-bold leading-snug">{game.title}</span>
                <span className="block type-small text-soft-ink">
                  {plays === 0
                    ? "এখনো খেলা হয়নি"
                    : `${toBn(plays)} বার · শেষ খেলা: ${lastDay ? banglaDay(lastDay) : "জানা নেই"}`}
                </span>
              </span>
              <Stars count={stars} size="sm" />
            </li>
          ))}
        </ul>
      </Card>

      <InstallApp />

      <Card
        tone="river-light"
        aria-labelledby="parent-promise"
        role="group"
        className="flex flex-col gap-2"
      >
        <h2 id="parent-promise" className="text-xl font-bold">
          আমাদের প্রতিশ্রুতি
        </h2>
        <ul className="flex list-disc flex-col gap-1 pl-6 type-body">
          <li>কোনো বিজ্ঞাপন নেই।</li>
          <li>কোনো ট্র্যাকার নেই।</li>
          <li>কোনো বাদ্যযন্ত্র নেই; শুধু কণ্ঠ ও তিলাওয়াত।</li>
          <li>স্কোর ও পছন্দ শুধু এই ডিভাইসেই থাকে।</li>
          <li>দিনে {toBn(DAILY_LESSON_LIMIT)}টি পাঠের পর অ্যাপ নিজেই বিদায় জানায়।</li>
        </ul>
      </Card>

      <p className="rounded-card border-2 border-dawn bg-dawn-light p-4 type-small text-dawn-ink">
        এই অ্যাপের ইসলামি বিষয়বস্তু আলেমের যাচাইয়ের অপেক্ষায়।
      </p>
    </main>
  );
}
