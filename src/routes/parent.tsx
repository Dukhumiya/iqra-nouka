import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/kid/Button";
import { Card } from "@/components/kid/Card";
import { CategoryLabel } from "@/components/kid/CategoryLabel";
import { categoryFor } from "@/games/categories";
import { GameIcon, gameTone } from "@/components/kid/GameIcon";
import { InstallApp } from "@/components/kid/InstallApp";
import { ParentGate } from "@/components/kid/ParentGate";
import { POLICY_LINKS } from "@/components/kid/SiteFooter";
import { ArrowIcon } from "@/components/kid/Icons";
import { ReviewNote } from "@/components/policy/PolicyPage";
import { Stars } from "@/components/kid/Stars";
import { GAMES } from "@/games/registry";
import { useProgress } from "@/hooks/use-progress";
import { toBn } from "@/lib/bangla";
import { collectionOf } from "@/lib/collection";
import { stopNarration } from "@/lib/narration";
import { BREAK_OPTIONS } from "@/lib/break";
import { OG_IMAGE, seo } from "@/lib/seo";
import { useSettings } from "@/lib/settings";
import { pageTitle } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useOfflineReady } from "@/lib/offline";

const TITLE = pageTitle("অভিভাবক");
const DESCRIPTION =
  "অভিভাবকের পাতা: শিশুর অগ্রগতি, শব্দ ও নড়াচড়ার পছন্দ, আর অ্যাপ ইনস্টল করার নিয়ম।";

export const Route = createFileRoute("/parent")({
  head: () =>
    seo({
      title: TITLE,
      description: DESCRIPTION,
      path: "/parent",
      image: OG_IMAGE,
      noindex: true,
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
  const { progress, ready, clearAll } = useProgress();
  const { settings, update } = useSettings();
  const offlineReady = useOfflineReady();
  const { stickers, totalStars, maxStars } = collectionOf(GAMES, progress);
  const played = stickers.filter((sticker) => sticker.plays > 0).length;
  // Deleting asks once more before anything is removed.
  const [erase, setErase] = useState<"idle" | "confirm" | "done">("idle");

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
          <p className="type-display leading-tight" data-testid="games-played">
            {ready ? toBn(played) : "·"} / {toBn(GAMES.length)}
          </p>
          <p className="type-small font-bold">খেলা হয়েছে</p>
        </div>
        <div className="rounded-button bg-dawn-light p-3 text-dawn-ink">
          <p className="type-display leading-tight" data-testid="parent-stars">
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
        <div role="radiogroup" aria-labelledby="break-label" className="flex flex-col gap-2 pt-2">
          <p id="break-label" className="type-body font-bold">
            বিরতির কথা মনে করানো
          </p>
          <p className="type-small text-soft-ink">
            এতক্ষণ খেলার পর অ্যাপ বিরতির কথা বলে। কিছু বন্ধ হয় না; শিশু চাইলে আবার খেলতে পারে।
          </p>
          <div className="grid grid-cols-4 gap-2">
            {BREAK_OPTIONS.map((minutes) => (
              <button
                key={minutes}
                type="button"
                role="radio"
                aria-checked={settings.breakMinutes === minutes}
                onClick={() => update({ breakMinutes: minutes })}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center rounded-button border-2 px-1 leading-tight focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40",
                  settings.breakMinutes === minutes
                    ? "border-river bg-river-light text-river-deep"
                    : "border-sand-deep bg-card text-ink",
                )}
              >
                {minutes === 0 ? (
                  <span className="type-body font-bold">বন্ধ</span>
                ) : (
                  <>
                    <span className="text-xl font-bold">{toBn(minutes)}</span>
                    <span className="type-small">মিনিট</span>
                  </>
                )}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card aria-labelledby="parent-progress" role="group" className="flex flex-col gap-3">
        <h2 id="parent-progress" className="text-xl font-bold">
          প্রতিটি খেলার অগ্রগতি
        </h2>
        <ul className="flex flex-col divide-y-2 divide-sand">
          {stickers.map(({ game, stars, plays, lastDay }, index) => (
            <li
              key={game.id}
              data-category-theme={categoryFor(game).theme}
              className="category-divider grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b py-3 text-ink"
              data-testid="parent-game"
            >
              {(index === 0 ||
                categoryFor(stickers[index - 1]!.game).title !== categoryFor(game).title) && (
                <h3 className="col-span-3 pb-2">
                  <CategoryLabel category={categoryFor(game)} />
                </h3>
              )}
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
      <p className="type-small text-soft-ink" role="status">
        {offlineReady ? "এই ফোনে অ্যাপটি ইন্টারনেট ছাড়া খোলার জন্য তৈরি।" : "ইন্টারনেট ছাড়া চালাতে একবার ইন্টারনেট চালু রেখে অ্যাপটি খুলুন।"}
      </p>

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
          <li>সব খেলা সবসময় খোলা। কিছুক্ষণ পর পর অ্যাপ মমতা দিয়ে বিরতির কথা মনে করিয়ে দেয়।</li>
        </ul>
      </Card>

      <ReviewNote />

      <Card aria-labelledby="parent-policies" role="group" className="flex flex-col gap-1">
        <h2 id="parent-policies" className="text-xl font-bold">
          নীতিমালা ও যোগাযোগ
        </h2>
        <ul className="flex flex-col divide-y-2 divide-sand">
          {POLICY_LINKS.map((link) => (
            <li key={link.to}>
              <Link
                to={link.to}
                className="grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-button type-body font-bold text-river-deep focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-ring/40"
              >
                {link.label}
                <ArrowIcon className="size-6" />
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <Card aria-labelledby="parent-erase" role="group" className="flex flex-col gap-3">
        <h2 id="parent-erase" className="text-xl font-bold">
          এই ডিভাইসের তথ্য
        </h2>
        <p className="type-body text-soft-ink">
          তারা, স্কোর ও পছন্দ শুধু এই ফোন বা ব্রাউজারে রাখা আছে। চাইলে সব মুছে ফেলতে পারেন।
        </p>
        {erase === "confirm" ? (
          <>
            <p className="type-body font-bold">
              সব তারা, স্কোর ও পছন্দ মুছে যাবে। এগুলো আর ফেরত আনা যাবে না। মুছবেন?
            </p>
            <Button
              variant="secondary"
              onClick={() => {
                clearAll();
                setErase("done");
              }}
            >
              হ্যাঁ, সব মুছুন
            </Button>
            <Button variant="ghost" onClick={() => setErase("idle")}>
              না, থাক
            </Button>
          </>
        ) : (
          <Button variant="ghost" onClick={() => setErase("confirm")}>
            আমার ডিভাইসের সব তথ্য মুছুন
          </Button>
        )}
        <div aria-live="polite" className="type-body font-bold text-river-deep">
          {erase === "done" && "এই ডিভাইসের সব তথ্য মুছে ফেলা হয়েছে।"}
        </div>
      </Card>
    </main>
  );
}
